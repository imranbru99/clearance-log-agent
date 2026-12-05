"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditMark, canWriteMarks, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueClearDay } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseMark } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/desk");
  revalidatePath("/desk/marks");
  revalidatePath("/desk/board");
  revalidatePath("/desk/filings");
  revalidatePath("/admin");
  revalidatePath("/admin/marks");
}

export async function saveMark(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteMarks(actor)) return { error: "This account cannot store clearance dates." };
  const parsed = parseMark(formData);
  if (!parsed.ok) return { error: parsed.error };
  const id = String(formData.get("id") || "");
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person for this clearance date." };

  if (id) {
    const existing = await prisma.returnMark.findUnique({ where: { id } });
    if (!existing) return { error: "That return mark was not found." };
    if (!canEditMark(actor, existing.userId)) return { error: "You cannot edit this return mark." };
    const nextOwner = canEditMark(actor, ownerId) ? ownerId : existing.userId;
    await prisma.returnMark.update({
      where: { id },
      data: {
        ...parsed.data,
        userId: nextOwner,
        phase: existing.phase === "held" ? "held" : existing.phase,
      },
    });
    if (parsed.data.status === "open") {
      await enqueueClearDay(id, actor.id);
    }
    await writeAudit(actor.id, "mark.update", "ReturnMark", id, parsed.data.activityName);
    refresh();
    revalidatePath(`/desk/marks/${id}`);
    redirect(`/desk/marks/${id}?saved=1`);
  }

  const created = await prisma.returnMark.create({
    data: { ...parsed.data, userId: ownerId, phase: "open" },
  });
  if (parsed.data.status === "open") {
    await enqueueClearDay(created.id, actor.id);
  }
  await writeAudit(actor.id, "mark.create", "ReturnMark", created.id, parsed.data.activityName);
  refresh();
  redirect(`/desk/marks/${created.id}?saved=1`);
}

export async function setMarkStatus(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (status !== "open" && status !== "paused" && status !== "closed") redirect(`/desk/marks/${id}`);
  const existing = await prisma.returnMark.findUnique({ where: { id } });
  if (!existing || !canEditMark(actor, existing.userId)) redirect("/forbidden");
  await prisma.returnMark.update({ where: { id }, data: { status } });
  if (status === "open") await enqueueClearDay(id, actor.id);
  await writeAudit(actor.id, "mark.status", "ReturnMark", id, `Status set to ${status}.`);
  refresh();
  redirect(`/desk/marks/${id}?saved=1`);
}

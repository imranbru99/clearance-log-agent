import { notFound, redirect } from "next/navigation";
import { MarkForm } from "@/components/forms";
import { activePeople, canEditMark, canWriteAll } from "@/lib/access";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit clearance date" };

export default async function EditMarkPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const mark = await prisma.returnMark.findUnique({ where: { id } });
  if (!mark) notFound();
  if (!canEditMark(user, mark.userId)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [];
  return (
    <div className="stack">
      <header>
        <p className="kicker">Edit</p>
        <h1>{mark.activityName}</h1>
      </header>
      <MarkForm
        people={people}
        chooseOwner={canWriteAll(user)}
        defaults={{
          id: mark.id,
          activityName: mark.activityName,
          clinicName: mark.clinicName,
          day: isoDate(mark.clearanceOn),
          contextNote: mark.contextNote,
          status: mark.status,
          ownerId: mark.userId,
        }}
      />
    </div>
  );
}

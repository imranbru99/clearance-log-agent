"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueClearDay, enqueueOpenSweep, processDueJobs } from "@/lib/jobs";
import { can, STAFF_EXCLUDED } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { requireDesk, requirePermission } from "@/server/session";

function bounce(path: string): never {
  revalidatePath(path);
  revalidatePath("/admin");
  redirect(`${path}?saved=1`);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const roleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const dayNotices = formData.get("dayNotices") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };
  if (actor.role === "STAFF" || !can(actor, "roles.write")) {
    if (role.name === "ADMIN") return { error: "Staff accounts cannot assign the admin role." };
  }
  if (actor.role !== "ADMIN" && role.name === "ADMIN") {
    return { error: "Staff accounts cannot assign the admin role." };
  }
  if ((actor.role === "STAFF" || !can(actor, "roles.write")) && id) {
    const existingRole = await prisma.user.findUnique({ where: { id } });
    if (existingRole && existingRole.roleId !== roleId) {
      return { error: "Staff cannot change roles." };
    }
  }

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "Account not found." };
    if (actor.role !== "ADMIN" && existing.role.name === "ADMIN") {
      return { error: "Staff accounts cannot edit an admin." };
    }
    const nextRoleId = actor.role === "ADMIN" && can(actor, "roles.write") ? roleId : existing.roleId;
    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };
    if (existing.role.name === "ADMIN" && role.name !== "ADMIN" && actor.role === "ADMIN") {
      const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true, NOT: { id } } });
      if (admins < 1) return { error: "Keep at least one active admin account." };
    }
    if (password && (password.length < 8 || password.length > 72)) {
      return { error: "A replacement password must be 8 to 72 characters." };
    }
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        roleId: nextRoleId,
        active,
        dayNotices,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    bounce(`/admin/users/${id}`);
  }

  if ((actor.role === "STAFF" || !can(actor, "roles.write")) && role.name !== "USER") {
    return { error: "Staff can open member accounts. Role changes stay with admins." };
  }
  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };
  const memberRole = await prisma.role.findUnique({ where: { name: "USER" } });
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      roleId: actor.role === "ADMIN" && can(actor, "roles.write") ? roleId : memberRole?.id || roleId,
      active,
      dayNotices,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  bounce(`/admin/users/${created.id}`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireDesk();
  if (actor.role === "STAFF" || !can(actor, "users.delete")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) redirect("/admin/users");
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireDesk();
  if (actor.role === "STAFF" || !can(actor, "roles.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);

  let permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  if (role.name === "STAFF") {
    const blocked = new Set<string>(STAFF_EXCLUDED);
    permissions = permissions.filter((permission) => !blocked.has(permission.key));
  }
  if (role.name === "ADMIN" && permissions.length < 1) {
    redirect(`/admin/roles/${id}?error=admin`);
  }
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = cleanText(formData.get("companyName"), 80) || "Return Day";
  const supportEmail = cleanEmail(formData.get("supportEmail")) || "hello@returnday.test";
  const enabled = formData.get("dayEnabled") === "on" ? "true" : "false";
  if (!validEmail(supportEmail)) redirect("/admin/settings?error=email");
  const entries: Array<[string, string]> = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["dayEnabled", enabled],
  ];
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `dayEnabled=${enabled}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/desk");
  redirect("/admin/settings?saved=1");
}

export async function enqueueMarkJob(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const markId = String(formData.get("markId") || "");
  const mark = await prisma.returnMark.findUnique({ where: { id: markId } });
  if (!mark) redirect("/admin/jobs?error=mark");
  const job = await enqueueClearDay(mark.id, actor.id);
  await writeAudit(actor.id, "job.enqueue", "Job", job.id, `CLEAR_DAY for ${mark.activityName}.`);
  revalidatePath("/admin/jobs");
  redirect(job.created ? `/admin/jobs/${job.id}?saved=1` : `/admin/jobs/${job.id}?saved=queued`);
}

export async function enqueueSweepJob() {
  const actor = await requirePermission("jobs.process");
  const job = await enqueueOpenSweep(actor.id);
  await writeAudit(actor.id, "job.enqueue", "Job", job.id, "CLEAR_DAY sweep for open clearance dates.");
  revalidatePath("/admin/jobs");
  redirect(job.created ? `/admin/jobs/${job.id}?saved=1` : `/admin/jobs/${job.id}?saved=queued`);
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}. Deferred ${summary.deferred}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/desk");
  revalidatePath("/desk/filings");
  revalidatePath("/desk/notices");
  revalidatePath("/admin/marks");
  redirect(
    `/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}&deferred=${summary.deferred}`,
  );
}

async function uniqueSlug(base: string, id?: string) {
  let slug = base;
  let n = 2;
  while (true) {
    const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
    if (!clash) return slug;
    slug = `${base}-${n++}`.slice(0, 80);
  }
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = cleanText(formData.get("content"), 12000);
  const authorName = cleanText(formData.get("authorName"), 80) || "Return Day";
  const published = formData.get("published") === "on";
  if (title.length < 4) return { error: "Enter a title." };
  if (excerpt.length < 12) return { error: "Enter a short excerpt." };
  if (content.length < 40) return { error: "Write the post before saving." };
  const slug = await uniqueSlug(slugify(String(formData.get("slug") || title)), id || undefined);

  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return { error: "Post not found." };
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, published, slug },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, title);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    bounce(`/admin/blog/${id}`);
  }

  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, published, slug, publishedAt: new Date() },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, title);
  revalidatePath("/blog");
  bounce(`/admin/blog/${created.id}`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, post.title);
  revalidatePath("/blog");
  redirect("/admin/blog?saved=1");
}

export async function deleteContact(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = String(formData.get("id") || "");
  const row = await prisma.contactMessage.findUnique({ where: { id } });
  if (!row) redirect("/admin/contacts");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "contact.delete", "ContactMessage", id, row.subject);
  revalidatePath("/admin/contacts");
  redirect("/admin/contacts?saved=1");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 500);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || quote.length < 12) redirect("/admin/testimonials?error=fields");
  const data = { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 };
  if (id) await prisma.testimonial.update({ where: { id }, data });
  else await prisma.testimonial.create({ data });
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, name);
  revalidatePath("/");
  revalidatePath("/about");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } }).catch(() => null);
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a sample quote.");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 280);
  const features = cleanText(formData.get("features"), 1000);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1) redirect("/admin/pricing?error=fields");
  const data = {
    name,
    price,
    period: period || "year",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, name);
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.delete({ where: { id } }).catch(() => null);
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a price row.");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const name = cleanText(formData.get("name"), 120);
  const path = cleanText(formData.get("path"), 180);
  const mime = cleanText(formData.get("mime"), 80) || "text/plain";
  const note = cleanText(formData.get("note"), 400);
  if (name.length < 2 || !path.startsWith("/")) redirect("/admin/media?error=fields");
  const row = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", row.id, name);
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.mediaAsset.delete({ where: { id } }).catch(() => null);
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a media register row.");
  redirect("/admin/media?saved=1");
}

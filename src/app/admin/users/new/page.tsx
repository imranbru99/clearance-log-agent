import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = can(actor, "roles.write") ? roles : roles.filter((role) => role.name === "USER");
  return (
    <div className="stack">
      <header>
        <p className="kicker">People</p>
        <h1>New account</h1>
        <p className="muted">Staff can open member accounts. Admins choose the role.</p>
      </header>
      <UserForm roles={visible} lockRole={!can(actor, "roles.write")} />
    </div>
  );
}

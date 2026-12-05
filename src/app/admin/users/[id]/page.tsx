import { redirect } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteUser } from "@/server/admin-actions";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

const ERRORS: Record<string, string> = {
  confirm: "Check the box to confirm deletion.",
  self: "You cannot delete the account you are signed in with.",
  "last-admin": "Keep at least one active admin account.",
};

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) redirect("/admin/users");
  if (actor.role !== "ADMIN" && user.role.name === "ADMIN") redirect("/forbidden");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = can(actor, "roles.write") ? roles : roles.filter((role) => role.id === user.roleId);
  return (
    <div className="stack">
      <header>
        <p className="kicker">{user.role.name}</p>
        <h1>{user.name}</h1>
        <SavedNote flag={one(query.saved)} text="Account saved." />
        <ErrorNote text={ERRORS[one(query.error)] || ""} />
      </header>
      {can(actor, "users.write") ? (
        <UserForm
          roles={visible}
          lockRole={!can(actor, "roles.write")}
          defaults={{
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            roleId: user.roleId,
            active: user.active,
            dayNotices: user.dayNotices,
          }}
        />
      ) : (
        <p className="panel">{user.email}</p>
      )}
      {can(actor, "users.delete") ? (
        <form className="panel stack" action={deleteUser}>
          <input type="hidden" name="id" value={user.id} />
          <p>Deleting this account removes the clearance dates stored for them.</p>
          <label className="check-row">
            <input type="checkbox" name="confirm" />
            <span>I confirm this deletion.</span>
          </label>
          <button className="btn" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete users. That action stays with an admin.</p>
      )}
    </div>
  );
}

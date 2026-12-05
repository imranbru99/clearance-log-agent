import { notFound } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { STAFF_EXCLUDED } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { can, requireDesk } from "@/server/session";

export const metadata = { title: "Role" };

const ERRORS: Record<string, string> = {
  description: "Write a description of at least 8 characters.",
  admin: "Keep at least one permission on the admin role.",
};

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  const blocked = role.name === "STAFF" ? new Set<string>(STAFF_EXCLUDED) : new Set<string>();
  const editable = can(actor, "roles.write");
  return (
    <div className="stack">
      <header>
        <p className="kicker">Role</p>
        <h1>{role.name}</h1>
        <SavedNote flag={one(query.saved)} text="Role saved." />
        <ErrorNote text={ERRORS[one(query.error)] || ""} />
      </header>
      {editable ? (
        <form className="panel stack" action={saveRole}>
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} required minLength={8} />
          </label>
          <fieldset className="stack">
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label className="check-row" key={permission.id}>
                <input
                  type="checkbox"
                  name="permissionId"
                  value={permission.id}
                  defaultChecked={selected.has(permission.id)}
                  disabled={blocked.has(permission.key)}
                />
                <span>
                  <strong>{permission.name}</strong>
                  <br />
                  <span className="muted">
                    {permission.key} — {permission.description}
                    {blocked.has(permission.key) ? " Staff cannot hold this permission." : ""}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <div className="panel prose">
          <p>{role.description}</p>
          <p>Staff cannot edit roles. Ask an admin to change this list.</p>
          <ul>
            {permissions
              .filter((permission) => selected.has(permission.id))
              .map((permission) => (
                <li key={permission.id}>
                  {permission.name} ({permission.key})
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}

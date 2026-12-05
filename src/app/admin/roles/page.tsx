import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Roles</p>
        <h1>ADMIN, STAFF, and USER</h1>
        <p className="muted">Staff can read this list. Only an admin can change what a role is allowed to do.</p>
      </header>
      <div className="grid-3">
        {roles.map((role) => (
          <article className="card" key={role.id}>
            <h2>
              <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
            </h2>
            <p>{role.description}</p>
            <p className="muted">
              {role._count.users} people · {role._count.permissions} permissions
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

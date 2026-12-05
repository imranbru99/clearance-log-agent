import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <div className="stack">
      <header className="row-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <p className="kicker">People</p>
          <h1>Accounts</h1>
          <SavedNote flag={one(query.saved)} text="Account list updated." />
        </div>
        {can(actor, "users.write") ? (
          <Link className="btn" href="/admin/users/new">
            New account
          </Link>
        ) : null}
      </header>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
                </td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

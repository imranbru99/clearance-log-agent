import { PERMISSIONS } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  return (
    <div className="stack">
      <header>
        <p className="kicker">Permissions</p>
        <h1>What each key allows</h1>
        <p className="muted">users.delete and roles.write are admin-only. Staff server actions refuse both even if a row were added by mistake.</p>
      </header>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Name</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((permission) => (
              <tr key={permission.key}>
                <td>{permission.key}</td>
                <td>{permission.name}</td>
                <td>{permission.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

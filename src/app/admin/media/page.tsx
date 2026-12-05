import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen, one } from "@/lib/format";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media register" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Media</p>
        <h1>Path register</h1>
        <p className="muted">Record a path and a note. This desk does not upload files.</p>
        <SavedNote flag={one(query.saved)} text="Media register updated." />
        <ErrorNote text={one(query.error) === "fields" ? "Enter a name and a path that starts with /." : ""} />
      </header>
      <form className="panel fields" action={saveMedia}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" required placeholder="/brand/lime-stamp.svg" />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <textarea name="note" />
        </label>
        <button className="btn" type="submit">
          Add to the register
        </button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Path</th>
              <th>When</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.name}
                  <div className="muted">{row.note}</div>
                </td>
                <td>
                  {row.path}
                  <div className="muted">{row.mime}</div>
                </td>
                <td>{formatWhen(row.createdAt)}</td>
                <td>
                  <form action={deleteMedia}>
                    <input type="hidden" name="id" value={row.id} />
                    <button className="btn btn-ghost" type="submit">
                      Remove
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

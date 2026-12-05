import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notices.read");
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Notices</p>
        <h1>Sentences written to accounts</h1>
      </header>
      {rows.length === 0 ? <p className="panel">No notices yet.</p> : null}
      {rows.map((row) => (
        <article className="panel" key={row.id}>
          <p className="kicker">
            {formatWhen(row.createdAt)} · {row.user.name} · {row.read ? "Read" : "Unread"}
          </p>
          <h2>{row.title}</h2>
          <p>{row.body}</p>
          <p className="muted">{row.user.email}</p>
        </article>
      ))}
    </div>
  );
}

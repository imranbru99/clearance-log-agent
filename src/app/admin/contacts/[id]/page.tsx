import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteContact } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const row = await prisma.contactMessage.findUnique({ where: { id } });
  if (!row) notFound();
  return (
    <article className="stack">
      <header>
        <p className="kicker">{formatWhen(row.createdAt)}</p>
        <h1>{row.subject}</h1>
        <p className="muted">
          {row.name} · {row.email}
        </p>
      </header>
      <p className="panel">{row.message}</p>
      <form action={deleteContact}>
        <input type="hidden" name="id" value={row.id} />
        <button className="btn btn-ghost" type="submit">
          Delete message
        </button>
      </form>
    </article>
  );
}

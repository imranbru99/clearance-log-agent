import Link from "next/link";
import { notFound } from "next/navigation";
import { StampCard } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { enqueueMarkJob } from "@/server/admin-actions";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "Mark" };

export default async function AdminMarkPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePermission("marks.read.all");
  const { id } = await params;
  const mark = await prisma.returnMark.findUnique({ where: { id }, include: { user: true } });
  if (!mark) notFound();
  return (
    <div className="stack">
      <StampCard
        activityName={mark.activityName}
        clinicName={mark.clinicName}
        clearanceOn={mark.clearanceOn}
        wholeDays={mark.wholeDays}
        filedLine={mark.filedLine}
        phase={mark.phase}
        status={mark.status}
      />
      <p className="panel">
        {mark.user.name} · {mark.user.email}
        <br />
        {mark.contextNote || "No context note."}
        {mark.filedAt ? <><br />Filed {formatWhen(mark.filedAt)}</> : null}
      </p>
      <div className="row-actions">
        <Link className="btn" href={`/desk/marks/${mark.id}`}>
          Open on the field
        </Link>
        {can(actor, "jobs.process") ? (
          <form action={enqueueMarkJob}>
            <input type="hidden" name="markId" value={mark.id} />
            <button className="btn btn-ghost" type="submit">
              Queue CLEAR_DAY
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

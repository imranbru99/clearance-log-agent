import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ErrorNote, Pill, SavedNote, StampCard } from "@/components/bits";
import { canEditMark, canViewMark } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatWhen, one } from "@/lib/format";
import { phaseLabel, statusLabel } from "@/lib/marks";
import { setMarkStatus } from "@/server/mark-actions";
import { enqueueMarkJob } from "@/server/admin-actions";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Clearance card" };

export default async function MarkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const mark = await prisma.returnMark.findUnique({ where: { id }, include: { user: true } });
  if (!mark) notFound();
  if (!canViewMark(user, mark.userId)) redirect("/forbidden");
  const editable = canEditMark(user, mark.userId);
  return (
    <div className="stack">
      <SavedNote flag={one(query.saved)} text="Clearance date saved." />
      <StampCard
        activityName={mark.activityName}
        clinicName={mark.clinicName}
        clearanceOn={mark.clearanceOn}
        wholeDays={mark.wholeDays}
        filedLine={mark.filedLine}
        phase={mark.phase}
        status={mark.status}
      />
      <section className="panel prose">
        <p>
          <Pill kind={mark.status} label={statusLabel(mark.status)} /> <Pill kind={mark.phase} label={phaseLabel(mark.phase)} />
        </p>
        <p>{mark.contextNote || "No extra note was stored with this date."}</p>
        <p className="muted">
          {mark.user.name} · {mark.user.email}
          {mark.filedAt ? ` · Filed ${formatWhen(mark.filedAt)}` : ""}
        </p>
      </section>
      <div className="row-actions no-print">
        {editable ? (
          <Link className="btn" href={`/desk/marks/${mark.id}/edit`}>
            Edit date
          </Link>
        ) : null}
        {editable && mark.status !== "open" ? (
          <form action={setMarkStatus}>
            <input type="hidden" name="id" value={mark.id} />
            <input type="hidden" name="status" value="open" />
            <button className="btn btn-ghost" type="submit">
              Reopen
            </button>
          </form>
        ) : null}
        {editable && mark.status === "open" ? (
          <form action={setMarkStatus}>
            <input type="hidden" name="id" value={mark.id} />
            <input type="hidden" name="status" value="paused" />
            <button className="btn btn-ghost" type="submit">
              Pause
            </button>
          </form>
        ) : null}
        {editable && mark.status !== "closed" ? (
          <form action={setMarkStatus}>
            <input type="hidden" name="id" value={mark.id} />
            <input type="hidden" name="status" value="closed" />
            <button className="btn btn-ghost" type="submit">
              Close
            </button>
          </form>
        ) : null}
        {can(user, "jobs.process") ? (
          <form action={enqueueMarkJob}>
            <input type="hidden" name="markId" value={mark.id} />
            <button className="btn" type="submit">
              Queue CLEAR_DAY
            </button>
          </form>
        ) : null}
      </div>
      <ErrorNote text="" />
    </div>
  );
}

import Link from "next/link";
import { StampCard } from "@/components/bits";
import { markWhere } from "@/lib/access";
import { ARRIVED_LINE, WAIT_LINE } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { dayEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Field" };

export default async function DeskHome() {
  const user = await requireUser();
  const where = markWhere(user);
  const [marks, waiting, arrived, unread, flag] = await Promise.all([
    prisma.returnMark.findMany({ where, orderBy: { clearanceOn: "asc" }, take: 4, include: { user: true } }),
    prisma.returnMark.count({ where: { ...where, phase: "waiting" } }),
    prisma.returnMark.count({ where: { ...where, phase: "arrived" } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    dayEnabled(),
  ]);
  return (
    <div className="stack">
      <header>
        <p className="kicker">Field</p>
        <h1>Clearance dates for {user.name}</h1>
        <p className="lede">Add an activity name and the date the clinic wrote. CLEAR_DAY files the sentence when an admin runs the job.</p>
      </header>
      <section className="stat-row">
        <article className="card">
          <b>{waiting}</b>
          Waiting
        </article>
        <article className="card">
          <b>{arrived}</b>
          Date arrived
        </article>
        <article className="card">
          <b>{unread}</b>
          Unread notices
        </article>
      </section>
      <p className="panel">
        dayEnabled is {flag ? "on" : "off"}. While it is on, a future date files “{WAIT_LINE}” and a reached date files “{ARRIVED_LINE}”
      </p>
      <div className="row-actions">
        <Link className="btn" href="/desk/marks/new">
          Add a clearance date
        </Link>
        <Link className="btn btn-ghost" href="/desk/filings">
          Read filings
        </Link>
      </div>
      <div className="grid-2">
        {marks.map((mark) => (
          <StampCard
            key={mark.id}
            href={`/desk/marks/${mark.id}`}
            activityName={mark.activityName}
            clinicName={mark.clinicName}
            clearanceOn={mark.clearanceOn}
            wholeDays={mark.wholeDays}
            filedLine={mark.filedLine}
            phase={mark.phase}
            status={mark.status}
          />
        ))}
      </div>
    </div>
  );
}

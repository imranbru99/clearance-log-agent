import Link from "next/link";
import { prisma } from "@/lib/db";
import { processJobs } from "@/server/admin-actions";
import { can, requireDesk } from "@/server/session";
import { dayEnabled } from "@/lib/settings";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const actor = await requireDesk();
  const [people, marks, waiting, arrived, jobs, messages, flag] = await Promise.all([
    prisma.user.count(),
    prisma.returnMark.count(),
    prisma.returnMark.count({ where: { phase: "waiting" } }),
    prisma.returnMark.count({ where: { phase: "arrived" } }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    dayEnabled(),
  ]);
  return (
    <div className="stack">
      <header>
        <p className="kicker">Overview</p>
        <h1>Return Day desk</h1>
        <p className="lede">
          dayEnabled is {flag ? "on" : "off"}. Pending CLEAR_DAY jobs: {jobs}.
        </p>
      </header>
      <section className="stat-row">
        <article className="card">
          <b>{people}</b>People
        </article>
        <article className="card">
          <b>{marks}</b>Marks
        </article>
        <article className="card">
          <b>{waiting}</b>Waiting
        </article>
        <article className="card">
          <b>{arrived}</b>Arrived
        </article>
      </section>
      <p className="muted">{messages} contact messages are on file.</p>
      <div className="row-actions">
        {can(actor, "jobs.process") ? (
          <form action={processJobs}>
            <button className="btn" type="submit">
              Run CLEAR_DAY
            </button>
          </form>
        ) : null}
        <Link className="btn btn-ghost" href="/admin/jobs">
          Open the queue
        </Link>
        <Link className="btn btn-ghost" href="/admin/marks">
          Review marks
        </Link>
      </div>
    </div>
  );
}

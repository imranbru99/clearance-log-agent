import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen, one } from "@/lib/format";
import { enqueueSweepJob, processJobs } from "@/server/admin-actions";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; processed?: string; completed?: string; failed?: string; deferred?: string; error?: string }>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40 });
  const summary = query.processed
    ? `Processed ${one(query.processed)}. Completed ${one(query.completed)}. Failed ${one(query.failed)}. Deferred ${one(query.deferred)}.`
    : "";
  return (
    <div className="stack">
      <header>
        <p className="kicker">CLEAR_DAY</p>
        <h1>Job queue</h1>
        <SavedNote flag={one(query.saved)} text={summary || "Queue updated."} />
        {one(query.error) === "mark" ? <p className="note-bad">That clearance date was not found.</p> : null}
      </header>
      {can(actor, "jobs.process") ? (
        <div className="row-actions">
          <form action={processJobs}>
            <button className="btn" type="submit">
              Run CLEAR_DAY
            </button>
          </form>
          <form action={enqueueSweepJob}>
            <button className="btn btn-ghost" type="submit">
              Queue a sweep of open dates
            </button>
          </form>
        </div>
      ) : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Status</th>
              <th>Run at</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{job.type}</Link>
                  <div className="muted">{job.payload}</div>
                </td>
                <td>{job.status}</td>
                <td>{formatWhen(job.runAt)}</td>
                <td>{job.result || job.lastError || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

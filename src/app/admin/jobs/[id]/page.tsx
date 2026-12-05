import { notFound } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <div className="stack">
      <header>
        <p className="kicker">{job.type}</p>
        <h1>{job.status}</h1>
        <SavedNote flag={one(query.saved) === "queued" ? "1" : one(query.saved)} text={one(query.saved) === "queued" ? "That job was already queued." : "Job queued."} />
      </header>
      <dl className="panel">
        <div>
          <dt>Payload</dt>
          <dd>{job.payload}</dd>
        </div>
        <div>
          <dt>Run at</dt>
          <dd>{formatWhen(job.runAt)}</dd>
        </div>
        <div>
          <dt>Attempts</dt>
          <dd>{job.attempts}</dd>
        </div>
        <div>
          <dt>Result</dt>
          <dd>{job.result || "No result yet."}</dd>
        </div>
        <div>
          <dt>Last error</dt>
          <dd>{job.lastError || "None"}</dd>
        </div>
        <div>
          <dt>Queued by</dt>
          <dd>{job.createdBy?.email || "System"}</dd>
        </div>
      </dl>
    </div>
  );
}

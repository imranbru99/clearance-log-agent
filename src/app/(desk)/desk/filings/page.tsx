import { StampCard } from "@/components/bits";
import { markWhere } from "@/lib/access";
import { ARRIVED_LINE, WAIT_LINE } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Filings" };

export default async function FilingsPage() {
  const user = await requireUser();
  const marks = await prisma.returnMark.findMany({
    where: { ...markWhere(user), filedLine: { not: "" } },
    orderBy: { filedAt: "desc" },
  });
  const waiting = marks.filter((mark) => mark.filedLine === WAIT_LINE).length;
  const arrived = marks.filter((mark) => mark.filedLine === ARRIVED_LINE).length;
  return (
    <div className="stack">
      <header>
        <p className="kicker">Filings</p>
        <h1>Sentences on file</h1>
        <p className="lede">
          {waiting} waiting. {arrived} arrived. CLEAR_DAY writes one of the two clinic sentences and nothing else.
        </p>
      </header>
      {marks.length === 0 ? (
        <p className="panel">No sentence is on file yet. Queue CLEAR_DAY and run the job.</p>
      ) : (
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
      )}
    </div>
  );
}

import Link from "next/link";
import { Pill } from "@/components/bits";
import { canWriteMarks, markWhere, seesAllMarks } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { daysLabel, phaseLabel, statusLabel } from "@/lib/marks";
import { requireUser } from "@/server/session";

export const metadata = { title: "Marks" };

export default async function MarksPage() {
  const user = await requireUser();
  const marks = await prisma.returnMark.findMany({
    where: markWhere(user),
    include: { user: { select: { name: true, email: true } } },
    orderBy: { clearanceOn: "asc" },
  });
  return (
    <div className="stack">
      <header className="row-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <p className="kicker">Marks</p>
          <h1>Activity names and clinic dates</h1>
        </div>
        {canWriteMarks(user) ? (
          <Link className="btn" href="/desk/marks/new">
            Add a date
          </Link>
        ) : null}
      </header>
      {marks.length === 0 ? (
        <p className="panel">No clearance dates yet. Add the activity name and the date the clinic wrote.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Activity</th>
                <th>Clinic date</th>
                <th>Count</th>
                <th>Sentence</th>
                {seesAllMarks(user) ? <th>Person</th> : null}
              </tr>
            </thead>
            <tbody>
              {marks.map((mark) => (
                <tr key={mark.id}>
                  <td>
                    <Link href={`/desk/marks/${mark.id}`}>{mark.activityName}</Link>
                    <div className="muted">{mark.clinicName}</div>
                  </td>
                  <td>
                    {formatDay(mark.clearanceOn)}
                    <div>
                      <Pill kind={mark.status} label={statusLabel(mark.status)} />
                    </div>
                  </td>
                  <td>{daysLabel(mark.wholeDays)}</td>
                  <td>
                    <Pill kind={mark.phase} label={phaseLabel(mark.phase)} />
                    <div>{mark.filedLine || "Not filed yet"}</div>
                  </td>
                  {seesAllMarks(user) ? (
                    <td>
                      {mark.user.name}
                      <div className="muted">{mark.user.email}</div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

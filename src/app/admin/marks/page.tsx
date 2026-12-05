import Link from "next/link";
import { Pill } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { daysLabel } from "@/lib/marks";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All marks" };

export default async function AdminMarksPage() {
  await requirePermission("marks.read.all");
  const marks = await prisma.returnMark.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { clearanceOn: "asc" },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Marks</p>
        <h1>Every clearance date</h1>
      </header>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Activity</th>
              <th>Date</th>
              <th>Days</th>
              <th>Sentence</th>
              <th>Person</th>
            </tr>
          </thead>
          <tbody>
            {marks.map((mark) => (
              <tr key={mark.id}>
                <td>
                  <Link href={`/admin/marks/${mark.id}`}>{mark.activityName}</Link>
                  <div className="muted">{mark.clinicName}</div>
                </td>
                <td>
                  {formatDay(mark.clearanceOn)} <Pill kind={mark.status} label={mark.status} />
                </td>
                <td>{daysLabel(mark.wholeDays)}</td>
                <td>{mark.filedLine || "Not filed"}</td>
                <td>
                  {mark.user.name}
                  <div className="muted">{mark.user.email}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

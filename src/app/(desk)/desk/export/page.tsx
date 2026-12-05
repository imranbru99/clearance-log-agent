import Link from "next/link";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Export" };

export default async function DeskExportPage() {
  const user = await requireUser();
  const all = can(user, "export.marks") || can(user, "marks.read.all");
  return (
    <div className="stack">
      <header>
        <p className="kicker">Export</p>
        <h1>Download clearance dates as CSV</h1>
        <p className="lede">The file includes the activity, the clinic, the date, the whole-day count, and the filed sentence.</p>
      </header>
      <div className="row-actions">
        <Link className="btn" href="/api/marks/export?scope=own">
          Download my dates
        </Link>
        {all ? (
          <Link className="btn btn-ghost" href="/api/marks/export?scope=all">
            Download every date
          </Link>
        ) : null}
      </div>
    </div>
  );
}

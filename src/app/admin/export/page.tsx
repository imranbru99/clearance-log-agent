import Link from "next/link";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Export" };

export default async function AdminExportPage() {
  await requirePermission("export.marks");
  return (
    <div className="stack">
      <header>
        <p className="kicker">Export</p>
        <h1>CSV of every clearance date</h1>
        <p className="lede">Columns cover the activity, clinic, date, whole-day count, phase, status, filed sentence, and the person.</p>
      </header>
      <Link className="btn" href="/api/marks/export?scope=all">
        Download return-day-all.csv
      </Link>
    </div>
  );
}

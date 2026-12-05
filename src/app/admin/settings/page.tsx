import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <div className="stack">
      <header>
        <p className="kicker">Settings</p>
        <h1>Install settings</h1>
        <SavedNote flag={one(query.saved)} text="Settings saved." />
        <ErrorNote text={one(query.error) === "email" ? "Enter a valid support email." : ""} />
      </header>
      <form className="panel fields" action={saveSettings}>
        <label>
          Install name
          <input name="companyName" defaultValue={map.get("companyName") || "Return Day"} maxLength={80} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") || "hello@returnday.test"} />
        </label>
        <label className="check-row">
          <input type="checkbox" name="dayEnabled" defaultChecked={(map.get("dayEnabled") || "true") === "true"} />
          <span>dayEnabled — CLEAR_DAY may file the wait sentence and the arrival sentence.</span>
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}

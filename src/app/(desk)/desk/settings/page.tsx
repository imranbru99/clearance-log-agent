import { SavedNote } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function DeskSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div className="stack">
      <header>
        <p className="kicker">Settings</p>
        <h1>Password for {user.email}</h1>
        <SavedNote flag={one(query.saved)} text="Password changed." />
      </header>
      <PasswordForm />
      <p className="muted">Theme choice stays in this browser. Use Dark field or Light field in the side rail.</p>
    </div>
  );
}

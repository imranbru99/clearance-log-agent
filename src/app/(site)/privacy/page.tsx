export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">Privacy</p>
        <h1>What this install stores.</h1>
        <p>
          Return Day stores the account name, email, optional phone and address, password hash, role, and whether clearance notices are on. It stores activity names, clinic names, clearance dates, context notes, whole-day counts, and filed sentences.
        </p>
        <p>Sessions use an httpOnly JWT signed with HS256. The cookie lasts seven days. Passwords are hashed with bcrypt and are not shown back to the desk.</p>
        <p>
          Contact messages, audit rows, and job results stay in the SQLite file on this install. There is no third-party tracker, no payment processor, and no outbound email.
        </p>
        <p>
          Members can export their own marks as CSV. Admins can export the full field. Deleting an account removes that person marks and notices. The audit row that records the deletion keeps the email in its detail text.
        </p>
        <p>Ask the install admin to correct a name or to close an account. This page describes the software on this machine. It is not a clinic privacy notice for patients.</p>
      </div>
    </div>
  );
}

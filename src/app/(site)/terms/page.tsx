export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">Terms</p>
        <h1>How to use this install.</h1>
        <p>Return Day is a record of activity names and clinic dates. Use it to keep the date a clinic already wrote. Do not treat a filed sentence as permission to start an activity.</p>
        <p>Accounts are personal. Do not share a password. Staff may update member details they are allowed to edit. Staff may not delete users or edit roles. Those actions are refused on the server.</p>
        <p>Journal posts and price rows are content for this install. Prices are descriptive. There is no purchase on this site.</p>
        <p>The admin may turn dayEnabled off. While it is off, new job runs do not file sentences. Dates already stored remain available to the people who can read them.</p>
        <p>If you register, you agree to keep the activity names accurate to what the clinic wrote and to confirm with the clinician before you start.</p>
      </div>
    </div>
  );
}

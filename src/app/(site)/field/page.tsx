export const metadata = { title: "The field" };

export default function FieldPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">The field</p>
        <h1>A navy field for every clearance card.</h1>
        <p>
          The member field is the working surface. It lists activity names, shows a seven-column board of upcoming dates, and keeps the sentences CLEAR_DAY has filed. Light mode uses a pale paper ground. Dark mode uses the deep navy field with the same lime stamp.
        </p>
        <h2>What you see after sign-in</h2>
        <ul>
          <li>Open marks, with the latest whole-day count.</li>
          <li>A board that places each clinic date on its day.</li>
          <li>Filings that repeat the sentence the job wrote.</li>
          <li>Notices, a CSV export, a profile, and a password.</li>
        </ul>
        <h2>Staff and admin</h2>
        <p>
          Staff and admins see every person on the install. Members see only their own cards. The admin desk adds people, roles, the job queue, the journal, messages, prices, and the audit log.
        </p>
        <h2>The stamp stays readable</h2>
        <p>The lime date stamp is the same shape in both themes so a printed card still shows the clinic date first.</p>
      </div>
    </div>
  );
}

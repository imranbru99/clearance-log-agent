export const metadata = { title: "Features" };

const FEATURES = [
  {
    title: "One activity, one date",
    body: "Each return mark holds an activity name, the clinic that wrote the date, the calendar day, and a short note about where that date sits.",
  },
  {
    title: "CLEAR_DAY",
    body: "The job counts whole days from today to the clinic date. It files the wait sentence while the date is ahead, and the arrival sentence on the date and after it.",
  },
  {
    title: "dayEnabled",
    body: "Admins can hold the filing. The stored date remains. The job records that the flag is off and does not write either sentence.",
  },
  {
    title: "Lime stamp",
    body: "Every card shows the clinic date as a lime stamp on a navy field, in light mode and in dark mode.",
  },
  {
    title: "Notices",
    body: "When a sentence is filed and notices are on, the member sees the same sentence in the notice list.",
  },
  {
    title: "CSV",
    body: "Members export their own marks. Admins and staff with export permission download the full field.",
  },
  {
    title: "Roles",
    body: "ADMIN, STAFF, and USER. Staff can work the desk. Server actions refuse role edits and user deletion for staff.",
  },
  {
    title: "Audit",
    body: "Sign-ins, mark changes, job runs, journal edits, and setting changes are written to the audit log.",
  },
  {
    title: "Journal",
    body: "The public journal explains clearance dates and whole-day counting. Admins publish posts from the desk.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="page">
      <div className="wrap stack">
        <header>
          <p className="kicker">Features</p>
          <h1>What the field keeps.</h1>
          <p className="lede">A clearance log with a dated stamp, a whole-day count, and a sentence the clinic user can read back.</p>
        </header>
        <div className="grid-3">
          {FEATURES.map((item) => (
            <article className="card" key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

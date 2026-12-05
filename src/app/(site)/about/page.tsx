import { prisma } from "@/lib/db";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const quotes = await prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="page">
      <div className="wrap prose stack">
        <p className="kicker">About</p>
        <h1>A field for clinic dates.</h1>
        <p>
          Return Day is built for the moment a clinic writes a date on a card and a person needs to remember that date without rewriting it. The activity name sits next to the date. The CLEAR_DAY job counts whole days and files a sentence the desk can read later.
        </p>
        <p>
          The install keeps accounts, roles, an audit trail, a journal, and a CSV export. Admins run the job from the admin desk or with npm run jobs. There is no checkout, no email relay, and no file upload.
        </p>
        <h2>Who it is for</h2>
        <p>
          Clinic coordinators who record a clearance date for a named activity. Members who want the same date on their own field. Staff who can review the queue and still cannot change roles or delete accounts.
        </p>
        <h2>What stays with the clinician</h2>
        <p>
          Return Day files a reminder to confirm with the clinician before an activity starts. The software does not clear anyone. The clinic date is a record. The clinician remains the person who confirms the start.
        </p>
        {quotes.length ? (
          <>
            <h2>Sample notes from the desk</h2>
            {quotes.map((quote) => (
              <blockquote key={quote.id}>
                <p>{quote.quote}</p>
                <p>
                  <strong>{quote.name}</strong> · {quote.role}
                </p>
              </blockquote>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}

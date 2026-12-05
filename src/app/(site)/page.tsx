import Link from "next/link";
import { ARRIVED_LINE, WAIT_LINE } from "@/lib/copy";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const quotes = await prisma.testimonial.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    take: 3,
  });
  return (
    <div className="page">
      <div className="wrap stack">
        <section className="field-hero">
          <div>
            <p className="kicker" style={{ color: "#c6f135" }}>
              Navy field · lime date stamp
            </p>
            <h1>Write the activity. Keep the date your clinic wrote.</h1>
            <p className="lede">
              Return Day is a clearance log. A clinic user records an activity name and a clearance date. The CLEAR_DAY job counts whole days until that date and files one sentence.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/register">
                Open a field
              </Link>
              <Link className="btn btn-ghost" href="/how-it-works">
                See the count
              </Link>
            </div>
          </div>
          <article className="stamp">
            <p className="activity">Front-desk shifts</p>
            <div>
              <span className="stamp-date">Clinic date</span>
              <p>{WAIT_LINE}</p>
            </div>
          </article>
        </section>
        <section className="grid-3">
          <article className="card">
            <h2>Activity name</h2>
            <p>Name the thing the clinic dated: a shift pattern, a drive, a rehearsal, a trip. One name per card.</p>
          </article>
          <article className="card">
            <h2>Clearance date</h2>
            <p>Store the calendar date the clinic wrote. Return Day does not invent a new date.</p>
          </article>
          <article className="card">
            <h2>Filed sentence</h2>
            <p>Before the date, the job files the wait sentence. On the date, and after it, the job files the arrival sentence.</p>
          </article>
        </section>
        <section className="grid-2">
          <article className="panel prose">
            <p className="kicker">The two sentences</p>
            <h2>What CLEAR_DAY writes</h2>
            <p>{WAIT_LINE}</p>
            <p>{ARRIVED_LINE}</p>
            <p className="muted">The dayEnabled flag must be on. When it is off, the date stays stored and no sentence is filed.</p>
            <Link className="btn" href="/stamp">
              Read the date stamp
            </Link>
          </article>
          <article className="panel">
            <p className="kicker">Whole days</p>
            <h2>A count, not a guess</h2>
            <p>Six days ahead stays six whole days until the next local midnight. Yesterday is one whole day after the clinic date.</p>
            <p>The arrival sentence is filed on the clinic date itself, and on every day after it.</p>
          </article>
        </section>
        {quotes.length ? (
          <section className="stack">
            <h2>From clinics using the field</h2>
            <div className="grid-3">
              {quotes.map((quote) => (
                <blockquote className="card" key={quote.id}>
                  <p>{quote.quote}</p>
                  <footer>
                    <strong>{quote.name}</strong>
                    <div className="muted">{quote.role}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

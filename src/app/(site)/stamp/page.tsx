import { ARRIVED_LINE, WAIT_LINE } from "@/lib/copy";

export const metadata = { title: "Date stamp" };

export default function StampPage() {
  return (
    <div className="page">
      <div className="wrap stack">
        <header className="prose">
          <p className="kicker">Date stamp</p>
          <h1>The lime stamp is the clinic date.</h1>
          <p>
            Whole days are the number of midnights between today and the date the clinic wrote. A date six days ahead has a count of 6. A date yesterday has a count of -1. A date today has a count of 0, and 0 is treated as arrived.
          </p>
        </header>
        <div className="grid-2">
          <article className="stamp">
            <p className="activity">Still ahead</p>
            <div>
              <span className="stamp-date">+6 whole days</span>
              <p>{WAIT_LINE}</p>
            </div>
          </article>
          <article className="stamp">
            <p className="activity">Date reached</p>
            <div>
              <span className="stamp-date">Yesterday</span>
              <p>{ARRIVED_LINE}</p>
            </div>
          </article>
        </div>
        <section className="prose panel">
          <h2>How the count is stored</h2>
          <p>
            CLEAR_DAY writes the integer onto the mark, along with the sentence and the time it was filed. Run the job again after midnight and the integer moves. If the count crosses from positive to zero, the sentence changes from the wait line to the arrival line.
          </p>
        </section>
      </div>
    </div>
  );
}

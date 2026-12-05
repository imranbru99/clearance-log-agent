import { ARRIVED_LINE, WAIT_LINE } from "@/lib/copy";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">How it works</p>
        <h1>From a written date to a filed sentence.</h1>
        <h2>1. Name the activity</h2>
        <p>Type the activity the clinic dated. Use the words you would say at the desk: front-desk shifts, school-run driving, choir rehearsal, a booked journey.</p>
        <h2>2. Enter the clinic and the date</h2>
        <p>Record the clinic name and the calendar date they wrote. Return Day stores that day at local midnight so the count uses whole days, not hours.</p>
        <h2>3. Run CLEAR_DAY</h2>
        <p>
          An admin presses the button on the jobs desk, or the install runs npm run jobs. The job reads every open mark that is due, counts whole days, and files one sentence.
        </p>
        <h2>Before the date</h2>
        <p>{WAIT_LINE}</p>
        <h2>On the date, and after it</h2>
        <p>{ARRIVED_LINE}</p>
        <h2>If dayEnabled is off</h2>
        <p>The job leaves the sentence unfiled, marks the card held, and keeps the clinic date. Turn the flag back on and run the job again when the desk should file.</p>
        <h2>Paused and closed cards</h2>
        <p>A paused or closed mark is skipped. Reopen it when the clinic date should be counted again.</p>
      </div>
    </div>
  );
}

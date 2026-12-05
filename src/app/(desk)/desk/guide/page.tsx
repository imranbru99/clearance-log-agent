import { ARRIVED_LINE, WAIT_LINE } from "@/lib/copy";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <div className="prose stack">
      <p className="kicker">Guide</p>
      <h1>How to keep a clinic date</h1>
      <ol>
        <li>Add a mark with the activity name and the clearance date the clinic wrote.</li>
        <li>Leave the mark open if CLEAR_DAY should count it.</li>
        <li>Ask an admin to run the job, or wait until npm run jobs processes the queue.</li>
        <li>Read the filing. A positive whole-day count uses the wait sentence. Zero and negative counts use the arrival sentence.</li>
        <li>Pause a mark to skip the next count. Close it when the card should stay as history.</li>
      </ol>
      <h2>Wait sentence</h2>
      <p>{WAIT_LINE}</p>
      <h2>Arrival sentence</h2>
      <p>{ARRIVED_LINE}</p>
      <h2>Notices</h2>
      <p>Turn notices off on your profile if you still want the sentence on the card but do not want a new notice each time the wording changes.</p>
    </div>
  );
}

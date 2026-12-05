import { DISCLAIMER } from "@/lib/copy";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">Disclaimer</p>
        <h1>A date record, not a clinical decision.</h1>
        <p>{DISCLAIMER}</p>
        <p>
          Return Day does not diagnose, prescribe, or clear a person for an activity. It does not replace a clinic letter. If the date on the card and the date in the clinic letter differ, follow the clinic letter and ask the clinician.
        </p>
        <p>
          The arrival sentence is explicit: confirm with your clinician before you start. The wait sentence means the clinic date is still ahead. Neither sentence is medical advice.
        </p>
        <p>If you need urgent care, contact local emergency services. This install does not provide a crisis line.</p>
      </div>
    </div>
  );
}

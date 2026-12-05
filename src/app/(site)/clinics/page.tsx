export const metadata = { title: "Clinics" };

export default function ClinicsPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">Clinics</p>
        <h1>The clinic name travels with the date.</h1>
        <p>
          Every return mark names the clinic that wrote the clearance date. That name is a label for the card. It helps a coordinator see which desk dated the activity when several clinics share one install.
        </p>
        <h2>What the clinic writes</h2>
        <p>An activity name and a calendar date. A short note can say which desk or letter the date came from. The note is context for the date. It is not a plan of care.</p>
        <h2>What the member confirms</h2>
        <p>
          When the date arrives, the filed sentence asks the member to confirm with the clinician before starting. The clinic name on the card tells them who wrote the date they are confirming.
        </p>
        <h2>Sample on this install</h2>
        <p>
          The seeded field uses North Dock Clinic. One card is front-desk shifts, dated six whole days ahead. One card is school-run driving, dated yesterday. After CLEAR_DAY runs, both sentences are on file.
        </p>
      </div>
    </div>
  );
}

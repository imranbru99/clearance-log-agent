export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">Accessibility</p>
        <h1>Reading the field.</h1>
        <p>Pages use one main landmark and a skip link. Navigation labels name the field, the admin desk, and the public site.</p>
        <p>The lime stamp and the navy field meet in both themes. Focus is a lime outline. The theme control is a button labelled Light field or Dark field, and the choice is stored in this browser.</p>
        <p>Forms use visible labels. Errors are announced with an alert role. Dates use a native date field. Tables scroll sideways on a narrow screen instead of hiding columns.</p>
        <p>Motion is limited when the browser asks for reduced motion. The stamp stays level in that case. Print styles hide the navigation so a clearance card can be printed.</p>
        <p>If a page is hard to use, write to the desk from the contact form and name the screen and the browser.</p>
      </div>
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="page">
      <div className="wrap stack">
        <p className="kicker">Missing page</p>
        <h1>That page is not on the field.</h1>
        <p className="lede">The address does not match a public page, a clearance card, or an admin desk.</p>
        <Link className="btn" href="/">
          Back to Return Day
        </Link>
      </div>
    </main>
  );
}

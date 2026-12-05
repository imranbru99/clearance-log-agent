import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="page">
      <div className="wrap stack">
        <p className="kicker">Forbidden</p>
        <h1>This account cannot open that desk.</h1>
        <p className="lede">
          Staff cannot edit roles or delete users. Members stay on their own clearance dates. Ask an admin if your work needs a different permission.
        </p>
        <div className="row-actions">
          <Link className="btn" href="/desk">
            Back to your field
          </Link>
          <Link className="btn btn-ghost" href="/">
            Public site
          </Link>
        </div>
      </div>
    </main>
  );
}

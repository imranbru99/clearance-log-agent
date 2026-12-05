import Link from "next/link";

export const metadata = { title: "If the desk stalls" };

export default function ServerErrorPage() {
  return (
    <div className="page">
      <div className="wrap prose">
        <p className="kicker">Desk stall</p>
        <h1>If a page cannot finish, the dates are still stored.</h1>
        <p>
          A stalled page means this request failed. It does not erase the SQLite file. Sign in again, then open the field. If the job queue was mid-run, an admin can press Run CLEAR_DAY once the desk responds.
        </p>
        <p>Check that DATABASE_URL points at prisma/dev.db and that JWT_SECRET is at least 32 characters. Then run the job command again if a count was due.</p>
        <p>
          <Link className="btn" href="/">
            Return to the public field
          </Link>
        </p>
      </div>
    </div>
  );
}

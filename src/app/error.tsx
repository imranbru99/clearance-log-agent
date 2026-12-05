"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="page">
      <div className="wrap stack">
        <p className="kicker">Page error</p>
        <h1>This page could not finish loading.</h1>
        <p className="lede">The clearance dates already stored are still in the install. Try the page again.</p>
        <button className="btn" type="button" onClick={() => reset()}>
          Try again
        </button>
      </div>
    </main>
  );
}

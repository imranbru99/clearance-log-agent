"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Segoe UI, sans-serif", background: "#07182c", color: "#f4f7f1", padding: "2rem" }}>
        <h1>Return Day needs a moment.</h1>
        <p>The desk hit an unexpected error. Your stored clearance dates are not deleted by this screen.</p>
        <button type="button" onClick={() => reset()} style={{ background: "#c6f135", color: "#172400", border: 0, padding: "0.6rem 0.9rem", fontWeight: 700 }}>
          Try again
        </button>
      </body>
    </html>
  );
}

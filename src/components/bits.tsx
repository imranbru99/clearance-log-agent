import Link from "next/link";
import { formatDay } from "@/lib/format";
import { daysLabel, phaseLabel, statusLabel } from "@/lib/marks";

export function SavedNote({ flag, text }: { flag?: string; text: string }) {
  if (!flag) return null;
  return <p className="note-ok">{text}</p>;
}

export function ErrorNote({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="note-bad" role="alert">
      {text}
    </p>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      <p className="muted">{body}</p>
    </div>
  );
}

export function Pill({ kind, label }: { kind: string; label?: string }) {
  return <span className={`pill pill-${kind}`}>{label || kind}</span>;
}

export function StampCard({
  activityName,
  clinicName,
  clearanceOn,
  wholeDays,
  filedLine,
  phase,
  status,
  href,
}: {
  activityName: string;
  clinicName: string;
  clearanceOn: Date;
  wholeDays: number | null;
  filedLine: string;
  phase: string;
  status: string;
  href?: string;
}) {
  const body = (
    <article className="stamp">
      <div>
        <p className="kicker" style={{ color: "#c6f135" }}>
          {clinicName}
        </p>
        <p className="activity">{activityName}</p>
      </div>
      <div>
        <span className="stamp-date">{formatDay(clearanceOn)}</span>
        <p>{filedLine || "The CLEAR_DAY job has not filed a sentence for this date yet."}</p>
        <p className="muted" style={{ color: "#d5dfcc" }}>
          {daysLabel(wholeDays)} · {phaseLabel(phase)} · {statusLabel(status)}
        </p>
      </div>
    </article>
  );
  if (!href) return body;
  return (
    <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>
      {body}
    </Link>
  );
}

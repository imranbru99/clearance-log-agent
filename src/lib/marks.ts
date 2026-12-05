export const MARK_STATUSES = ["open", "paused", "closed"] as const;
export type MarkStatus = (typeof MARK_STATUSES)[number];

export const MARK_PHASES = ["open", "waiting", "arrived", "held"] as const;
export type MarkPhase = (typeof MARK_PHASES)[number];

export function isMarkStatus(value: string): value is MarkStatus {
  return (MARK_STATUSES as readonly string[]).includes(value);
}

export function isMarkPhase(value: string): value is MarkPhase {
  return (MARK_PHASES as readonly string[]).includes(value);
}

export function statusLabel(status: string) {
  if (status === "open") return "Open";
  if (status === "paused") return "Paused";
  if (status === "closed") return "Closed";
  return status;
}

export function phaseLabel(phase: string) {
  if (phase === "open") return "Not filed";
  if (phase === "waiting") return "Waiting";
  if (phase === "arrived") return "Date arrived";
  if (phase === "held") return "Held";
  return phase;
}

export function daysLabel(wholeDays: number | null | undefined) {
  if (wholeDays == null) return "Count not filed yet";
  if (wholeDays > 1) return `${wholeDays} whole days until the clinic date`;
  if (wholeDays === 1) return "1 whole day until the clinic date";
  if (wholeDays === 0) return "The clinic date is today";
  if (wholeDays === -1) return "The clinic date was 1 whole day ago";
  return `The clinic date was ${Math.abs(wholeDays)} whole days ago`;
}

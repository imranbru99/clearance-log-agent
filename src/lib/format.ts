import { isoDate } from "@/lib/dates";
import { phaseLabel, statusLabel } from "@/lib/marks";

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatWhen(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function markLine(activityName: string, when: Date, status: string) {
  return `${activityName} · ${formatDay(when)} · ${statusLabel(status)}`;
}

export function phaseLine(when: Date, phase: string) {
  return `${formatDay(when)} · ${phaseLabel(phase)}`;
}

export function dayKey(date: Date) {
  return isoDate(date);
}

export function paragraphsOf(value: string) {
  return value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function featuresOf(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

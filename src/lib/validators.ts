import { addDays, endOfDay, parseDay, startOfDay } from "@/lib/dates";
import { isMarkStatus, type MarkStatus } from "@/lib/marks";

export type MarkInput = {
  activityName: string;
  clinicName: string;
  clearanceOn: Date;
  contextNote: string;
  status: MarkStatus;
};

export function parseMark(formData: FormData): { ok: true; data: MarkInput } | { ok: false; error: string } {
  const activityName = cleanText(formData.get("activityName"), 120);
  const clinicName = cleanText(formData.get("clinicName"), 120);
  const contextNote = cleanText(formData.get("contextNote"), 2000);
  const clearanceOn = parseDay(String(formData.get("day") || ""));
  const status = String(formData.get("status") || "open");
  if (activityName.length < 2) return { ok: false, error: "Enter the activity name." };
  if (clinicName.length < 2) return { ok: false, error: "Enter the clinic that wrote the date." };
  if (!clearanceOn) return { ok: false, error: "Enter the clearance date the clinic wrote." };
  if (!isMarkStatus(status)) return { ok: false, error: "Choose open, paused, or closed." };
  const now = new Date();
  if (clearanceOn < startOfDay(addDays(now, -730)) || clearanceOn > endOfDay(addDays(now, 1095))) {
    return { ok: false, error: "Keep the clearance date within two years back or three years ahead." };
  }
  return { ok: true, data: { activityName, clinicName, clearanceOn, contextNote, status } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "")
    .trim()
    .slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  return safePath(typeof value === "string" ? value : undefined);
}

export function safePath(value: string | undefined, fallback = "/desk") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}

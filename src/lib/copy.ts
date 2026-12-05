export const WAIT_LINE = "Wait for the date your clinic wrote.";

export const ARRIVED_LINE =
  "The date your clinic wrote has arrived. Confirm with your clinician before you start.";

export const PRODUCT = "Return Day";

export const DISCLAIMER =
  "Return Day stores an activity name and the clearance date a clinic wrote, then counts whole days until that date. Confirm with your clinician before you start an activity.";

export function sentenceForDays(wholeDays: number) {
  return wholeDays > 0 ? WAIT_LINE : ARRIVED_LINE;
}

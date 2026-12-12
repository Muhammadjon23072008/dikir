/** Local calendar day as "YYYY-MM-DD". UTC is avoided on purpose: a child's day ends at local midnight. */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

/** The seven days (Monday first) of the week that contains `date`. */
export function weekDays(date: Date): string[] {
  const sinceMonday = (date.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => dayKey(addDays(date, i - sinceMonday)));
}

export const weekKey = (date: Date): string => weekDays(date)[0];

/** Days left in the week, counting today. */
export const daysLeftInWeek = (date: Date): number => 7 - ((date.getDay() + 6) % 7);

export const WEEKDAY_SHORT = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

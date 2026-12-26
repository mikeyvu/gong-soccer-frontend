import { TEAM_TIME_ZONE } from "./games";

/** Whole cents from what was typed, or null when it isn't an amount with at most 2 decimals. */
export function parseCents(text: string): number | null {
  const match = /^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(text.trim());
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
}

export const toCents = (amount: number) => Math.round(amount * 100);

/** Today's date (YYYY-MM-DD) where the team is, the same day the backend uses. */
export function teamToday(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TEAM_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** "30 Sept 1993" from YYYY-MM-DD, the same date in every time zone. */
export function formatPlainDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${date}T00:00:00Z`));
}

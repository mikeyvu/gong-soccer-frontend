import type { Attendance, FeeStatus, GamePlayer, MyGameStatus, ParticipantStatus, TeamGame } from "@/types";
import { formatCurrency } from "./formatters";

export const money = (n: number) => formatCurrency(n, "USD");

/**
 * Game times follow the team, not the viewer. Every team is in Sydney for now; later each team
 * gets its own zone from its location. The backend sends every game timestamp with the team's
 * offset (e.g. "2026-12-05T16:00:00+11:00"), so screens show the wall-clock time in the string as is.
 */
export const TEAM_TIME_ZONE = "Australia/Sydney";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");

type Wall = { y: number; mo: number; d: number; h: number; mi: number };

/** The date and time written in an ISO string, ignoring the viewer's zone. */
function wall(iso: string): Wall {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (m && /([+-]\d{2}:?\d{2})$/.test(iso)) {
    return { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] };
  }
  // No offset in the string (or a "Z"): show it in the team's zone.
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TEAM_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date(iso)).map((p) => [p.type, p.value])
  );
  return { y: +parts.year, mo: +parts.month, d: +parts.day, h: +parts.hour, mi: +parts.minute };
}

const weekday = (w: Wall) => WEEKDAYS[new Date(Date.UTC(w.y, w.mo - 1, w.d)).getUTCDay()];
const clock = (w: Wall) => `${w.h % 12 || 12}:${pad(w.mi)} ${w.h >= 12 ? "pm" : "am"}`;

/** "Sat 5 Dec · 4:00 pm" (card titles, mockup 9). */
export function formatGameWhen(iso: string): string {
  const w = wall(iso);
  return `${weekday(w).slice(0, 3)} ${w.d} ${MONTHS[w.mo - 1].slice(0, 3)} · ${clock(w)}`;
}

/** "Saturday 5 December · 4:00 pm" (game details, mockup 11). */
export function formatGameWhenLong(iso: string): string {
  const w = wall(iso);
  return `${weekday(w)} ${w.d} ${MONTHS[w.mo - 1]} · ${clock(w)}`;
}

/** "Mon 30 Nov" (wait list join dates). Empty when the date is missing or unreadable. */
export function formatDayMonth(iso: string | null | undefined): string {
  if (!iso || Number.isNaN(Date.parse(iso))) return "";
  const w = wall(iso);
  return `${weekday(w).slice(0, 3)} ${w.d} ${MONTHS[w.mo - 1].slice(0, 3)}`;
}

/** "5 Dec" from a form date (YYYY-MM-DD), with the year when it isn't this one: "5 Dec 2025". */
export function formatDate(date: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[mo - 1].slice(0, 3)}${date.slice(0, 4) === todayLocal().slice(0, 4) ? "" : ` ${y}`}`;
}

/** Day number and short month for date tiles: { day: "05", month: "Dec" }. */
export function dateTile(iso: string): { day: string; month: string } {
  const w = wall(iso);
  return { day: pad(w.d), month: MONTHS[w.mo - 1].slice(0, 3) };
}

/** The team zone's UTC offset at a given instant, in minutes. */
function zoneOffset(at: number): number {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: TEAM_TIME_ZONE, timeZoneName: "longOffset" })
    .formatToParts(new Date(at))
    .find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const m = name.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 0;
}

/** The form's date and kick-off, in the team's zone → ISO with that zone's offset, e.g. 2026-12-05T16:00:00+11:00. */
export function toStartsAt(date: string, timeOfDay: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = timeOfDay.split(":").map(Number);
  const asUtc = Date.UTC(y, mo - 1, d, h, mi);
  // Two passes settle the offset across daylight-saving changes.
  let off = zoneOffset(asUtc);
  off = zoneOffset(asUtc - off * 60000);
  const sign = off >= 0 ? "+" : "-";
  return `${date}T${pad(h)}:${pad(mi)}:00${sign}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
}

/** ISO from the API → the form's date (YYYY-MM-DD) and time (HH:MM), as written. */
export function fromStartsAt(iso: string): { date: string; time: string } {
  const w = wall(iso);
  return { date: `${w.y}-${pad(w.mo)}-${pad(w.d)}`, time: `${pad(w.h)}:${pad(w.mi)}` };
}

/** Today's date in the team's zone. */
export function todayLocal(): string {
  return fromStartsAt(new Date().toISOString()).date;
}

export const spotsLeft = (g: Pick<TeamGame, "maxPlayers" | "registeredCount">) =>
  Math.max(0, g.maxPlayers - g.registeredCount);

export const isFull = (g: Pick<TeamGame, "maxPlayers" | "registeredCount">) => spotsLeft(g) === 0;

export const fillPercent = (g: Pick<TeamGame, "maxPlayers" | "registeredCount">) =>
  Math.min(100, Math.round((g.registeredCount / Math.max(1, g.maxPlayers)) * 100));

/** "4 spots left" / "Full · 3 waiting". */
export function spotsText(g: Pick<TeamGame, "maxPlayers" | "registeredCount" | "waitlistCount">): string {
  const left = spotsLeft(g);
  return left > 0 ? `${left} spot${left === 1 ? "" : "s"} left` : `Full · ${g.waitlistCount} waiting`;
}

/** The caller's status as a badge status, or null when they haven't signed up. */
export function myBadgeStatus(status: MyGameStatus): ParticipantStatus | null {
  switch (status) {
    case "REGISTERED":
      return "registered";
    case "WAITLISTED":
      return "waitingList";
    case "WITHDRAWN":
      return "withdrew";
    default:
      return null;
  }
}

/** Name for player lists. Players don't get emails (captains only), so the last fallback is "Player". */
export const playerName = (p: { fullName: string | null; email?: string }) => p.fullName || p.email || "Player";

/**
 * A no-show keeps half the fee and gets the other half back. An odd cent stays with the kept half
 * ($12.55: $6.28 kept, $6.27 back), as the backend does.
 */
export function noShowSplit(fee: number): { kept: number; back: number } {
  const cents = Math.round(fee * 100);
  const kept = Math.ceil(cents / 2);
  return { kept: kept / 100, back: (cents - kept) / 100 };
}

/** A played game whose players the captain still has to confirm. */
export const needsConfirming = (g: Pick<TeamGame, "status" | "confirmedAt">) => g.status === "PLAYED" && !g.confirmedAt;

/** "2 played · 1 no show"; the no-shows are left out when there are none. */
export const attendanceText = (played: number, noShows: number) =>
  `${played} played${noShows > 0 ? ` · ${noShows} no show${noShows === 1 ? "" : "s"}` : ""}`;

/** How many played and how many didn't show up, from a confirmed game's players. */
export function countAttendance(players: Pick<GamePlayer, "attendance">[]): { played: number; noShows: number } {
  return {
    played: players.filter((p) => p.attendance === "PLAYED").length,
    noShows: players.filter((p) => p.attendance === "NO_SHOW").length,
  };
}

/**
 * One line on who's in a game: "14 of 18 registered", or who played once the captain has confirmed.
 * After confirming, registeredCount covers everyone on the list: added players and no-shows too.
 */
export function turnoutText(g: Pick<TeamGame, "confirmedAt" | "playedCount" | "registeredCount" | "maxPlayers">): string {
  if (!g.confirmedAt) return `${g.registeredCount} of ${g.maxPlayers} registered`;
  return g.playedCount == null ? "Players confirmed" : attendanceText(g.playedCount, g.registeredCount - g.playedCount);
}

/** What happened to the caller's fee for a played game, or null when they paid nothing for it. */
export function playedFeeNote(fee: number, feeStatus: FeeStatus, attendance: Attendance | null | undefined): string | null {
  if (feeStatus === "PENDING") {
    return `Your ${money(fee)} fee is pending until the captain confirms who played. You keep paying the full fee if you played; if you didn't show up, half comes back.`;
  }
  if (feeStatus !== "FINAL") return null;
  if (attendance === "NO_SHOW") {
    const { kept, back } = noShowSplit(fee);
    return `You were marked as not showing up. ${money(kept)} of the fee was kept and ${money(back)} went back to your balance.`;
  }
  if (attendance === "PLAYED") return `You played. Your ${money(fee)} fee is final.`;
  return "Your fee for this game is settled.";
}

/** The balance can't cover the fee. Unknown balance (still loading, or failed) never blocks. */
export const cannotAfford = (balance: number | null | undefined, fee: number) => balance != null && balance < fee;

export const LOW_BALANCE_REASON = "Your balance is not enough to register for this game";

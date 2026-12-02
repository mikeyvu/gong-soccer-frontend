import type { MyGameStatus, ParticipantStatus, TeamGame } from "@/types";
import { formatCurrency } from "./formatters";

export const money = (n: number) => formatCurrency(n, "USD");

const time = (d: Date) =>
  d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace("AM", "am").replace("PM", "pm");

/** "Sat 5 Dec · 4:00 pm" (card titles, mockup 9). */
export function formatGameWhen(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return `${day} · ${time(d)}`;
}

/** "Saturday 5 December · 4:00 pm" (game details, mockup 11). */
export function formatGameWhenLong(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  return `${day} · ${time(d)}`;
}

/** "Mon 30 Nov" (wait list join dates). */
export function formatDayMonth(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

/** Local date and time from the form → ISO with the browser's UTC offset, e.g. 2026-12-05T16:00:00+11:00. */
export function toStartsAt(date: string, timeOfDay: string): string {
  const d = new Date(`${date}T${timeOfDay}:00`);
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, "0");
  return `${date}T${timeOfDay}:00${sign}${pad(off / 60)}:${pad(off % 60)}`;
}

/** ISO → the form's local date (YYYY-MM-DD) and time (HH:MM). */
export function fromStartsAt(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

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

export const playerName = (p: { fullName: string | null; email?: string }) => p.fullName || p.email || "Player";

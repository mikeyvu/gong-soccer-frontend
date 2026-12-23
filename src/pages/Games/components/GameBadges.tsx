import { Badge, ParticipantStatusBadge } from "@/ui";
import { isFull, myBadgeStatus, needsConfirming, spotsText } from "@/lib/games";
import type { Attendance, TeamGame } from "@/types";

/** Capacity for captains and lists: "4 spots left", "Full · 3 waiting", "Cancelled", or a played game's state. */
export function SpotsBadge({ game }: { game: TeamGame }) {
  if (game.status === "CANCELLED") return <Badge variant="destructive">Cancelled</Badge>;
  if (game.status === "PLAYED") {
    return needsConfirming(game) ? <Badge variant="warning">Players to confirm</Badge> : <Badge variant="neutral">Played</Badge>;
  }
  return <Badge variant={isFull(game) ? "warning" : "success"}>{spotsText(game)}</Badge>;
}

/** The caller's own status ("Confirmed", "Wait list · #2", "Withdrew"); capacity when they haven't signed up. */
export function MyStatusBadge({ game }: { game: TeamGame }) {
  if (game.status === "CANCELLED") return <Badge variant="destructive">Cancelled</Badge>;
  if (game.status === "PLAYED") return <Badge variant="neutral">Played</Badge>;
  const status = myBadgeStatus(game.myStatus);
  if (!status) return <SpotsBadge game={game} />;
  return <ParticipantStatusBadge status={status} slot={game.myWaitlistPosition ?? undefined} />;
}

/** "Fee pending" while the caller's fee is held, until the captain confirms who played. */
export function FeePendingBadge({ game }: { game: Pick<TeamGame, "myFeeStatus"> }) {
  return game.myFeeStatus === "PENDING" ? <Badge variant="warning">Fee pending</Badge> : null;
}

/** A player's attendance once the captain has confirmed. */
export function AttendanceBadge({ attendance }: { attendance: Attendance | null }) {
  if (attendance === "PLAYED") return <Badge variant="success">Played</Badge>;
  if (attendance === "NO_SHOW") return <Badge variant="destructive">No show</Badge>;
  return null;
}

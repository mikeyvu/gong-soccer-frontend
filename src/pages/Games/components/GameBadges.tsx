import { Badge, ParticipantStatusBadge } from "@/ui";
import { isFull, myBadgeStatus, spotsText } from "@/lib/games";
import type { TeamGame } from "@/types";

/** Capacity for captains and lists: "4 spots left", "Full · 3 waiting", or "Cancelled". */
export function SpotsBadge({ game }: { game: TeamGame }) {
  if (game.status === "CANCELLED") return <Badge variant="destructive">Cancelled</Badge>;
  return <Badge variant={isFull(game) ? "warning" : "success"}>{spotsText(game)}</Badge>;
}

/** The caller's own status ("Confirmed", "Wait list · #2", "Withdrew"); capacity when they haven't signed up. */
export function MyStatusBadge({ game }: { game: TeamGame }) {
  if (game.status === "CANCELLED") return <Badge variant="destructive">Cancelled</Badge>;
  const status = myBadgeStatus(game.myStatus);
  if (!status) return <SpotsBadge game={game} />;
  return <ParticipantStatusBadge status={status} slot={game.myWaitlistPosition ?? undefined} />;
}

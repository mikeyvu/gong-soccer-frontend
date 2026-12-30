import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Wallet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { attendanceText, countAttendance, formatGameWhenLong, money, playedFeeNote, playerName } from "@/lib/games";
import { cn, resolveAssetUrl } from "@/lib/utils";
import { getGame } from "@/services/gameService";
import {
  Button,
  DetailsDialogBody,
  DetailsDialogClose,
  DetailsDialogContent,
  DetailsDialogDescription,
  DetailsDialogTitle,
  MemberAvatar,
  Skeleton,
} from "@/ui";
import DetailRow from "@/components/DetailRow";
import { AttendanceBadge } from "./GameBadges";
import type { Attendance, FeeStatus, GameDetail } from "@/types";

/** The caller's own part in a game, from their history. */
export interface MyResult {
  outcome: Attendance;
  feeStatus: FeeStatus;
}

/** Mounted only while the pop-up is open, so each opening loads the game afresh. */
function GameContent({ gameId, mine }: { gameId: number; mine?: MyResult }) {
  const { auth } = useAuth();
  const [game, setGame] = useState<GameDetail | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let off = false;
    getGame(gameId)
      .then((g) => { if (!off) setGame(g); })
      .catch(() => { if (!off) setError(true); });
    return () => { off = true; };
  }, [gameId, attempt]);

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="m-0 text-destructive">Couldn't load this game. Please try again.</p>
        <Button variant="outline" size="sm" onClick={() => { setError(false); setAttempt((n) => n + 1); }}>Try again</Button>
      </div>
    );
  }
  if (!game) {
    return (
      <div role="status" aria-label="Loading game" className="flex flex-col gap-3">
        <Skeleton className="h-[60px] rounded-tile" />
        <Skeleton className="h-[140px] rounded-tile" />
      </div>
    );
  }

  const myId = auth.user?.id;
  const isMe = (userId: number) => myId != null && String(userId) === String(myId);
  const turnout = countAttendance(game.players);
  // The captain may have confirmed since the list loaded, so the game's own answer comes first.
  // Without it, the list's outcome only counts once the game was confirmed there too.
  const myAttendance =
    game.players.find((p) => isMe(p.userId))?.attendance ?? (mine?.feeStatus === "FINAL" ? mine.outcome : null);
  const feeNote = !mine
    ? null
    : game.fee === 0
      ? "This game was free."
      : playedFeeNote(game.fee, game.myFeeStatus ?? mine.feeStatus, myAttendance);

  return (
    <>
      <div className="-mt-3 shrink-0 border-t border-muted">
        <DetailRow compact icon={<Wallet />} label="Fee each" value={money(game.fee)} />
      </div>
      {/* The only part that shrinks and scrolls. The minimum keeps two rows in view on very short screens. */}
      <section aria-labelledby={`joined-${gameId}`} className={cn("flex flex-col gap-1", game.players.length > 2 && "min-h-[150px]")}>
        <h3 id={`joined-${gameId}`} className="m-0 shrink-0 text-[15px] font-semibold">Who joined</h3>
        <p className="m-0 shrink-0 text-sm text-muted-foreground">
          {game.confirmedAt
            ? attendanceText(turnout.played, turnout.noShows)
            : `${game.registeredCount} registered · the captain hasn't confirmed who played yet`}
        </p>
        {game.players.length > 0 && (
          // About five players at most, fewer on a short screen, so the rest of the pop-up never moves.
          // tabIndex lets the keyboard scroll it.
          <ul
            tabIndex={0}
            aria-labelledby={`joined-${gameId}`}
            className="m-0 flex max-h-[280px] min-h-0 list-none flex-col overflow-y-auto rounded-tile p-0 pr-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {game.players.map((p) => (
              <li key={p.userId} className="flex min-w-0 shrink-0 items-center gap-3 border-b border-muted py-2.5 last:border-b-0">
                <MemberAvatar name={playerName(p)} src={p.avatarUrl ? resolveAssetUrl(p.avatarUrl) : undefined} size="sm" />
                <span className="min-w-0 flex-1 truncate font-medium">{playerName(p)}{isMe(p.userId) && " (you)"}</span>
                <AttendanceBadge attendance={p.attendance} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {feeNote && <p className="m-0 shrink-0 rounded-tile bg-background px-3.5 py-3 text-sm">{feeNote}</p>}
    </>
  );
}

/** Details of one past game, over the Game history list. */
export default function HistoryGameDialog({
  gameId,
  startsAt,
  location,
  mine,
}: {
  gameId: number;
  startsAt: string;
  location: string;
  /** Undefined for a game the caller wasn't in: no line about their fee. */
  mine?: MyResult;
}) {
  return (
    <DetailsDialogContent>
      <DetailsDialogTitle>Game details</DetailsDialogTitle>
      <DetailsDialogDescription className="sr-only">When and where the game was, and who joined.</DetailsDialogDescription>
      <DetailsDialogBody className="gap-3">
        <div className="shrink-0">
          <DetailRow compact icon={<CalendarDays />} label="Date and time" value={formatGameWhenLong(startsAt)} />
          <DetailRow compact icon={<MapPin />} label="Location" value={location} />
        </div>
        <GameContent gameId={gameId} mine={mine} />
      </DetailsDialogBody>
      <DetailsDialogClose className="w-full shrink-0">Close</DetailsDialogClose>
    </DetailsDialogContent>
  );
}

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { attendanceText, countAttendance, formatDayMonth, formatGameWhen, playerName } from "@/lib/games";
import { resolveAssetUrl } from "@/lib/utils";
import { getGame } from "@/services/gameService";
import { AppScreen, Badge, Card, MemberAvatar, ScreenHeader, Skeleton } from "@/ui";
import { AttendanceBadge } from "./components/GameBadges";
import type { GameDetail } from "@/types";

/**
 * Player list for one game (mockup 12): confirmed players and the numbered wait list.
 * Once the captain has confirmed who played, it shows each player's attendance instead.
 */
export default function GamePlayersPage() {
  const { teamId = "", gameId = "" } = useParams<{ teamId: string; gameId: string }>();
  const { auth } = useAuth();
  const [game, setGame] = useState<GameDetail | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let off = false;
    getGame(gameId).then((g) => { if (!off) setGame(g); }).catch(() => { if (!off) setError(true); });
    return () => { off = true; };
  }, [gameId]);

  const turnout = countAttendance(game?.players ?? []);
  const myId = auth.user?.id;
  const you = (userId: number) => (myId != null && String(userId) === String(myId) ? " (you)" : "");

  return (
    <AppScreen>
      <ScreenHeader
        title="Player list"
        subtitle={game ? `${formatGameWhen(game.startsAt)} · ${game.location.split(",")[0]}` : undefined}
        backTo={`/${teamId}/games/${gameId}`}
        backLabel="Back to game details"
      />
      {error ? (
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load the player list. Please try again.</p></Card>
      ) : !game ? (
        <Skeleton className="h-[320px] rounded-card" />
      ) : game.confirmedAt ? (
        <>
          <h2 className="m-0 mt-1 flex items-center gap-2 text-[15px] font-semibold">
            Attendance{" "}
            <Badge variant="success">{attendanceText(turnout.played, turnout.noShows)}</Badge>
          </h2>
          {game.players.length ? (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {game.players.map((p) => (
                <li key={p.userId} className="flex min-w-0 items-center gap-3 rounded-tile border border-border bg-card px-3.5 py-2.5">
                  <MemberAvatar name={playerName(p)} src={p.avatarUrl ? resolveAssetUrl(p.avatarUrl) : undefined} size="sm" />
                  <span className="min-w-0 flex-1 truncate font-medium">{playerName(p)}{you(p.userId)}</span>
                  <AttendanceBadge attendance={p.attendance} />
                </li>
              ))}
            </ul>
          ) : (
            <Card variant="dashed">Nobody played in this game.</Card>
          )}
          <p className="m-0 text-sm text-muted-foreground">
            Confirmed on {formatDayMonth(game.confirmedAt)}. Players who didn't show up got half the fee back; anyone still on the wait list got all of it back.
          </p>
        </>
      ) : (
        <>
          <h2 className="m-0 mt-1 flex items-center gap-2 text-[15px] font-semibold">
            Confirmed <Badge variant="success">{game.registeredCount} of {game.maxPlayers}</Badge>
          </h2>
          {game.players.length ? (
            <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
              {game.players.map((p) => (
                <li key={p.userId} className="flex min-w-0 items-center gap-2 rounded-tile border border-border bg-card px-2.5 py-2 text-sm font-medium">
                  <MemberAvatar name={playerName(p)} src={p.avatarUrl ? resolveAssetUrl(p.avatarUrl) : undefined} size="sm" />
                  <span className="truncate">{playerName(p)}{you(p.userId)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Card variant="dashed">Nobody has registered yet.</Card>
          )}

          <h2 className="m-0 mt-3 flex items-center gap-2 text-[15px] font-semibold">
            Wait list <Badge variant="warning">{game.waitlistCount} waiting</Badge>
          </h2>
          {game.waitlist.length ? (
            <ol className="m-0 flex list-none flex-col gap-2 p-0">
              {game.waitlist.map((w) => (
                <li key={w.userId} className="flex items-center gap-3 rounded-tile border border-border bg-card px-3.5 py-2.5">
                  <span
                    className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-warning-soft px-1.5 text-xs font-semibold tabular-nums text-warning"
                    role="img"
                    aria-label={`Number ${w.position}`}
                  >
                    {w.position}
                  </span>
                  <MemberAvatar name={playerName(w)} src={w.avatarUrl ? resolveAssetUrl(w.avatarUrl) : undefined} size="sm" />
                  <span className="min-w-0 flex-1 truncate font-medium">{playerName(w)}{you(w.userId)}</span>
                  {formatDayMonth(w.joinedAt) && (
                    <span className="shrink-0 text-[13px] text-muted-foreground">Joined {formatDayMonth(w.joinedAt)}</span>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <Card variant="dashed">
              Nobody's waiting. Once {game.maxPlayers} have registered, new sign-ups queue here in order.
            </Card>
          )}
        </>
      )}
    </AppScreen>
  );
}

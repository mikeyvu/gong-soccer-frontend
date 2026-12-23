import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Wallet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRole } from "@/hooks/useRole";
import { roleHomePath } from "@/lib/routes";
import { fillPercent, formatDayMonth, formatGameWhenLong, isFull, money, needsConfirming, playerName, spotsLeft } from "@/lib/games";
import { resolveAssetUrl } from "@/lib/utils";
import { getGame } from "@/services/gameService";
import { getUserBalance } from "@/services/profileService";
import { AppScreen, Button, Card, CardGrid, CardTitle, Display, FormMessage, IconTile, ListRow, MemberAvatar, Progress, ScreenHeader, Skeleton } from "@/ui";
import CancelGameDialog from "./components/CancelGameDialog";
import RegistrationPanel, { type RegistrationChange } from "./components/RegistrationPanel";
import { FeePendingBadge, MyStatusBadge } from "./components/GameBadges";
import type { GameDetail } from "@/types";

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3.5 border-b border-muted py-3.5 last:border-b-0">
      <IconTile>{icon}</IconTile>
      <div className="min-w-0">
        <p className="m-0 text-[13px] text-muted-foreground">{label}</p>
        <p className="m-0 mt-0.5 font-semibold">{value}</p>
      </div>
    </div>
  );
}

/**
 * Game details (mockup 11). Captains get Edit / Cancel, and Confirm players once the game is played;
 * everyone gets their own registration and, after the match, what happened to their fee.
 */
export default function GameDetailsPage() {
  const { teamId = "", gameId = "" } = useParams<{ teamId: string; gameId: string }>();
  const { role, isCaptain } = useRole();
  const { auth } = useAuth();
  const location = useLocation();
  const [game, setGame] = useState<GameDetail | null>(null);
  const [error, setError] = useState(false);
  // The confirm screen comes back here with what it did.
  const [notice, setNotice] = useState(() => (location.state as { notice?: string } | null)?.notice ?? "");
  const [balance, setBalance] = useState<number | null>(null);
  const navigate = useNavigate();

  // Show the confirm screen's message once: drop it from history so a reload doesn't repeat it.
  useEffect(() => {
    if ((location.state as { notice?: string } | null)?.notice) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  const load = useCallback(() => {
    return getGame(gameId)
      .then((g) => { setGame(g); setError(false); })
      .catch(() => setError(true));
  }, [gameId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    let off = false;
    getUserBalance().then((b) => { if (!off) setBalance(b.balance); }).catch(() => { /* unknown balance never blocks Register */ });
    return () => { off = true; };
  }, []);

  function handleRegistration(change: RegistrationChange) {
    setNotice(change.message);
    setBalance(change.balance);
    load();
  }

  const backTo = isCaptain ? `/${teamId}/games` : roleHomePath(teamId, role);
  const header = <ScreenHeader title="Game details" backTo={backTo} backLabel={isCaptain ? "Back to games" : "Back to home"} />;

  if (error && !game) {
    return (
      <AppScreen>
        {header}
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load this game. It may have been removed.</p></Card>
      </AppScreen>
    );
  }
  if (!game) {
    return (
      <AppScreen>
        {header}
        <Skeleton className="h-[220px] rounded-card" />
        <Skeleton className="h-[140px] rounded-hero" />
      </AppScreen>
    );
  }

  const cancelled = game.status === "CANCELLED";
  const open = game.status === "SCHEDULED";
  const played = game.status === "PLAYED";
  const toConfirm = needsConfirming(game);
  const myId = auth.user?.id;
  const myAttendance = game.players.find((p) => myId != null && String(p.userId) === String(myId))?.attendance ?? null;
  const left = spotsLeft(game);
  const shown = game.players.slice(0, 3);

  return (
    <AppScreen>
      {header}

      {cancelled && <FormMessage>This game was cancelled. Registered and wait-listed players got their {money(game.fee)} fee back.</FormMessage>}
      {notice && <FormMessage tone="success">{notice}</FormMessage>}

      <CardGrid>
        <Card className="gap-0 py-1">
          <DetailRow icon={<CalendarDays />} label="Date and time" value={formatGameWhenLong(game.startsAt)} />
          <DetailRow icon={<MapPin />} label="Location" value={game.location} />
          <DetailRow
            icon={<Wallet />}
            label="Fee each"
            value={`${money(game.fee)}${isCaptain && game.feesCollected != null ? ` · ${money(game.feesCollected)} collected` : ""}`}
          />
        </Card>

        <div className="flex min-w-0 flex-col gap-3.5">
          <Card variant="pitch" className="gap-0">
            <p className="m-0 text-[13px] text-pitch-muted">Registered</p>
            <p className="m-0 mt-1 flex items-baseline gap-2">
              <Display as="span" size="lg">{game.registeredCount}</Display>
              <Display as="span" size="xs" className="text-pitch-muted">/ {game.maxPlayers}</Display>
            </p>
            <Progress tone="onPitch" value={fillPercent(game)} className="mt-3 h-2" aria-label="Registered" />
            <p className="m-0 mt-2.5 text-[13px] text-pitch-muted">
              {isFull(game) ? "Full" : `${left} spot${left === 1 ? "" : "s"} left`} · {game.waitlistCount ? `${game.waitlistCount} waiting` : "nobody waiting"}
            </p>
          </Card>

          <ListRow
            to={`/${teamId}/games/${game.id}/players`}
            leading={
              shown.length ? (
                <span className="flex pl-2.5" aria-hidden="true">
                  {shown.map((p) => (
                    <MemberAvatar key={p.userId} name={playerName(p)} src={p.avatarUrl ? resolveAssetUrl(p.avatarUrl) : undefined} className="-ml-2.5 border-2 border-card" />
                  ))}
                  {game.players.length > 3 && (
                    <span className="-ml-2.5 flex size-9 items-center justify-center rounded-full border-2 border-card bg-muted font-display text-sm font-bold">
                      +{game.players.length - 3}
                    </span>
                  )}
                </span>
              ) : undefined
            }
            title="Player list"
            subtitle={
              game.confirmedAt
                ? `${game.players.filter((p) => p.attendance === "PLAYED").length} played · confirmed ${formatDayMonth(game.confirmedAt)}`
                : `${game.registeredCount} confirmed${game.waitlistCount ? ` · ${game.waitlistCount} waiting` : ""}`
            }
          />
        </div>
      </CardGrid>

      <CardGrid className="empty:hidden md:items-start">
        {isCaptain && played && (
          toConfirm ? (
            <Card>
              <CardTitle>Who played?</CardTitle>
              <p className="m-0 text-sm text-muted-foreground">
                Players' fees stay pending until you confirm who took part. You can do this once.
              </p>
              <Button asChild className="w-full">
                <Link to={`/${teamId}/games/${game.id}/confirm`}>Confirm players</Link>
              </Button>
            </Card>
          ) : (
            <p className="m-0 text-sm text-muted-foreground">
              Players confirmed on {formatDayMonth(game.confirmedAt)}. Every fee for this game is settled.
            </p>
          )
        )}

        {!cancelled && (open || game.myFeeStatus !== "NONE") && (
          <Card>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>You</CardTitle>
              <span className="flex flex-wrap items-center justify-end gap-1.5">
                <FeePendingBadge game={game} />
                <MyStatusBadge game={game} />
              </span>
            </div>
            <RegistrationPanel game={game} onChanged={handleRegistration} balance={balance} myAttendance={myAttendance} />
          </Card>
        )}
      </CardGrid>

      {isCaptain && open && (
        <div className="mt-auto grid grid-cols-2 gap-3 pt-2 md:mt-0 md:w-full md:max-w-app">
          <Button asChild variant="outline" className="w-full">
            <Link to={`/${teamId}/games/${game.id}/edit`}>Edit game</Link>
          </Button>
          <CancelGameDialog game={game} onCancelled={(g) => { setGame(g); setNotice(""); }} />
        </div>
      )}
    </AppScreen>
  );
}

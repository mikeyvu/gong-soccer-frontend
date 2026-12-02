import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Wallet } from "lucide-react";
import { useRole } from "@/hooks/useRole";
import { roleHomePath } from "@/lib/routes";
import { fillPercent, formatGameWhenLong, isFull, money, playerName, spotsLeft } from "@/lib/games";
import { resolveAssetUrl } from "@/lib/utils";
import { getGame } from "@/services/gameService";
import { AppScreen, Button, Card, CardTitle, Display, FormMessage, IconTile, ListRow, MemberAvatar, Progress, ScreenHeader, Skeleton } from "@/ui";
import CancelGameDialog from "./components/CancelGameDialog";
import RegistrationPanel, { type RegistrationChange } from "./components/RegistrationPanel";
import { MyStatusBadge } from "./components/GameBadges";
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

/** Game details (mockup 11). Captains get Edit / Cancel; everyone gets their own registration. */
export default function GameDetailsPage() {
  const { teamId = "", gameId = "" } = useParams<{ teamId: string; gameId: string }>();
  const { role, isCaptain } = useRole();
  const [game, setGame] = useState<GameDetail | null>(null);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(() => {
    return getGame(gameId)
      .then((g) => { setGame(g); setError(false); })
      .catch(() => setError(true));
  }, [gameId]);

  useEffect(() => { load(); }, [load]);

  function handleRegistration(change: RegistrationChange) {
    setNotice(change.message);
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
  const left = spotsLeft(game);
  const shown = game.players.slice(0, 3);

  return (
    <AppScreen>
      {header}

      {cancelled && <FormMessage>This game was cancelled. Registered players got their {money(game.fee)} fee back.</FormMessage>}
      {notice && <FormMessage tone="success">{notice}</FormMessage>}

      <Card className="gap-0 py-1">
        <DetailRow icon={<CalendarDays />} label="Date and time" value={formatGameWhenLong(game.startsAt)} />
        <DetailRow icon={<MapPin />} label="Location" value={game.location} />
        <DetailRow
          icon={<Wallet />}
          label="Fee each"
          value={`${money(game.fee)}${isCaptain && game.feesCollected != null ? ` · ${money(game.feesCollected)} collected` : ""}`}
        />
      </Card>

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
        subtitle={`${game.registeredCount} confirmed${game.waitlistCount ? ` · ${game.waitlistCount} waiting` : ""}`}
      />

      {!cancelled && (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>You</CardTitle>
            <MyStatusBadge game={game} />
          </div>
          <RegistrationPanel game={game} onChanged={handleRegistration} />
        </Card>
      )}

      {isCaptain && open && (
        <div className="mt-auto grid grid-cols-2 gap-3 pt-2">
          <Button asChild variant="outline" className="w-full">
            <Link to={`/${teamId}/games/${game.id}/edit`}>Edit game</Link>
          </Button>
          <CancelGameDialog game={game} onCancelled={(g) => { setGame(g); setNotice(""); }} />
        </div>
      )}
    </AppScreen>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History, MapPin, Users } from "lucide-react";
import { fillPercent, formatGameWhen, money } from "@/lib/games";
import { getUpcomingGames } from "@/services/gameService";
import { Button, Card, CardTitle, Display, FormMessage, IconTile, ListRow, Progress, Skeleton } from "@/ui";
import RegistrationPanel, { type RegistrationChange } from "@/pages/Games/components/RegistrationPanel";
import { MyStatusBadge, SpotsBadge } from "@/pages/Games/components/GameBadges";
import type { TeamGame } from "@/types";

/**
 * Home: next game with registration, later games (players), and a link to game history (mockups 4 and 8).
 * Hidden when VITE_FEATURE_GAMES=false.
 */
export default function NextGameSection({
  teamId,
  isCaptain,
  onBalanceChange,
}: {
  teamId: string;
  isCaptain: boolean;
  onBalanceChange: (balance: number) => void;
}) {
  const [games, setGames] = useState<TeamGame[] | null>(null);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(
    () => getUpcomingGames().then((g) => { setGames(g); setError(false); }).catch(() => setError(true)),
    []
  );
  useEffect(() => { load(); }, [load]);

  function handleChange(change: RegistrationChange) {
    setNotice(change.message);
    onBalanceChange(change.balance);
    load();
  }

  const next = games?.[0];
  const later = games?.slice(1, 4) ?? [];

  return (
    <>
      {error ? (
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load games right now.</p></Card>
      ) : !games ? (
        <Skeleton className="h-[260px] rounded-card" />
      ) : !next ? (
        <Card variant="dashed">
          No games scheduled yet. {isCaptain ? "Create one from the Games tab." : "Your captain will post the next one soon."}
        </Card>
      ) : (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Next game</CardTitle>
            {isCaptain ? <SpotsBadge game={next} /> : <MyStatusBadge game={next} />}
          </div>
          <Display as="p" size="sm">{formatGameWhen(next.startsAt)}</Display>
          <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
            <p className="m-0 flex items-center gap-2"><MapPin aria-hidden="true" className="size-[18px] shrink-0" />{next.location}</p>
            <p className="m-0 flex items-center gap-2"><Users aria-hidden="true" className="size-[18px] shrink-0" />{next.registeredCount} of {next.maxPlayers} registered · {money(next.fee)} a game</p>
          </div>
          <Progress value={fillPercent(next)} aria-label="Registered" />
          {notice && <FormMessage tone="success">{notice}</FormMessage>}
          {isCaptain ? (
            <div className="grid grid-cols-2 gap-3">
              <Button asChild variant="outline" className="w-full">
                <Link to={`/${teamId}/games/${next.id}`}>Open game</Link>
              </Button>
              <RegistrationPanel game={next} onChanged={handleChange} compact />
            </div>
          ) : (
            <>
              <RegistrationPanel game={next} onChanged={handleChange} />
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link to={`/${teamId}/games/${next.id}`}>Game details</Link>
              </Button>
            </>
          )}
        </Card>
      )}

      {!isCaptain && later.length > 0 && (
        <section aria-labelledby="later-games" className="flex flex-col gap-2">
          <h2 id="later-games" className="m-0 text-[13px] font-medium text-muted-foreground">Later games</h2>
          <Card className="gap-0 py-0">
            {later.map((g) => (
              <ListRow
                key={g.id}
                variant="plain"
                to={`/${teamId}/games/${g.id}`}
                title={formatGameWhen(g.startsAt)}
                subtitle={g.location}
                trailing={<MyStatusBadge game={g} />}
              />
            ))}
          </Card>
        </section>
      )}

      <ListRow
        to={`/${teamId}/history`}
        leading={<IconTile><History /></IconTile>}
        title="Game history"
        subtitle="Games you've played and what they cost"
      />
    </>
  );
}

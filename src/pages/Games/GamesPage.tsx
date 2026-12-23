import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Plus } from "lucide-react";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import ProfileMenu from "@/components/ProfileMenu";
import { features } from "@/lib/features";
import { getCancelledGames, getPlayedGames, getUpcomingGames } from "@/services/gameService";
import { needsConfirming } from "@/lib/games";
import { AppScreen, Button, Card, CardGrid, ComingSoon, ScreenHeader, Skeleton } from "@/ui";
import GameCard from "./components/GameCard";
import type { TeamGame } from "@/types";

function GamesList({ teamId }: { teamId: string }) {
  const [upcoming, setUpcoming] = useState<TeamGame[]>([]);
  const [cancelled, setCancelled] = useState<TeamGame[]>([]);
  const [played, setPlayed] = useState<TeamGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let off = false;
    Promise.all([
      getUpcomingGames(),
      getCancelledGames().catch(() => [] as TeamGame[]),
      getPlayedGames().catch(() => [] as TeamGame[]),
    ])
      .then(([up, cx, pl]) => { if (!off) { setUpcoming(up); setCancelled(cx); setPlayed(pl); } })
      .catch(() => { if (!off) setError(true); })
      .finally(() => { if (!off) setLoading(false); });
    return () => { off = true; };
  }, []);

  const toConfirm = played.filter(needsConfirming);
  const recentPlayed = played.filter((g) => !needsConfirming(g)).slice(0, 5);

  return (
    <>
      {!loading && toConfirm.length > 0 && (
        <section aria-labelledby="to-confirm" className="flex flex-col gap-3.5">
          <h2 id="to-confirm" className="m-0 text-[13px] font-medium text-muted-foreground">
            Confirm who played · {toConfirm.length}
          </h2>
          <p className="m-0 -mt-2 text-sm text-muted-foreground">Players' fees stay pending until you confirm who took part.</p>
          <CardGrid className="xl:grid-cols-3">
            {toConfirm.map((g) => <GameCard key={g.id} game={g} to={`/${teamId}/games/${g.id}/confirm`} />)}
          </CardGrid>
        </section>
      )}
      <Button asChild className="w-full md:w-auto md:self-start">
        <Link to={`/${teamId}/games/new`}>
          <Plus aria-hidden="true" />
          Create game
        </Link>
      </Button>
      <h2 className="m-0 mt-2 text-[13px] font-medium text-muted-foreground">Upcoming</h2>
      {loading ? (
        <CardGrid className="xl:grid-cols-3">
          <Skeleton className="h-[112px] rounded-card" />
          <Skeleton className="h-[112px] rounded-card" />
        </CardGrid>
      ) : error ? (
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load games. Please try again.</p></Card>
      ) : upcoming.length === 0 ? (
        <Card variant="dashed">No games yet. Create one and players can register.</Card>
      ) : (
        <CardGrid className="xl:grid-cols-3">
          {upcoming.map((g) => <GameCard key={g.id} game={g} to={`/${teamId}/games/${g.id}`} />)}
        </CardGrid>
      )}
      {!loading && cancelled.length > 0 && (
        <>
          <h2 className="m-0 mt-2 text-[13px] font-medium text-muted-foreground">Cancelled</h2>
          <CardGrid className="xl:grid-cols-3">
            {cancelled.map((g) => <GameCard key={g.id} game={g} to={`/${teamId}/games/${g.id}`} />)}
          </CardGrid>
        </>
      )}
      {!loading && recentPlayed.length > 0 && (
        <>
          <h2 className="m-0 mt-2 text-[13px] font-medium text-muted-foreground">Played</h2>
          <CardGrid className="xl:grid-cols-3">
            {recentPlayed.map((g) => <GameCard key={g.id} game={g} to={`/${teamId}/games/${g.id}`} />)}
          </CardGrid>
        </>
      )}
    </>
  );
}

/** Games tab (mockup 9). "Coming soon" when VITE_FEATURE_GAMES=false. */
export default function GamesPage() {
  const { teamId = "" } = useParams<{ teamId: string }>();
  return (
    <AppScreen bottomNav={<CaptainBottomNav />}>
      <ScreenHeader title="Games" action={<ProfileMenu />} />
      {features.games ? (
        <GamesList teamId={teamId} />
      ) : (
        <ComingSoon icon={<CalendarDays />} title="Games are coming soon">
          You'll create games here and see who's registered.
        </ComingSoon>
      )}
    </AppScreen>
  );
}

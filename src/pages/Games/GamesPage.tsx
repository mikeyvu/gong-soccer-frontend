import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Plus } from "lucide-react";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import { features } from "@/lib/features";
import { getCancelledGames, getUpcomingGames } from "@/services/gameService";
import { AppScreen, Button, Card, ComingSoon, ScreenHeader, Skeleton } from "@/ui";
import GameCard from "./components/GameCard";
import type { TeamGame } from "@/types";

function GamesList({ teamId }: { teamId: string }) {
  const [upcoming, setUpcoming] = useState<TeamGame[]>([]);
  const [cancelled, setCancelled] = useState<TeamGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let off = false;
    Promise.all([getUpcomingGames(), getCancelledGames().catch(() => [] as TeamGame[])])
      .then(([up, cx]) => { if (!off) { setUpcoming(up); setCancelled(cx); } })
      .catch(() => { if (!off) setError(true); })
      .finally(() => { if (!off) setLoading(false); });
    return () => { off = true; };
  }, []);

  return (
    <>
      <Button asChild className="w-full">
        <Link to={`/${teamId}/games/new`}>
          <Plus aria-hidden="true" />
          Create game
        </Link>
      </Button>
      <h2 className="m-0 mt-2 text-[13px] font-medium text-muted-foreground">Upcoming</h2>
      {loading ? (
        <>
          <Skeleton className="h-[112px] rounded-card" />
          <Skeleton className="h-[112px] rounded-card" />
        </>
      ) : error ? (
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load games. Please try again.</p></Card>
      ) : upcoming.length === 0 ? (
        <Card variant="dashed">No games yet. Create one and players can register.</Card>
      ) : (
        upcoming.map((g) => <GameCard key={g.id} game={g} to={`/${teamId}/games/${g.id}`} />)
      )}
      {!loading && cancelled.length > 0 && (
        <>
          <h2 className="m-0 mt-2 text-[13px] font-medium text-muted-foreground">Cancelled</h2>
          {cancelled.map((g) => <GameCard key={g.id} game={g} to={`/${teamId}/games/${g.id}`} />)}
        </>
      )}
    </>
  );
}

/** Games tab (mockup 9). "Coming soon" until VITE_FEATURE_GAMES is on. */
export default function GamesPage() {
  const { teamId = "" } = useParams<{ teamId: string }>();
  return (
    <AppScreen bottomNav={<CaptainBottomNav />}>
      <ScreenHeader title="Games" />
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

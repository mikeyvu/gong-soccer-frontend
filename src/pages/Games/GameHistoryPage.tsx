import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { roleHomePath } from "@/lib/routes";
import { money, needsConfirming, turnoutText } from "@/lib/games";
import { getMyGameHistory, getNotJoinedGames, getPlayedGames } from "@/services/gameService";
import { AppScreen, Badge, ScreenHeader } from "@/ui";
import { AttendanceBadge } from "./components/GameBadges";
import HistoryCard from "./components/HistoryCard";
import HistorySection from "./components/HistorySection";
import type { Attendance, GameHistoryItem, TeamGame } from "@/types";

// A backend without the outcome filter sends every outcome, so keep only the ones asked for.
const loadOutcome = async (outcome: Attendance, page: number) => {
  const h = await getMyGameHistory(outcome, page);
  return { ...h, content: h.content.filter((i) => i.outcome === outcome) };
};
const loadPlayed = (page: number) => loadOutcome("PLAYED", page);
const loadNoShow = (page: number) => loadOutcome("NO_SHOW", page);
const loadNotJoined = (page: number) => getNotJoinedGames(page);

/** A game the caller had a spot in. Until the captain confirms, it shows who registered, not who played. */
function MyGameCard({ item, registeredCount }: { item: GameHistoryItem; registeredCount?: number }) {
  const pending = item.feeStatus === "PENDING";
  // A free game never has a pending fee; only its missing played count says it isn't confirmed.
  const unconfirmed = pending || item.playedCount === null;
  const count = unconfirmed ? registeredCount : item.playedCount;

  let paid = `You paid ${money(item.charged)}`;
  if (item.fee === 0) paid = "Free game";
  else if (pending) paid = `${money(item.charged)} held`;

  return (
    <HistoryCard
      gameId={item.gameId}
      startsAt={item.startsAt}
      location={item.location}
      turnout={count == null ? undefined : `${count} ${unconfirmed ? "registered" : "played"}`}
      badge={
        pending ? <Badge variant="warning">Fee pending</Badge>
        : unconfirmed ? <Badge variant="warning">Not confirmed yet</Badge>
        : <AttendanceBadge attendance={item.outcome as Attendance} />
      }
      paid={paid}
      mine={{ outcome: item.outcome as Attendance, feeStatus: item.feeStatus }}
    />
  );
}

/** A team game the captain wasn't in: no fee of their own to show. */
function NotJoinedCard({ game }: { game: TeamGame }) {
  return (
    <HistoryCard
      gameId={game.id}
      startsAt={game.startsAt}
      location={game.location}
      turnout={turnoutText(game)}
      badge={needsConfirming(game) ? <Badge variant="warning">Players to confirm</Badge> : <Badge variant="neutral">Didn't join</Badge>}
    />
  );
}

/** Game history, shared by players (from Home) and captains (from the Games tab). */
export default function GameHistoryPage() {
  const { teamId = "" } = useParams<{ teamId: string }>();
  const { role, isCaptain } = useRole();

  // History items don't say how many registered; the played games list does (the newest 50, which is
  // where unconfirmed games are). Without it those cards just leave the count out.
  const [registered, setRegistered] = useState<Map<number, number>>(new Map());
  useEffect(() => {
    let off = false;
    getPlayedGames()
      .then((games) => { if (!off) setRegistered(new Map(games.map((g) => [g.id, g.registeredCount]))); })
      .catch(() => { /* the cards leave the count out */ });
    return () => { off = true; };
  }, []);

  const historyCard = (i: GameHistoryItem) => <MyGameCard item={i} registeredCount={registered.get(i.gameId)} />;

  return (
    <AppScreen>
      <ScreenHeader
        title="Game history"
        backTo={isCaptain ? `/${teamId}/games` : roleHomePath(teamId, role)}
        backLabel={isCaptain ? "Back to games" : "Back to home"}
      />
      <HistorySection
        title="Played"
        defaultOpen
        load={loadPlayed}
        keyOf={(i) => i.gameId}
        renderItem={historyCard}
        emptyText="No games yet. Games you sign up for show up here once they're played."
      />
      <HistorySection
        title="No show"
        load={loadNoShow}
        keyOf={(i) => i.gameId}
        renderItem={historyCard}
        emptyText="None. Games you signed up for but didn't show up to are listed here."
      />
      {isCaptain && (
        <HistorySection
          title="Didn't join"
          load={loadNotJoined}
          keyOf={(g) => g.id}
          renderItem={(g) => <NotJoinedCard game={g} />}
        />
      )}
    </AppScreen>
  );
}

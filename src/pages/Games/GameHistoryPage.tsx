import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import ListControls from "@/components/ListControls";
import ProfileMenu from "@/components/ProfileMenu";
import { useRole } from "@/hooks/useRole";
import { roleHomePath } from "@/lib/routes";
import { getGameHistory } from "@/services/gameService";
import { AppScreen, Button, Card, Pagination, ScreenHeader, Skeleton, type SegmentedOption } from "@/ui";
import HistoryCard from "./components/HistoryCard";
import type { GameHistoryItem, GameHistoryOutcome, GameHistoryQuery, PageResponse } from "@/types";

const FIRST: GameHistoryQuery = { sort: "NEWEST", page: 0, size: 5 };

const PLAYER_OPTIONS: SegmentedOption<GameHistoryOutcome>[] = [
  { value: "PLAYED", label: "Played" },
  { value: "NO_SHOW", label: "No show" },
];
const CAPTAIN_OPTIONS: SegmentedOption<GameHistoryOutcome>[] = [...PLAYER_OPTIONS, { value: "NOT_JOINED", label: "Didn't join" }];

/** "Newest first · 6 to 10"; the position is left out when everything is on one page. */
function positionText({ query, data }: { query: GameHistoryQuery; data: PageResponse<GameHistoryItem> }): string {
  const order = query.sort === "OLDEST" ? "Oldest first" : "Newest first";
  if (data.totalPages < 2 || data.content.length === 0) return order;
  const start = data.page * data.size;
  return `${order} · ${start + 1} to ${start + data.content.length}`;
}

/** Game history, shared by players (from Home) and captains (from the Games tab). */
export default function GameHistoryPage() {
  const { teamId = "" } = useParams<{ teamId: string }>();
  const { role, isCaptain } = useRole();

  // Every change makes a new query object, and each one is loaded once.
  const [query, setQuery] = useState(FIRST);
  // The last answer, with the query it belongs to. It stays on screen while the next one loads.
  const [loaded, setLoaded] = useState<{ query: GameHistoryQuery; data: PageResponse<GameHistoryItem> } | null>(null);
  const [failed, setFailed] = useState<GameHistoryQuery | null>(null);
  // A new key empties the date fields when the filters are cleared from the list.
  const [controlsKey, setControlsKey] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let off = false; // a newer query took over, or the screen closed
    getGameHistory(query)
      .then((data) => {
        if (off) return;
        // Past the end, because the list got shorter meanwhile: go to the last page there is.
        if (data.content.length === 0 && query.page > 0 && data.totalPages > 0) {
          setQuery({ ...query, page: data.totalPages - 1 });
        } else {
          setLoaded({ query, data });
        }
      })
      .catch(() => {
        if (off) return;
        setLoaded(null);
        setFailed(query);
      });
    return () => { off = true; };
  }, [query]);

  // Each new page starts at its first card.
  useLayoutEffect(() => { list.current?.scrollTo(0, 0); }, [loaded]);

  const change = (filters: Partial<Omit<GameHistoryQuery, "page" | "size">>) => setQuery((q) => ({ ...q, ...filters, page: 0 }));

  // These two buttons disappear when clicked, so the focus moves to the list.
  function retry() {
    setQuery({ ...query });
    list.current?.focus();
  }
  function clearFilters() {
    change({ outcome: undefined, from: undefined, to: undefined });
    setControlsKey((k) => k + 1);
    list.current?.focus();
  }

  const error = failed === query;
  const busy = !error && loaded?.query !== query;
  const total = loaded?.data.totalElements ?? 0;
  const filtered = !!(loaded?.query.outcome || loaded?.query.from || loaded?.query.to);

  let content: React.ReactNode;
  if (error) {
    content = (
      <Card className="items-start">
        <p role="alert" className="m-0 text-destructive">Couldn't load your games. Please try again.</p>
        <Button variant="outline" size="sm" onClick={retry}>Try again</Button>
      </Card>
    );
  } else if (!loaded) {
    content = (
      <div role="status" aria-label="Loading games" className="flex flex-col gap-2.5">
        {Array.from({ length: FIRST.size }, (_, i) => <Skeleton key={i} className="h-[104px] rounded-card bg-card" />)}
      </div>
    );
  } else if (loaded.data.content.length > 0) {
    content = (
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {loaded.data.content.map((item) => <li key={item.gameId}><HistoryCard item={item} /></li>)}
      </ul>
    );
  } else if (filtered) {
    content = (
      <Card variant="dashed" className="items-start">
        <p className="m-0">No games match.</p>
        <Button variant="outline" size="sm" onClick={clearFilters}>Clear filters</Button>
      </Card>
    );
  } else {
    content = (
      <Card variant="dashed">
        {isCaptain
          ? "No games yet. Your team's games show up here once they've started."
          : "No games yet. Games you sign up for show up here once they've started."}
      </Card>
    );
  }

  return (
    <AppScreen fill>
      <ScreenHeader
        title="Game history"
        backTo={isCaptain ? `/${teamId}/games` : roleHomePath(teamId, role)}
        backLabel={isCaptain ? "Back to games" : "Back to home"}
        action={<ProfileMenu />}
      />
      <ListControls
        key={controlsKey}
        options={isCaptain ? CAPTAIN_OPTIONS : PLAYER_OPTIONS}
        filter={query.outcome}
        onFilter={(outcome) => change({ outcome })}
        range={query}
        onRange={change}
      >
        <p aria-live="polite" className="m-0 text-sm leading-snug text-muted-foreground">
          {loaded && (
            <>
              <span className="block text-[15px] font-semibold text-foreground">{total} {total === 1 ? "game" : "games"}</span>
              {positionText(loaded)}
            </>
          )}
        </p>
      </ListControls>
      {/* The cards scroll in here, not the screen, so the page buttons stay in view. tabIndex lets the keyboard scroll it. */}
      <div
        ref={list}
        role="region"
        aria-label="Games"
        aria-busy={busy}
        tabIndex={0}
        className="min-h-40 flex-[1_1_0px] overflow-y-auto rounded-hero border border-border bg-muted p-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
      </div>
      <Pagination page={query.page} totalPages={loaded?.data.totalPages ?? 0} onChange={(page) => setQuery((q) => ({ ...q, page }))} label="Pages of games" />
    </AppScreen>
  );
}

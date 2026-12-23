import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { roleHomePath } from "@/lib/routes";
import { dateTile, money } from "@/lib/games";
import { getMyGameHistory } from "@/services/gameService";
import { AppScreen, Badge, Button, Card, RowGrid, ScreenHeader, Skeleton, StatTile } from "@/ui";
import type { GameHistoryItem } from "@/types";

const OUTCOME: Record<GameHistoryItem["outcome"], { label: string; variant: "success" | "neutral" | "destructive" }> = {
  PLAYED: { label: "Played", variant: "success" },
  NO_SHOW: { label: "Didn't show up · half back", variant: "destructive" },
  WITHDREW: { label: "Withdrew", variant: "neutral" },
  CANCELLED: { label: "Cancelled · refunded", variant: "neutral" },
};

function DateTile({ iso }: { iso: string }) {
  const { day, month } = dateTile(iso);
  return (
    <span aria-hidden="true" className="flex h-[50px] w-[46px] shrink-0 flex-col items-center justify-center rounded-tile bg-background">
      <span className="font-display text-[22px] font-bold leading-none">{day}</span>
      <span className="text-[11px] font-semibold uppercase text-muted-foreground">{month}</span>
    </span>
  );
}

/** Your game history (mockup 7), shared by players and captains. Back goes to the role's home. */
export default function GameHistoryPage() {
  const { teamId = "" } = useParams<{ teamId: string }>();
  const { role } = useRole();
  const [items, setItems] = useState<GameHistoryItem[] | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState(false);
  const [moreLoading, setMoreLoading] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const [totals, setTotals] = useState<{ played: number; charged: number } | null>(null);

  useEffect(() => {
    let off = false;
    getMyGameHistory(0)
      .then((h) => {
        if (off) return;
        setItems(h.content);
        setTotalPages(h.totalPages);
        if (typeof h.playedCount === "number" && typeof h.totalCharged === "number") {
          setTotals({ played: h.playedCount, charged: h.totalCharged });
        }
      })
      .catch(() => { if (!off) setError(true); });
    return () => { off = true; };
  }, []);

  async function loadMore() {
    setMoreLoading(true);
    setMoreError(false);
    try {
      const h = await getMyGameHistory(page + 1);
      setItems((prev) => [...(prev ?? []), ...h.content]);
      setPage(h.page);
      setTotalPages(h.totalPages);
    } catch {
      setMoreError(true);
    } finally {
      setMoreLoading(false);
    }
  }

  // All-time totals from the API; if they're missing, total the pages loaded so far.
  // No-shows don't count as played, but the half they kept counts as spent.
  const playedCount = totals?.played ?? (items?.filter((i) => i.outcome === "PLAYED").length ?? 0);
  const spent = totals?.charged ?? (items ?? []).reduce((s, i) => s + i.charged, 0);

  return (
    <AppScreen>
      <ScreenHeader title="Your history" backTo={roleHomePath(teamId, role)} backLabel="Back to home" />
      {error ? (
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load your history. Please try again.</p></Card>
      ) : !items ? (
        <Skeleton className="h-[300px] rounded-card" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <StatTile onPitch value={playedCount} label="Games played" />
            <StatTile value={money(spent).replace(/\.00$/, "")} label="Spent on games" />
          </div>
          <h2 className="m-0 mt-2 text-[13px] font-medium text-muted-foreground">All games</h2>
          {items.length === 0 ? (
            <Card variant="dashed">No games yet. Games you sign up for show up here once they're played.</Card>
          ) : (
            <Card className="gap-0 py-1">
              <RowGrid as="ul">
                {items.map((i) => (
                  <li key={i.gameId} className="flex items-center gap-3.5 border-b border-muted py-3 last:border-b-0">
                    <DateTile iso={i.startsAt} />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 truncate font-semibold">{i.location.split(",")[0]}</p>
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        <Badge variant={OUTCOME[i.outcome].variant} className="h-auto min-h-[26px] max-w-full whitespace-normal">{OUTCOME[i.outcome].label}</Badge>
                        {i.feeStatus === "PENDING" && <Badge variant="warning">Fee pending</Badge>}
                      </span>
                    </div>
                    <span className="shrink-0 text-right">
                      <span className="block font-semibold tabular-nums">{i.charged ? `−${money(i.charged)}` : "$0.00"}</span>
                      {i.feeStatus === "PENDING" && <span className="block text-[12px] text-muted-foreground">until confirmed</span>}
                    </span>
                  </li>
                ))}
              </RowGrid>
            </Card>
          )}
          {page + 1 < totalPages && (
            <Button variant="outline" className="w-full md:w-auto md:self-center" disabled={moreLoading} onClick={loadMore}>
              {moreLoading ? "Loading…" : "Show older games"}
            </Button>
          )}
          {moreError && <p role="alert" className="m-0 text-sm text-destructive">Couldn't load more. Please try again.</p>}
        </>
      )}
    </AppScreen>
  );
}

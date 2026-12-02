import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { roleHomePath } from "@/lib/routes";
import { money } from "@/lib/games";
import { getMyGameHistory } from "@/services/gameService";
import { AppScreen, Badge, Card, ScreenHeader, Skeleton, StatTile } from "@/ui";
import type { GameHistoryItem } from "@/types";

const OUTCOME: Record<GameHistoryItem["outcome"], { label: string; variant: "success" | "neutral" | "destructive" }> = {
  PLAYED: { label: "Played", variant: "success" },
  WITHDREW: { label: "Withdrew", variant: "neutral" },
  CANCELLED: { label: "Cancelled · refunded", variant: "neutral" },
};

function DateTile({ iso }: { iso: string }) {
  const d = new Date(iso);
  return (
    <span aria-hidden="true" className="flex h-[50px] w-[46px] shrink-0 flex-col items-center justify-center rounded-tile bg-background">
      <span className="font-display text-[22px] font-bold leading-none">{String(d.getDate()).padStart(2, "0")}</span>
      <span className="text-[11px] font-semibold uppercase text-muted-foreground">{d.toLocaleString("en-GB", { month: "short" })}</span>
    </span>
  );
}

/** Your game history (mockup 7), shared by players and captains. Back goes to the role's home. */
export default function GameHistoryPage() {
  const { teamId = "" } = useParams<{ teamId: string }>();
  const { role } = useRole();
  const [items, setItems] = useState<GameHistoryItem[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let off = false;
    getMyGameHistory().then((h) => { if (!off) setItems(h); }).catch(() => { if (!off) setError(true); });
    return () => { off = true; };
  }, []);

  const played = items?.filter((i) => i.outcome === "PLAYED") ?? [];
  const spent = played.reduce((s, i) => s + i.charged, 0);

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
            <StatTile onPitch value={played.length} label="Games played" />
            <StatTile value={money(spent).replace(/\.00$/, "")} label="Spent on games" />
          </div>
          <h2 className="m-0 mt-2 text-[13px] font-medium text-muted-foreground">This season</h2>
          {items.length === 0 ? (
            <Card variant="dashed">No games yet. Games you sign up for show up here once they're played.</Card>
          ) : (
            <Card className="gap-0 py-1">
              <ul className="m-0 list-none p-0">
                {items.map((i) => (
                  <li key={i.gameId} className="flex items-center gap-3.5 border-b border-muted py-3 last:border-b-0">
                    <DateTile iso={i.startsAt} />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 truncate font-semibold">{i.location.split(",")[0]}</p>
                      <Badge variant={OUTCOME[i.outcome].variant} className="mt-1">{OUTCOME[i.outcome].label}</Badge>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums">{i.charged ? `−${money(i.charged)}` : "$0.00"}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </AppScreen>
  );
}

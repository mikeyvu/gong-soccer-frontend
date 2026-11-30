import type { GameHistoryEntry } from "@/types";
import { formatShortDate } from "@/lib/formatters";
import { Badge, Card, CardTitle, ListRow } from "@/ui";

function ResultBadge({ result }: { result: string }) {
  const variant = result === "Won" ? "success" : result === "Lost" ? "destructive" : "warning";
  return <Badge variant={variant}>{result}</Badge>;
}

// Date tile for list rows: day number over short month.
function DateTile({ iso }: { iso: string }) {
  const d = new Date(iso);
  return (
    <span aria-hidden="true" className="flex h-14 w-[52px] shrink-0 flex-col items-center justify-center rounded-tile bg-background">
      <span className="font-display text-[22px] font-bold leading-none">{d.getDate()}</span>
      <span className="text-[11px] font-semibold uppercase text-muted-foreground">
        {d.toLocaleString("en-GB", { month: "short" })}
      </span>
    </span>
  );
}

export default function GameHistoryCard({ games }: { games: GameHistoryEntry[] }) {
  return (
    <Card className="gap-1 pb-1.5">
      <CardTitle>Game history</CardTitle>
      {games.length === 0 ? (
        <p className="m-0 py-4 text-sm text-muted-foreground">No games yet. Games you play show up here.</p>
      ) : (
        <div>
          {games.map((g) => (
            <ListRow
              key={g.id}
              variant="plain"
              leading={<DateTile iso={g.date} />}
              title={g.title}
              subtitle={`${g.venue} · ${formatShortDate(g.date)}`}
              trailing={<ResultBadge result={g.result} />}
            />
          ))}
        </div>
      )}
    </Card>
  );
}

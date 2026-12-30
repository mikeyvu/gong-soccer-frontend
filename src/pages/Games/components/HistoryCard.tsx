import { Badge, Card, DetailsDialog, DetailsDialogTrigger, Display } from "@/ui";
import { formatGameWhen, money } from "@/lib/games";
import { AttendanceBadge } from "./GameBadges";
import HistoryGameDialog from "./HistoryGameDialog";
import type { GameHistoryItem } from "@/types";

function ResultBadge({ item }: { item: GameHistoryItem }) {
  if (item.outcome === "NOT_JOINED") {
    return item.confirmedAt ? <Badge variant="neutral">Didn't join</Badge> : <Badge variant="warning">Players to confirm</Badge>;
  }
  if (item.feeStatus === "PENDING") return <Badge variant="warning">Fee pending</Badge>;
  // A free game never has a pending fee, so it needs its own words until the captain confirms.
  if (!item.confirmedAt) return <Badge variant="warning">Not confirmed yet</Badge>;
  return <AttendanceBadge attendance={item.outcome} />;
}

/** What the caller paid, or null for a game they weren't in. */
function paidText(item: GameHistoryItem): string | null {
  if (item.outcome === "NOT_JOINED") return null;
  if (item.fee === 0) return "Free game";
  return item.feeStatus === "PENDING" ? `${money(item.charged)} held` : `You paid ${money(item.charged)}`;
}

/** One past game in Game history. Opens the details pop-up over the list. */
export default function HistoryCard({ item }: { item: GameHistoryItem }) {
  const paid = paidText(item);
  // Until the captain confirms, it says who registered, not who played.
  const turnout = item.playedCount == null ? `${item.registeredCount} registered` : `${item.playedCount} played`;
  const mine = item.outcome === "NOT_JOINED" ? undefined : { outcome: item.outcome, feeStatus: item.feeStatus };

  return (
    <DetailsDialog>
      <DetailsDialogTrigger asChild>
        <Card interactive asChild className="w-full gap-0 p-3.5 text-left">
          <button type="button">
            <span className="flex items-center justify-between gap-2.5">
              <Display as="span" size="xs" className="min-w-0 !text-[22px]">{formatGameWhen(item.startsAt)}</Display>
              <ResultBadge item={item} />
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{item.location} · {turnout}</span>
            {paid && <span className="mt-1.5 block text-sm font-semibold tabular-nums">{paid}</span>}
          </button>
        </Card>
      </DetailsDialogTrigger>
      <HistoryGameDialog gameId={item.gameId} startsAt={item.startsAt} location={item.location} mine={mine} />
    </DetailsDialog>
  );
}

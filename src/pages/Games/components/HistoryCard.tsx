import { Card, DetailsDialog, DetailsDialogTrigger, Display } from "@/ui";
import { formatGameWhen } from "@/lib/games";
import HistoryGameDialog, { type MyResult } from "./HistoryGameDialog";

/** One past game in Game history, in the style of GameCard. Opens the details pop-up over the list. */
export default function HistoryCard({
  gameId,
  startsAt,
  location,
  turnout,
  badge,
  paid,
  mine,
}: {
  gameId: number;
  startsAt: string;
  location: string;
  /** "14 played" or "14 registered". Left out when unknown. */
  turnout?: string;
  badge: React.ReactNode;
  /** What the caller paid. Left out for games they weren't in. */
  paid?: string;
  /** The caller's own result, or undefined for a game they weren't in. */
  mine?: MyResult;
}) {
  return (
    <DetailsDialog>
      <DetailsDialogTrigger asChild>
        <Card interactive asChild className="w-full gap-0 text-left">
          <button type="button">
            <span className="flex items-center justify-between gap-3">
              <Display as="span" size="xs">{formatGameWhen(startsAt)}</Display>
              {badge}
            </span>
            <span className="mt-1.5 block text-sm text-muted-foreground">
              {location}{turnout && ` · ${turnout}`}
            </span>
            {paid && <span className="mt-2 block text-sm font-semibold tabular-nums">{paid}</span>}
          </button>
        </Card>
      </DetailsDialogTrigger>
      <HistoryGameDialog gameId={gameId} startsAt={startsAt} location={location} mine={mine} />
    </DetailsDialog>
  );
}

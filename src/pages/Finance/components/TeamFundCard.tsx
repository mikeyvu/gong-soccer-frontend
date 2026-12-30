import { money } from "@/lib/games";
import { Card, CardTitle, Display, Skeleton } from "@/ui";

/** Finance pitch card (mockup 13): what the team fund holds now. */
export default function TeamFundCard({
  amount,
  loading,
  error,
}: {
  amount: number | null;
  loading?: boolean;
  error?: boolean;
}) {
  return (
    <Card variant="pitch" aria-busy={loading || undefined}>
      <CardTitle className="font-normal text-pitch-muted">Team fund</CardTitle>
      {loading ? (
        <Skeleton className="h-14 w-48 bg-pitch-line" />
      ) : error ? (
        <div>
          <Display as="p" size="xl">—</Display>
          <p className="m-0 mt-1 text-[13px] text-pitch-muted">Unavailable right now</p>
        </div>
      ) : (
        <Display as="p" size="xl">
          {money(amount ?? 0)}
        </Display>
      )}
    </Card>
  );
}

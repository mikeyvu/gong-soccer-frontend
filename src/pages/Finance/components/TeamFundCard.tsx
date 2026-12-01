import { formatCurrency } from "@/lib/formatters";
import { Card, CardTitle, Display, Skeleton } from "@/ui";

const usd = (n: number) => formatCurrency(n, "USD");

/** Finance pitch card (mockup 13): team fund, plus money in and out this month when the API sends them. */
export default function TeamFundCard({
  amount,
  monthIn,
  monthOut,
  loading,
  error,
}: {
  amount: number | null;
  monthIn?: number;
  monthOut?: number;
  loading?: boolean;
  error?: boolean;
}) {
  const showMonth = !loading && !error && typeof monthIn === "number" && typeof monthOut === "number";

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
          {usd(amount ?? 0)}
        </Display>
      )}
      {showMonth && (
        <dl className="m-0 grid grid-cols-2 gap-2.5 border-t border-pitch-line pt-4 text-[13px]">
          <div>
            <dt className="text-pitch-muted">In this month</dt>
            <dd className="m-0 mt-0.5 text-base font-semibold tabular-nums">+{usd(monthIn)}</dd>
          </div>
          <div>
            <dt className="text-pitch-muted">Out this month</dt>
            <dd className="m-0 mt-0.5 text-base font-semibold tabular-nums">−{usd(monthOut)}</dd>
          </div>
        </dl>
      )}
    </Card>
  );
}

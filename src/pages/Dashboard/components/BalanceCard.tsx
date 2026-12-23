import { Plus } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import { Button, Card, CardTitle, Display, Skeleton } from "@/ui";

export default function BalanceCard({
  amount,
  loading,
  onTopUp,
}: {
  amount: number | null;
  loading?: boolean;
  onTopUp?: () => void;
}) {
  return (
    <Card variant="pitch" aria-busy={loading || undefined}>
      <CardTitle className="font-normal text-pitch-muted">Your balance</CardTitle>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {loading ? (
          <Skeleton className="h-[52px] w-40 bg-pitch-line" />
        ) : amount === null ? (
          <div>
            <Display as="p" size="lg">—</Display>
            <p className="m-0 mt-1 text-[13px] text-pitch-muted">Unavailable right now</p>
          </div>
        ) : (
          <Display as="p" size="lg">
            {formatCurrency(amount, "USD")}
          </Display>
        )}
        {onTopUp && (
          <Button size="sm" onClick={onTopUp}>
            <Plus aria-hidden="true" strokeWidth={2.4} />
            Top up
          </Button>
        )}
      </div>
    </Card>
  );
}

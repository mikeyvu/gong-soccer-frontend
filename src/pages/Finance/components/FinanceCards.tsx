import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { money } from "@/lib/games";
import { cn } from "@/lib/utils";
import { Card, Skeleton } from "@/ui";
import type { FinanceSummary } from "@/types";

function FinanceCard({ to, label, amount, warn, children }: {
  to: string;
  label: string;
  /** Null when the totals couldn't be loaded: the link still works. */
  amount: number | null;
  warn?: boolean;
  children: ReactNode;
}) {
  return (
    <Card asChild interactive className={cn("gap-1 p-3.5", warn && "border-destructive bg-destructive-soft")}>
      <Link to={to}>
        <span className="flex items-center justify-between gap-1 text-[13px] font-medium text-muted-foreground">
          {label}
          <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
        </span>
        <span className={cn("text-lg font-semibold tabular-nums [overflow-wrap:anywhere]", warn && "text-destructive")}>
          {amount === null ? "—" : amount < 0 ? `−${money(-amount)}` : money(amount)}
        </span>
        <span className={cn("text-[13px] text-muted-foreground", warn && "font-medium text-destructive")}>{children}</span>
      </Link>
    </Card>
  );
}

/** The four totals under the team fund. Each one opens the list behind it. */
export default function FinanceCards({ teamId, summary, loading }: {
  teamId: string | undefined;
  summary: FinanceSummary | null;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3" aria-busy="true">
        {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-[104px] rounded-card" />)}
      </div>
    );
  }
  const short = summary !== null && summary.teamCredit < 0;

  return (
    <div className="grid grid-cols-2 gap-3">
      <FinanceCard to={`/${teamId}/finance/transactions?type=MONEY_IN`} label="Total top-ups" amount={summary?.totalTopUps ?? null}>
        {summary ? `${money(summary.topUpsThisMonth)} this month` : "Unavailable"}
      </FinanceCard>
      <FinanceCard to={`/${teamId}/finance/transactions?type=MONEY_OUT`} label="Total spent" amount={summary?.totalSpent ?? null}>
        {summary ? `${money(summary.spentThisMonth)} this month` : "Unavailable"}
      </FinanceCard>
      <FinanceCard to={`/${teamId}/team/members?from=finance`} label="Players' credit" amount={summary?.playersCredit ?? null}>
        {summary ? "Belongs to players" : "Unavailable"}
      </FinanceCard>
      <FinanceCard to={`/${teamId}/finance/team-credit`} label="Team's credit" amount={summary?.teamCredit ?? null} warn={short}>
        {!summary ? "Unavailable" : short ? (
          <>
            <TriangleAlert aria-hidden="true" className="mr-1 inline size-4 align-[-3px]" />
            {money(-summary.teamCredit)} of players' credit is used
          </>
        ) : "Free to spend"}
      </FinanceCard>
    </div>
  );
}

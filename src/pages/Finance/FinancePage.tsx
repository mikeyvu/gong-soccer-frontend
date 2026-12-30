import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, ListOrdered, Plus } from "lucide-react";
import { money } from "@/lib/games";
import { KIND_LABEL } from "@/lib/transactions";
import { getFinanceSummary } from "@/services/financeService";
import { getPendingTopUps } from "@/services/topUpService";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import ProfileMenu from "@/components/ProfileMenu";
import { AppScreen, Button, Card, CountBadge, DetailsDialog, DetailsDialogTrigger, IconTile, ListRow, ScreenHeader } from "@/ui";
import ExpenseDialog from "./components/ExpenseDialog";
import FinanceCards from "./components/FinanceCards";
import TeamFundCard from "./components/TeamFundCard";
import type { Expense, FinanceSummary } from "@/types";

/** Finance tab (mockup 13): team fund and its totals, recording an expense, links to top-up requests and transactions. */
export default function FinancePage() {
  const { teamId } = useParams<{ teamId: string }>();

  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  // Goes up after an expense, to load the new totals
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getFinanceSummary()
      .then((data) => { if (!cancelled) setSummary(data); })
      // No totals rather than old ones
      .catch(() => { if (!cancelled) setSummary(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [version]);

  const [recording, setRecording] = useState(false);
  // While an expense is on its way the pop-up stays, so its result is seen.
  const [saving, setSaving] = useState(false);
  const [recorded, setRecorded] = useState<Expense | null>(null);
  const notice = useRef<HTMLDivElement>(null);
  const justRecorded = useRef(false);

  function openForm(open: boolean) {
    if (saving) return;
    justRecorded.current = false;
    setRecording(open);
  }
  function onRecorded(expense: Expense) {
    justRecorded.current = true;
    setSaving(false);
    setRecording(false);
    setRecorded(expense);
    setVersion((v) => v + 1);
  }

  // Only the count is needed here: ask for one item and read the total.
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getPendingTopUps(0, 1)
      .then((data) => { if (!cancelled) setPendingCount(data.totalElements); })
      .catch(() => { if (!cancelled) setPendingCount(null); });
    return () => { cancelled = true; };
  }, []);

  return (
    <AppScreen bottomNav={<CaptainBottomNav />}>
      <ScreenHeader title="Finance" action={<ProfileMenu />} />

      <TeamFundCard amount={summary?.fundBalance ?? null} loading={loading} error={!summary} />
      <FinanceCards teamId={teamId} summary={summary} loading={loading} />

      {recorded && (
        <div ref={notice} tabIndex={-1} role="status" className="rounded-card focus-visible:outline-none">
          <Card className="gap-3">
            <p className="m-0">
              {KIND_LABEL[recorded.type]} recorded: {money(recorded.amount)}. The team fund is now {money(recorded.fundBalance)}.
            </p>
            <Button variant="outline" size="sm" className="self-start" asChild>
              <Link to={`/${teamId}/finance/transactions?type=MONEY_OUT`}>See money out</Link>
            </Button>
          </Card>
        </div>
      )}

      <DetailsDialog open={recording} onOpenChange={openForm}>
        <DetailsDialogTrigger asChild>
          <Button className="w-full">
            <Plus aria-hidden="true" />
            Record expense
          </Button>
        </DetailsDialogTrigger>
        <ExpenseDialog
          fundBalance={summary?.fundBalance ?? null}
          teamCredit={summary?.teamCredit ?? null}
          onSavingChange={setSaving}
          onRecorded={onRecorded}
          onCloseAutoFocus={(event) => {
            if (!justRecorded.current) return; // back to the button
            event.preventDefault();
            notice.current?.focus();
          }}
        />
      </DetailsDialog>

      <ListRow
        to={`/${teamId}/finance/top-ups`}
        leading={
          <IconTile>
            <ArrowUpRight />
          </IconTile>
        }
        title="Top-up requests"
        subtitle="Check the bank, then approve"
        trailing={
          pendingCount ? <CountBadge count={pendingCount} label={`${pendingCount} waiting`} /> : undefined
        }
      />

      <ListRow
        to={`/${teamId}/finance/transactions`}
        leading={
          <IconTile>
            <ListOrdered />
          </IconTile>
        }
        title="Transaction history"
        subtitle="Top-ups, expenses, game fees and refunds"
      />
    </AppScreen>
  );
}

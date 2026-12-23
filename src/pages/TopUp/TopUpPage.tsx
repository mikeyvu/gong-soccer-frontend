import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { ArrowDownLeft } from "lucide-react";
import { createTopUp, getTopUps } from "@/services/topUpService";
import { formatCurrency, formatShortDate } from "@/lib/formatters";
import { roleHomePath } from "@/lib/routes";
import { useRole } from "@/hooks/useRole";
import {
  AppScreen,
  Badge,
  Button,
  Card,
  CardTitle,
  FormMessage,
  IconTile,
  ListRow,
  ScreenHeader,
  Skeleton,
  ToggleGroup,
  ToggleGroupItem,
} from "@/ui";
import type { TopUpRequest, TopUpStatus } from "@/types";

// Digits with an optional decimal point and at most 2 decimal places.
const AMOUNT_PATTERN = /^\d*(\.\d{0,2})?$/;

const PRESETS = ["20", "50", "100"];

const STATUS_BADGE: Record<TopUpStatus, { label: string; variant: "warning" | "success" | "destructive" }> = {
  PENDING: { label: "Awaiting approval", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

export default function TopUpPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const { role } = useRole();

  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [history, setHistory] = useState<TopUpRequest[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getTopUps()
      .then((data) => { if (!cancelled) setHistory(data); })
      .catch(() => { if (!cancelled) setHistory([]); })
      .finally(() => { if (!cancelled) setHistoryLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const parsedAmount = parseFloat(amount);
  const canSubmit = !submitting && parsedAmount > 0;

  function updateAmount(value: string) {
    setAmount(value);
    setError("");
    setSuccess("");
  }

  function handleAmountChange(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    if (AMOUNT_PATTERN.test(value)) updateAmount(value);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const request = await createTopUp(parsedAmount);
      setHistory((prev) => [request, ...prev]);
      setAmount("");
      setSuccess("Top-up requested. Your balance updates once your captain approves it.");
    } catch {
      setError("Failed to submit top-up. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppScreen width="narrow">
      {/* Shared by players and captains: Back goes to this role's home (docs/build-notes.md). */}
      <ScreenHeader title="Top up" backTo={roleHomePath(teamId ?? "", role)} backLabel="Back to home" />

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 pt-4">
        <div className="text-center">
          <label htmlFor="top-up-amount" className="text-sm font-medium text-muted-foreground">
            Enter amount
          </label>
          <div className="mx-auto mt-2.5 flex w-fit items-center border-b-2 border-foreground pb-1">
            <span aria-hidden="true" className="font-display text-[72px] font-bold leading-none text-muted-foreground">
              $
            </span>
            <input
              id="top-up-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={amount}
              onChange={handleAmountChange}
              size={Math.max(amount.length, 1) + 1}
              className="min-w-[2ch] max-w-[6ch] bg-transparent font-display text-[88px] font-bold leading-none text-foreground outline-none placeholder:text-muted-foreground/40 focus-visible:outline-none"
            />
          </div>
        </div>

        <ToggleGroup
          type="single"
          aria-label="Quick amounts"
          value={PRESETS.includes(amount) ? amount : ""}
          onValueChange={(v) => v && updateAmount(v)}
          className="grid grid-cols-3"
        >
          {PRESETS.map((v) => (
            <ToggleGroupItem key={v} value={v}>
              ${v}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {error && <FormMessage>{error}</FormMessage>}
        {success && <FormMessage tone="success">{success}</FormMessage>}

        <Button type="submit" disabled={!canSubmit} className="w-full">
          {submitting ? "Submitting…" : "Request top-up"}
        </Button>
      </form>

      <Card className="mt-4 gap-1 pb-1.5" aria-busy={historyLoading || undefined}>
        <CardTitle>Your top-ups</CardTitle>
        {historyLoading ? (
          <div className="flex flex-col gap-3 py-3">
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
          </div>
        ) : history.length === 0 ? (
          <p className="m-0 py-4 text-sm text-muted-foreground">No top-ups yet. Requests you make show up here.</p>
        ) : (
          <div>
            {history.map((tx) => {
              const badge = STATUS_BADGE[tx.status];
              return (
                <ListRow
                  key={tx.id}
                  variant="plain"
                  leading={
                    <IconTile className="bg-success-soft text-success">
                      <ArrowDownLeft />
                    </IconTile>
                  }
                  title={formatCurrency(tx.amount, "USD")}
                  subtitle={formatShortDate(tx.createdAt)}
                  trailing={<Badge variant={badge.variant}>{badge.label}</Badge>}
                />
              );
            })}
          </div>
        )}
      </Card>
    </AppScreen>
  );
}

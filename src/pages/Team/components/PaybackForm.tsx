import { useEffect, useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { formatCurrency } from "@/lib/formatters";
import { parseCents, teamToday, toCents } from "@/lib/payback";
import { getTeamFundBalance, paybackConflictReason, recordPayback } from "@/services/teamService";
import { Button, DetailsDialogBody, DetailsDialogDescription, DetailsDialogTitle, Field } from "@/ui";
import type { Payback, TeamMember } from "@/types";

const money = (cents: number) => formatCurrency(cents / 100, "USD");

/** Records money the captain has given back to a player. Replaces the details in the same pop-up. */
export default function PaybackForm({
  member,
  name,
  onBack,
  onSavingChange,
  onPaidBack,
}: {
  member: TeamMember;
  name: string;
  onBack: () => void;
  /** The pop-up can't be closed while this is true. */
  onSavingChange: (saving: boolean) => void;
  onPaidBack: (payback: Payback) => void;
}) {
  const balance = toCents(member.balance);
  const [today] = useState(teamToday);
  const [amount, setAmount] = useState((balance / 100).toFixed(2));
  const [paidOn, setPaidOn] = useState(today);
  const [note, setNote] = useState("");
  // Null while loading or unavailable: the backend checks the fund either way
  const [fund, setFund] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    let off = false;
    getTeamFundBalance()
      .then((f) => { if (!off) setFund(toCents(f.fundBalance)); })
      .catch(() => {});
    return () => { off = true; };
  }, []);

  const cents = parseCents(amount);
  const amountError =
    amount.trim() === "" ? "Enter an amount."
    : cents === null ? "Enter an amount like 45 or 45.50."
    : cents === 0 ? "Enter more than $0.00."
    : cents > balance ? `${name} only has ${money(balance)}.`
    : fund !== null && cents > fund ? `The team fund only has ${money(fund)}.`
    : null;
  const dateError = !paidOn ? "Choose a date." : paidOn > today ? "The date can't be in the future." : null;
  const valid = !amountError && !dateError && cents !== null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!valid || busy.current) return;
    busy.current = true;
    setSaving(true);
    onSavingChange(true);
    setError(null);
    try {
      onPaidBack(await recordPayback(member.userId, { amount: cents / 100, paidOn, note: note.trim() || null }));
    } catch (err) {
      const reason = paybackConflictReason(err);
      setError(
        reason === "BALANCE_TOO_LOW" ? `${name}'s balance has changed and no longer covers this. Close this and open it again.`
        : reason === "FUND_TOO_LOW" ? "The team fund doesn't have enough for this payment."
        // Without an answer it may have been saved, and trying again would record it twice
        : isAxiosError(err) && !err.response ? "The connection dropped, so this may or may not be recorded. Close this and check the balance before trying again."
        : "Couldn't record this payment. Please try again."
      );
      busy.current = false;
      setSaving(false);
      onSavingChange(false);
    }
  };

  const change = (before: number | null) =>
    before === null ? "Unavailable" : valid ? `${money(before)} → ${money(before - cents)}` : money(before);

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-col gap-4">
      <DetailsDialogTitle className="shrink-0 break-words">Pay back {name}</DetailsDialogTitle>
      <DetailsDialogBody className="-mx-1 px-1 pb-1">
        <DetailsDialogDescription>
          This only records it. Send the money to {name} yourself.
        </DetailsDialogDescription>
        <Field
          label="Amount"
          prefix="$"
          inputMode="decimal"
          autoComplete="off"
          autoFocus
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={amountError}
          disabled={saving}
        />
        <Field
          label="Date"
          type="date"
          max={today}
          value={paidOn}
          onChange={(e) => setPaidOn(e.target.value)}
          error={dateError}
          disabled={saving}
        />
        <Field
          label="Note (optional)"
          maxLength={100}
          placeholder="Bank transfer"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={saving}
        />
        <dl className="m-0 flex flex-col gap-2 rounded-tile bg-background px-3.5 py-3 text-sm">
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt className="text-muted-foreground">Player's balance</dt>
            <dd className="m-0 font-semibold tabular-nums">{change(balance)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt className="text-muted-foreground">Team fund</dt>
            <dd className="m-0 font-semibold tabular-nums">{change(fund)}</dd>
          </div>
        </dl>
      </DetailsDialogBody>
      {error && <p role="alert" className="m-0 shrink-0 text-sm font-medium text-destructive">{error}</p>}
      <div className="flex shrink-0 gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onBack} disabled={saving}>Back</Button>
        <Button type="submit" className="flex-1" disabled={!valid || saving}>{saving ? "Recording…" : "Record"}</Button>
      </div>
    </form>
  );
}

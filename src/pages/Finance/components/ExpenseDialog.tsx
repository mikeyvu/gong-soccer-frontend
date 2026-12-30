import { useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { formatCurrency } from "@/lib/formatters";
import { parseCents, teamToday, toCents } from "@/lib/payback";
import { KIND_LABEL } from "@/lib/transactions";
import { isFundTooLow, recordExpense } from "@/services/expenseService";
import {
  Button,
  DetailsDialogBody,
  DetailsDialogClose,
  DetailsDialogContent,
  DetailsDialogDescription,
  DetailsDialogTitle,
  Field,
  Segmented,
  type SegmentedOption,
} from "@/ui";
import type { Expense, ExpenseType } from "@/types";

const money = (cents: number) => formatCurrency(cents / 100, "USD");

const TYPES: SegmentedOption<ExpenseType>[] = [
  { value: "PITCH_FEE", label: KIND_LABEL.PITCH_FEE },
  { value: "EQUIPMENT", label: KIND_LABEL.EQUIPMENT },
];

type Props = {
  /** Null while loading or unavailable: the backend checks the fund either way. */
  fundBalance: number | null;
  /** The part of the fund that isn't players' credit. Null like the fund. */
  teamCredit: number | null;
  /** The pop-up can't be closed while this is true. */
  onSavingChange: (saving: boolean) => void;
  onRecorded: (expense: Expense) => void;
};

/** Records money the captain already spent from the team fund, in a pop-up over Finance. */
export default function ExpenseDialog({
  onCloseAutoFocus,
  ...props
}: Props & { onCloseAutoFocus: (event: Event) => void }) {
  return (
    <DetailsDialogContent onCloseAutoFocus={onCloseAutoFocus}>
      <ExpenseForm {...props} />
    </DetailsDialogContent>
  );
}

/** Mounted only while the pop-up is open, so each opening starts empty. */
function ExpenseForm({ fundBalance, teamCredit, onSavingChange, onRecorded }: Props) {
  const fund = fundBalance === null ? null : toCents(fundBalance);
  const [today] = useState(teamToday);
  const [type, setType] = useState<ExpenseType>("PITCH_FEE");
  const [amount, setAmount] = useState("");
  const [spentOn, setSpentOn] = useState(today);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const cents = parseCents(amount);
  // An empty field isn't a mistake yet: Record just stays off.
  const amountError =
    amount.trim() === "" ? null
    : cents === null ? "Enter an amount like 60 or 60.50."
    : cents === 0 ? "Enter more than $0.00."
    : fund !== null && cents > fund ? `The team fund only has ${money(fund)}.`
    : null;
  const dateError = !spentOn ? "Choose a date." : spentOn > today ? "The date can't be in the future." : null;
  const valid = cents !== null && !amountError && !dateError;

  // Allowed, but the captain should know: players' credit has to be there when they ask for it back
  const free = teamCredit === null ? null : Math.max(0, toCents(teamCredit));
  const fromPlayers = valid && free !== null ? Math.max(0, cents - free) : 0;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!valid || busy.current) return;
    busy.current = true;
    setSaving(true);
    onSavingChange(true);
    setError(null);
    try {
      onRecorded(await recordExpense({ type, amount: cents / 100, spentOn, note: note.trim() || null }));
    } catch (err) {
      setError(
        isFundTooLow(err) ? "The team fund doesn't have enough for this expense."
        // Without an answer it may have been saved, and trying again would record it twice
        : isAxiosError(err) && !err.response ? "The connection dropped, so this may or may not be recorded. Check Transaction history before trying again."
        : "Couldn't record this expense. Please try again."
      );
      busy.current = false;
      setSaving(false);
      onSavingChange(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-col gap-4">
      <DetailsDialogTitle className="shrink-0">Record expense</DetailsDialogTitle>
      <DetailsDialogBody className="-mx-1 px-1 pb-1">
        <DetailsDialogDescription>
          For money you already spent from the team fund. Players' balances don't change.
        </DetailsDialogDescription>
        <Segmented label="Type of expense" options={TYPES} value={type} onChange={setType} />
        <Field
          label="Amount"
          prefix="$"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={amountError}
          disabled={saving}
        />
        <Field
          label="Date"
          type="date"
          max={today}
          value={spentOn}
          onChange={(e) => setSpentOn(e.target.value)}
          error={dateError}
          disabled={saving}
        />
        <Field
          label="Note (optional)"
          maxLength={100}
          placeholder={type === "PITCH_FEE" ? "Beaton Park" : "3 match balls"}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={saving}
        />
        <dl className="m-0 rounded-tile bg-background px-3.5 py-3 text-sm">
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt className="text-muted-foreground">Team fund</dt>
            <dd className="m-0 font-semibold tabular-nums">
              {fund === null ? "Unavailable" : valid ? `${money(fund)} → ${money(fund - cents)}` : money(fund)}
            </dd>
          </div>
        </dl>
        <p role="status" className="m-0 text-sm font-medium text-destructive empty:hidden">
          {fromPlayers > 0 && `This uses ${money(fromPlayers)} of players' credit.`}
        </p>
      </DetailsDialogBody>
      {error && <p role="alert" className="m-0 shrink-0 text-sm font-medium text-destructive">{error}</p>}
      <div className="flex shrink-0 gap-3">
        <DetailsDialogClose className="flex-1" disabled={saving}>Cancel</DetailsDialogClose>
        <Button type="submit" className="flex-1" disabled={!valid || saving}>{saving ? "Recording…" : "Record"}</Button>
      </div>
    </form>
  );
}

import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { CalendarDays, CircleHelp, Clock, MapPin, NotebookPen, User, Wallet } from "lucide-react";
import DetailRow from "@/components/DetailRow";
import { attendanceText, formatDate, formatGameWhen, formatGameWhenLong, money } from "@/lib/games";
import { isMoneyOut, KIND_LABEL, REASON_LABEL, returnsTo, transactionNote } from "@/lib/transactions";
import { cn } from "@/lib/utils";
import { deleteExpense } from "@/services/expenseService";
import { deletePayback } from "@/services/teamService";
import {
  Badge,
  Button,
  DetailsDialogBody,
  DetailsDialogClose,
  DetailsDialogContent,
  DetailsDialogDescription,
  DetailsDialogTitle,
  MemberAvatar,
} from "@/ui";
import { TransactionAmount } from "./TransactionCard";
import type { Transaction } from "@/types";

function People({ transaction: { id, kind, people } }: { transaction: Transaction }) {
  const fees = kind === "GAME_FEES";
  const noShows = people.filter((p) => p.noShow).length;
  return (
    <section aria-labelledby={`people-${id}`} className={cn("flex flex-col gap-1", people.length > 2 && "min-h-[150px]")}>
      <h3 id={`people-${id}`} className="m-0 shrink-0 text-[15px] font-semibold">{fees ? "Who paid" : "Who was refunded"}</h3>
      <p className="m-0 shrink-0 text-sm text-muted-foreground">
        {fees ? attendanceText(people.length - noShows, noShows) : `${people.length} ${people.length === 1 ? "player" : "players"}`}
      </p>
      {/* The only part that shrinks and scrolls, as in the game details. tabIndex lets the keyboard scroll it. */}
      <ul
        tabIndex={0}
        aria-labelledby={`people-${id}`}
        className="m-0 flex max-h-[280px] min-h-0 list-none flex-col overflow-y-auto rounded-tile p-0 pr-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {people.map((p) => (
          <li key={p.userId} className="flex min-w-0 shrink-0 items-center gap-3 border-b border-muted py-2.5 last:border-b-0">
            <MemberAvatar name={p.name} size="sm" />
            <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
            {p.noShow && <Badge variant="destructive">No show</Badge>}
            <span className="shrink-0 font-semibold tabular-nums">{money(p.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Deletes a wrong payback or expense, after asking once more in the same place. */
function DeleteEntry({
  transaction,
  deleting,
  onDeleting,
  onDeleted,
}: {
  transaction: Transaction;
  deleting: boolean;
  onDeleting: (deleting: boolean) => void;
  onDeleted: () => void;
}) {
  const what = transaction.expenseId != null ? "expense" : "payment";
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState(false);
  const question = useRef<HTMLParagraphElement>(null);

  // The button that was clicked is gone, so the question takes the focus and is read out.
  useEffect(() => { if (asking) question.current?.focus(); }, [asking]);

  async function remove() {
    if (deleting) return;
    onDeleting(true);
    setError(false);
    try {
      if (transaction.expenseId != null) await deleteExpense(transaction.expenseId);
      else if (transaction.paybackId != null) await deletePayback(transaction.paybackId);
      onDeleted();
    } catch (err) {
      // Already deleted somewhere else: the same result.
      if (isAxiosError(err) && err.response?.status === 404) onDeleted();
      else setError(true);
    } finally {
      onDeleting(false);
    }
  }

  if (!asking) {
    return (
      <Button variant="outline" className="w-full shrink-0 text-destructive" onClick={() => setAsking(true)}>
        Delete this {what}
      </Button>
    );
  }
  return (
    <div className="flex shrink-0 flex-col gap-3 rounded-tile bg-destructive-soft p-3.5">
      <p ref={question} tabIndex={-1} className="m-0 text-sm focus-visible:outline-none">
        <strong className="block">Delete this {what}?</strong>
        {money(transaction.amount)} goes back to {returnsTo(transaction)}.
      </p>
      {error && <p role="alert" className="m-0 text-sm font-medium text-destructive">Couldn't delete it. Please try again.</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" disabled={deleting} onClick={() => { setAsking(false); setError(false); }}>Keep it</Button>
        <Button variant="destructive" size="sm" aria-disabled={deleting} onClick={remove}>{deleting ? "Deleting…" : "Delete"}</Button>
      </div>
    </div>
  );
}

/** Details of one entry, over the Transactions list. */
export default function TransactionDialog({
  transaction: t,
  deleting,
  onDeleting,
  onDeleted,
}: {
  transaction: Transaction;
  deleting: boolean;
  onDeleting: (deleting: boolean) => void;
  onDeleted: () => void;
}) {
  const byHand = isMoneyOut(t);
  return (
    <DetailsDialogContent>
      <DetailsDialogTitle>{KIND_LABEL[t.kind]}</DetailsDialogTitle>
      <DetailsDialogDescription className="sr-only">The amount, when it happened, and what it changed.</DetailsDialogDescription>
      <DetailsDialogBody className="gap-3">
        <div className="shrink-0">
          <DetailRow compact icon={<Wallet />} label="Amount" value={<TransactionAmount transaction={t} />} />
          {t.playerName && <DetailRow compact icon={<User />} label="Player" value={t.playerName} />}
          {t.location && <DetailRow compact icon={<MapPin />} label="Game" value={t.location} />}
          {t.refundReason && <DetailRow compact icon={<CircleHelp />} label="Reason" value={REASON_LABEL[t.refundReason]} />}
          <DetailRow
            compact
            icon={<CalendarDays />}
            label={byHand ? "Date paid" : "Date and time"}
            value={byHand ? formatDate(t.date) : formatGameWhenLong(t.occurredAt)}
          />
          {byHand && <DetailRow compact icon={<Clock />} label="Recorded" value={formatGameWhen(t.occurredAt)} />}
          {t.note && <DetailRow compact icon={<NotebookPen />} label="Note" value={<span className="break-words">{t.note}</span>} />}
        </div>
        {t.people.length > 0 && <People transaction={t} />}
        <p className="m-0 shrink-0 rounded-tile bg-background px-3.5 py-3 text-sm">{transactionNote(t)}</p>
        {byHand && (
          <DeleteEntry transaction={t} deleting={deleting} onDeleting={onDeleting} onDeleted={onDeleted} />
        )}
      </DetailsDialogBody>
      <DetailsDialogClose disabled={deleting} className="w-full shrink-0">Close</DetailsDialogClose>
    </DetailsDialogContent>
  );
}

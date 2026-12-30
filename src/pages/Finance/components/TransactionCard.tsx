import { useState } from "react";
import { money } from "@/lib/games";
import { isMoneyOut, transactionTitle, transactionWhen } from "@/lib/transactions";
import { Amount, Badge, Card, DetailsDialog, DetailsDialogTrigger } from "@/ui";
import TransactionDialog from "./TransactionDialog";
import type { MoneyKind, Transaction } from "@/types";

const BADGE: Record<MoneyKind, { variant: "success" | "destructive" | "neutral" | "warning"; label: string }> = {
  TOP_UP: { variant: "success", label: "Money in" },
  PLAYER_PAYBACK: { variant: "destructive", label: "Money out" },
  PITCH_FEE: { variant: "destructive", label: "Money out" },
  EQUIPMENT: { variant: "destructive", label: "Money out" },
  GAME_FEES: { variant: "neutral", label: "Game fees" },
  REFUND: { variant: "warning", label: "Refund" },
};

/** Signed only when the team fund moved. */
export function TransactionAmount({ transaction: t }: { transaction: Transaction }) {
  return <Amount value={isMoneyOut(t) ? -t.amount : t.amount} signed={t.kind === "TOP_UP"} format={money} />;
}

/** One entry in Transactions. Opens the details pop-up over the list. */
export default function TransactionCard({
  transaction,
  onDeleted,
}: {
  transaction: Transaction;
  /** A payback or an expense was deleted, here or somewhere else. */
  onDeleted: (transaction: Transaction) => void;
}) {
  const [open, setOpen] = useState(false);
  // While a delete is on its way the pop-up stays, so its result is seen.
  const [deleting, setDeleting] = useState(false);
  const badge = BADGE[transaction.kind];

  return (
    <DetailsDialog open={open} onOpenChange={(next) => { if (!deleting) setOpen(next); }}>
      <DetailsDialogTrigger asChild>
        <Card interactive asChild className="w-full gap-0 p-3.5 text-left">
          <button type="button">
            <span className="flex items-baseline justify-between gap-2.5">
              <span className="min-w-0 truncate font-semibold">{transactionTitle(transaction)}</span>
              <span className="shrink-0"><TransactionAmount transaction={transaction} /></span>
            </span>
            <span className="mt-1.5 flex items-center justify-between gap-2.5">
              <span className="text-sm text-muted-foreground">{transactionWhen(transaction)}</span>
              <Badge variant={badge.variant}>{badge.label}</Badge>
            </span>
          </button>
        </Card>
      </DetailsDialogTrigger>
      <TransactionDialog
        transaction={transaction}
        deleting={deleting}
        onDeleting={setDeleting}
        onDeleted={() => onDeleted(transaction)}
      />
    </DetailsDialog>
  );
}

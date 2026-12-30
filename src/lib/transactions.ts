import { formatDate, formatGameWhen, money } from "./games";
import type { MoneyFilter, MoneyKind, RefundReason, Transaction } from "@/types";

export const MONEY_FILTERS: { value: MoneyFilter; label: string }[] = [
  { value: "MONEY_IN", label: "Money in" },
  { value: "MONEY_OUT", label: "Money out" },
  { value: "GAME_FEES", label: "Game fees" },
  { value: "REFUNDS", label: "Refunds" },
];

/** The filter named in a link such as /finance/transactions?type=MONEY_IN; undefined for anything else. */
export const moneyFilter = (text: string | null): MoneyFilter | undefined =>
  MONEY_FILTERS.find((f) => f.value === text)?.value;

export const KIND_LABEL: Record<MoneyKind, string> = {
  TOP_UP: "Top-up",
  PLAYER_PAYBACK: "Paid back",
  PITCH_FEE: "Pitch fee",
  EQUIPMENT: "Equipment",
  GAME_FEES: "Game fees",
  REFUND: "Refund",
};

export const REASON_LABEL: Record<RefundReason, string> = {
  NO_SHOW: "No show",
  WITHDREW: "Withdrew",
  NO_SPOT: "No spot opened",
  GAME_CANCELLED: "Game cancelled",
};

/** Money leaving the team fund. The captain recorded these by hand, so they can also delete them. */
export const isMoneyOut = (t: Transaction) => t.paybackId != null || t.expenseId != null;

/** "Top-up · Sam Patel": the player, the place of a whole game, or an expense's note if it has one. */
export function transactionTitle(t: Transaction): string {
  const subject = t.expenseId != null ? t.note : (t.playerName ?? t.location);
  return subject ? `${KIND_LABEL[t.kind]} · ${subject}` : KIND_LABEL[t.kind];
}

/** Money out has the day the captain entered, without a time. The rest show when they happened. */
export const transactionWhen = (t: Transaction) => (isMoneyOut(t) ? formatDate(t.date) : formatGameWhen(t.occurredAt));

/** Where the money of a deleted entry goes: "$20.00 goes back to Sam's balance and the team fund." */
export const returnsTo = (t: Transaction) =>
  t.expenseId != null ? "the team fund" : `${t.playerName}'s balance and the team fund`;

/** What it did to the player's balance and the team fund. Only money in and money out move the fund. */
export function transactionNote(t: Transaction): string {
  switch (t.kind) {
    case "TOP_UP":
      return "The player's balance and the team fund both went up.";
    case "PLAYER_PAYBACK":
      return "The player's balance and the team fund both went down.";
    case "PITCH_FEE":
    case "EQUIPMENT":
      return "The team fund went down. Nobody's balance changed.";
    case "GAME_FEES":
      return `${money(t.amount)} of the players' credit became the team's credit. The team fund didn't change.`;
    case "REFUND":
      switch (t.refundReason) {
        case "NO_SHOW":
          return "Half the fee went back to the player's balance. The team fund didn't change.";
        case "GAME_CANCELLED":
          return "Everyone got their full fee back. The team fund didn't change.";
        default:
          return "The full fee went back to the player's balance. The team fund didn't change.";
      }
  }
}

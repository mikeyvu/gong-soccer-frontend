import { useState, type Ref } from "react";
import { isAxiosError } from "axios";
import { formatCurrency } from "@/lib/formatters";
import { deletePayback } from "@/services/teamService";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Card,
} from "@/ui";
import type { Payback } from "@/types";

const money = (n: number) => formatCurrency(n, "USD");

/**
 * Shown above the member list after a payback, with a way to delete a wrong one.
 * Until the Transactions screen exists this is the only place it can be deleted.
 */
export default function PaybackNotice({
  payback,
  name,
  onDeleted,
  onGone,
  ref,
}: {
  payback: Payback;
  name: string;
  onDeleted: (userId: number, balance: number) => void;
  /** It was already deleted somewhere else: the list needs reloading. */
  onGone: () => void;
  ref: Ref<HTMLDivElement>;
}) {
  const [state, setState] = useState<"recorded" | "deleting" | "deleted">("recorded");
  const [error, setError] = useState(false);

  const remove = async () => {
    setState("deleting");
    setError(false);
    try {
      const result = await deletePayback(payback.id);
      setState("deleted");
      onDeleted(result.userId, result.balance);
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 404) {
        setState("deleted");
        onGone();
      } else {
        setState("recorded");
        setError(true);
      }
    }
  };

  return (
    <div ref={ref} tabIndex={-1} role="status" className="rounded-card focus-visible:outline-none">
      <Card className="gap-3">
        <p className="m-0">
          {state === "deleted"
            ? `Payment deleted. ${money(payback.amount)} is back in ${name}'s balance and the team fund.`
            : `Recorded: ${money(payback.amount)} paid back to ${name}. The team fund is now ${money(payback.fundBalance)}.`}
        </p>
        {error && <p role="alert" className="m-0 text-sm text-destructive">Couldn't delete it. Please try again.</p>}
        {state !== "deleted" && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="self-start" disabled={state === "deleting"}>
                {state === "deleting" ? "Deleting…" : "Delete this payment"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogBody>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this payment?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {money(payback.amount)} goes back to {name}'s balance and the team fund.
                  </AlertDialogDescription>
                </AlertDialogHeader>
              </AlertDialogBody>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction onClick={remove}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </Card>
    </div>
  );
}

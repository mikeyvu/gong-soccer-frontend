import { useState } from "react";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  FormMessage,
} from "@/ui";
import { cancelGame, gameConflictReason } from "@/services/gameService";
import { formatGameWhen, money } from "@/lib/games";
import type { GameDetail } from "@/types";

/** Cancel game with a confirm step (mockup 11). Refunds every registered and wait-listed player and clears the wait list. */
export default function CancelGameDialog({ game, onCancelled }: { game: GameDetail; onCancelled: (g: GameDetail) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const n = game.registeredCount + game.waitlistCount;

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      const updated = await cancelGame(game.id);
      setOpen(false);
      onCancelled(updated);
    } catch (err) {
      setError(
        gameConflictReason(err) === "GAME_CLOSED"
          ? "This game is already cancelled or played."
          : "Couldn't cancel the game. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(o) => { setOpen(o); setError(""); }}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="w-full">Cancel game</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogBody>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this game?</AlertDialogTitle>
            <AlertDialogDescription>
              {formatGameWhen(game.startsAt)} at {game.location}.{" "}
              {n > 0
                ? `${n} player${n === 1 ? "" : "s"} get their ${money(game.fee)} fee back on their balance.`
                : "Nobody has signed up yet."}{" "}
              This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && <FormMessage>{error}</FormMessage>}
        </AlertDialogBody>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Keep game</AlertDialogCancel>
          {/* A plain Button, not AlertDialogAction, so the dialog stays open while the request runs. */}
          <Button variant="destructive" disabled={busy} onClick={confirm}>
            {busy ? "Cancelling…" : "Cancel game"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

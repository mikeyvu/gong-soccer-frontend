import { useState } from "react";
import { Button, FormMessage } from "@/ui";
import { gameConflictReason, registerForGame, withdrawFromGame } from "@/services/gameService";
import { isFull, money } from "@/lib/games";
import type { TeamGame } from "@/types";

export interface RegistrationChange {
  gameId: number;
  /** The caller's balance after the change, from the API. */
  balance: number;
  message: string;
}

function errorMessage(err: unknown, game: TeamGame): string {
  switch (gameConflictReason(err)) {
    case "INSUFFICIENT_BALANCE":
      return `Your balance is too low for the ${money(game.fee)} fee. Top up first.`;
    case "GAME_CLOSED":
      return "This game is no longer open for sign-ups.";
    case "ALREADY_REGISTERED":
      return "You're already signed up for this game.";
    case "NOT_REGISTERED":
      return "You're not signed up for this game.";
    default:
      return "Something went wrong. Please try again.";
  }
}

/**
 * Register / withdraw for the caller (mockup 4). Shared by the Home next-game card and Game details.
 * The fee comes off at registration; wait-listed players pay when they move up.
 */
export default function RegistrationPanel({
  game,
  onChanged,
  compact = false,
}: {
  game: TeamGame;
  /** Called after a successful register or withdraw; the parent refetches. */
  onChanged: (change: RegistrationChange) => void;
  /** Captain's Home card: one button, no explanation. */
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fee = money(game.fee);

  if (game.status !== "SCHEDULED") {
    return game.status === "CANCELLED" ? (
      <p className="m-0 text-sm text-muted-foreground">This game was cancelled. Any fee you paid went back to your balance.</p>
    ) : null;
  }

  async function run(action: "register" | "withdraw") {
    setBusy(true);
    setError("");
    try {
      if (action === "register") {
        const res = await registerForGame(game.id);
        onChanged({
          gameId: game.id,
          balance: res.balance,
          message:
            res.status === "WAITLISTED"
              ? `The game is full. You're #${res.position} on the wait list.`
              : "You're registered.",
        });
      } else {
        const res = await withdrawFromGame(game.id);
        onChanged({
          gameId: game.id,
          balance: res.balance,
          message: game.myStatus === "WAITLISTED" ? "You've left the wait list." : `You've withdrawn. ${fee} is back on your balance.`,
        });
      }
    } catch (err) {
      setError(errorMessage(err, game));
    } finally {
      setBusy(false);
    }
  }

  const registered = game.myStatus === "REGISTERED";
  const waiting = game.myStatus === "WAITLISTED";
  const full = isFull(game);

  let note: string | null = null;
  let button: React.ReactNode;
  if (registered) {
    note = `You're on the team sheet. ${fee} came off your balance; you get it back if you withdraw or the game is cancelled.`;
    button = (
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => run("withdraw")}>
        {busy ? "Withdrawing…" : compact ? "Withdraw me" : "Withdraw from this game"}
      </Button>
    );
  } else if (waiting) {
    note = `The game is full. You move up automatically if someone withdraws, and ${fee} comes off your balance then.`;
    button = (
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => run("withdraw")}>
        {busy ? "Leaving…" : "Leave the wait list"}
      </Button>
    );
  } else {
    const label = full ? "Join the wait list" : game.myStatus === "WITHDRAWN" ? "Register again" : compact ? "Register me" : "Register for this game";
    if (!full) note = `${fee} comes off your balance when you register.`;
    button = (
      <Button className="w-full" disabled={busy} onClick={() => run("register")}>
        {busy ? "Signing up…" : label}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {!compact && note && <p className="m-0 text-sm text-muted-foreground">{note}</p>}
      {button}
      {error && <FormMessage>{error}</FormMessage>}
    </div>
  );
}

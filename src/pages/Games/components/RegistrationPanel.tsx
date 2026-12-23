import { useState } from "react";
import { Button, FormMessage, UnavailableButton } from "@/ui";
import { gameConflictReason, registerForGame, withdrawFromGame } from "@/services/gameService";
import { cannotAfford, isFull, LOW_BALANCE_REASON, money, noShowSplit } from "@/lib/games";
import type { Attendance, TeamGame } from "@/types";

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

/** What happened to the caller's fee for a played game, or null when they had nothing to do with it. */
function playedNote(game: TeamGame, attendance: Attendance | null | undefined): string | null {
  const fee = money(game.fee);
  if (game.myFeeStatus === "PENDING") {
    return `Your ${fee} fee is pending until the captain confirms who played. You keep paying the full fee if you played; if you didn't show up, half comes back.`;
  }
  if (game.myFeeStatus !== "FINAL") return null;
  if (attendance === "NO_SHOW") {
    const { kept, back } = noShowSplit(game.fee);
    return `You were marked as not showing up. ${money(kept)} of the fee was kept and ${money(back)} went back to your balance.`;
  }
  if (attendance === "PLAYED") return `You played. Your ${fee} fee is final.`;
  return "Your fee for this game is settled.";
}

/**
 * Register / withdraw for the caller (mockup 4). Shared by the Home next-game card and Game details.
 * Registering or joining the wait list holds the fee as pending; it's settled when the captain
 * confirms who played. Moving up from the wait list costs nothing more.
 */
export default function RegistrationPanel({
  game,
  onChanged,
  compact = false,
  balance,
  myAttendance,
}: {
  game: TeamGame;
  /** Called after a successful register or withdraw; the parent refetches. */
  onChanged: (change: RegistrationChange) => void;
  /** Captain's Home card: one button, no explanation. */
  compact?: boolean;
  /** The caller's balance. Below the fee, Register looks disabled and says why. Unknown never blocks. */
  balance?: number | null;
  /** The caller's attendance once the captain has confirmed (game details only). */
  myAttendance?: Attendance | null;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fee = money(game.fee);

  if (game.status === "CANCELLED") {
    return <p className="m-0 text-sm text-muted-foreground">This game was cancelled. Any fee held for it went back to your balance.</p>;
  }
  if (game.status !== "SCHEDULED") {
    const note = playedNote(game, myAttendance);
    return note && !compact ? <p className="m-0 text-sm text-muted-foreground">{note}</p> : null;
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
          message:
            game.myStatus === "WAITLISTED"
              ? `You've left the wait list. ${fee} is back on your balance.`
              : `You've withdrawn. ${fee} is back on your balance.`,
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
    note = `You're on the team sheet. ${fee} is held from your balance as pending: it all comes back if you withdraw or the game is cancelled. After the match you pay the full fee if you played, or half if you didn't show up.`;
    button = (
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => run("withdraw")}>
        {busy ? "Withdrawing…" : compact ? "Withdraw me" : "Withdraw from this game"}
      </Button>
    );
  } else if (waiting) {
    note = `The game is full. ${fee} is held from your balance while you wait. You move up automatically if someone withdraws, with nothing more to pay, and the fee all comes back if you leave the wait list or don't get a spot.`;
    button = (
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => run("withdraw")}>
        {busy ? "Leaving…" : "Leave the wait list"}
      </Button>
    );
  } else {
    const label = full ? "Join the wait list" : game.myStatus === "WITHDRAWN" ? "Register again" : compact ? "Register me" : "Register for this game";
    note = full
      ? `The game is full. Joining the wait list holds ${fee} from your balance as pending, and you get it all back if you don't get a spot.`
      : `Registering holds ${fee} from your balance as pending until the captain confirms who played.`;
    button = cannotAfford(balance, game.fee) ? (
      <UnavailableButton reason={LOW_BALANCE_REASON} align={compact ? "end" : "center"}>{label}</UnavailableButton>
    ) : (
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

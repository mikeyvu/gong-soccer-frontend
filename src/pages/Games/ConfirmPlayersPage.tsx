import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { cn, resolveAssetUrl } from "@/lib/utils";
import { formatGameWhen, money, noShowSplit, playerName } from "@/lib/games";
import { confirmPlayers, conflictUserIds, gameConflictReason, getGame } from "@/services/gameService";
import { getTeamPlayers } from "@/services/teamService";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AppScreen,
  Button,
  Card,
  FormMessage,
  MemberAvatar,
  ScreenHeader,
  Skeleton,
} from "@/ui";
import type { GameDetail, TeamPlayer } from "@/types";

type Person = { userId: number; fullName: string | null; email?: string; avatarUrl: string | null };

/** One tickable person. A native checkbox in a label, so the whole row is the tap target. */
function PersonRow({
  person,
  checked,
  onToggle,
  detail,
  blocked,
  flagged,
}: {
  person: Person;
  checked: boolean;
  onToggle: () => void;
  /** What ticking or not ticking means for this person. */
  detail: string;
  /** Can't be ticked (an added player whose balance can't cover the fee). */
  blocked?: boolean;
  /** The server said this person can't cover the fee. */
  flagged?: boolean;
}) {
  const name = playerName(person);
  return (
    <li>
      <label
        className={cn(
          "flex h-full min-h-[56px] items-center gap-3 rounded-tile border bg-card px-3.5 py-2.5",
          flagged ? "border-destructive" : "border-border",
          blocked ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-muted"
        )}
      >
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-pitch"
          checked={checked}
          disabled={blocked}
          onChange={onToggle}
        />
        <MemberAvatar name={name} src={person.avatarUrl ? resolveAssetUrl(person.avatarUrl) : undefined} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{name}</span>
          <span className={cn("block text-[13px]", flagged ? "text-destructive" : "text-muted-foreground")}>{detail}</span>
        </span>
      </label>
    </li>
  );
}

function SummaryLine({ count, label, money: amount }: { count: number; label: string; money: string }) {
  if (!count) return null;
  return (
    <li className="flex items-baseline justify-between gap-3 border-b border-muted py-2 last:border-b-0">
      <span>
        <span className="font-semibold tabular-nums">{count}</span> {label}
      </span>
      <span className="shrink-0 text-sm text-muted-foreground">{amount}</span>
    </li>
  );
}

/**
 * Confirm players (captain only), after a game is played. The captain ticks who took part:
 * registered players, wait-listed players and team members who turned up without registering.
 * Confirming settles every pending fee once and can't be undone.
 */
export default function ConfirmPlayersPage() {
  const { teamId = "", gameId = "" } = useParams<{ teamId: string; gameId: string }>();
  const navigate = useNavigate();
  const [game, setGame] = useState<GameDetail | null>(null);
  const [team, setTeam] = useState<TeamPlayer[] | null>(null);
  const [teamError, setTeamError] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  const [showOthers, setShowOthers] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [flagged, setFlagged] = useState<Set<number>>(new Set());

  useEffect(() => {
    let off = false;
    getGame(gameId)
      .then((g) => {
        if (off) return;
        setGame(g);
        // Registered players most likely played; wait-listed ones most likely didn't.
        setTicked(new Set(g.players.map((p) => p.userId)));
      })
      .catch(() => { if (!off) setLoadError(true); });
    getTeamPlayers()
      .then((t) => { if (!off) setTeam(t); })
      .catch(() => { if (!off) setTeamError(true); });
    return () => { off = true; };
  }, [gameId]);

  const others = useMemo(() => {
    if (!game || !team) return [];
    const inGame = new Set([...game.players.map((p) => p.userId), ...game.waitlist.map((w) => w.userId)]);
    return team.filter((m) => !inGame.has(m.userId));
  }, [game, team]);

  const backTo = `/${teamId}/games/${gameId}`;
  const header = (
    <ScreenHeader
      title="Confirm players"
      subtitle={game ? `${formatGameWhen(game.startsAt)} · ${game.location.split(",")[0]}` : undefined}
      backTo={backTo}
      backLabel="Back to game details"
    />
  );

  if (loadError) {
    return (
      <AppScreen>
        {header}
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load this game. Please try again.</p></Card>
      </AppScreen>
    );
  }
  if (!game) {
    return (
      <AppScreen>
        {header}
        <Skeleton className="h-[320px] rounded-card" />
      </AppScreen>
    );
  }
  if (game.status !== "PLAYED" || game.confirmedAt) {
    return (
      <AppScreen>
        {header}
        <Card variant="dashed">
          {game.confirmedAt
            ? "The players for this game are already confirmed."
            : game.status === "CANCELLED"
              ? "This game was cancelled, so there's nobody to confirm."
              : "You can confirm players once the game has started."}
        </Card>
        <Button asChild variant="outline" className="w-full md:w-auto md:self-start">
          <Link to={game.confirmedAt ? `${backTo}/players` : backTo}>{game.confirmedAt ? "See who played" : "Back to game details"}</Link>
        </Button>
      </AppScreen>
    );
  }

  const fee = money(game.fee);
  const { kept, back } = noShowSplit(game.fee);
  const free = game.fee === 0;
  const toggle = (id: number) => {
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setFlagged((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setError("");
  };

  const playedRegistered = game.players.filter((p) => ticked.has(p.userId)).length;
  const noShows = game.players.length - playedRegistered;
  const playedWaiting = game.waitlist.filter((w) => ticked.has(w.userId)).length;
  const stillWaiting = game.waitlist.length - playedWaiting;
  const added = others.filter((m) => ticked.has(m.userId)).length;
  const totalPlayed = playedRegistered + playedWaiting + added;
  const nameOf = (id: number) => {
    const p = [...game.players, ...game.waitlist, ...(team ?? [])].find((x) => x.userId === id);
    return p ? playerName(p) : "A player";
  };

  async function submit() {
    if (!game) return;
    setBusy(true);
    setError("");
    try {
      const updated = await confirmPlayers(game.id, { playedUserIds: [...ticked] });
      const n = updated.players.filter((p) => p.attendance === "PLAYED").length;
      navigate(backTo, {
        replace: true,
        state: { notice: `Players confirmed. ${n} played, and every fee for this game is settled.` },
      });
    } catch (err) {
      setDialogOpen(false);
      switch (gameConflictReason(err)) {
        case "INSUFFICIENT_BALANCE": {
          const ids = conflictUserIds(err);
          setFlagged(new Set(ids));
          const names = ids.map(nameOf);
          const who = names.length ? names.join(", ").replace(/, ([^,]*)$/, " and $1") : "Someone you added";
          setError(`${who} can't cover the ${fee} fee. Untick them, or ask them to top up first.`);
          break;
        }
        case "GAME_NOT_PLAYED":
          setError("You can confirm players once the game has started.");
          break;
        case "ALREADY_CONFIRMED":
          setError("The players for this game are already confirmed.");
          getGame(game.id).then(setGame).catch(() => {});
          break;
        default:
          setError("Couldn't confirm the players. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppScreen
      footer={
        <AlertDialog open={dialogOpen} onOpenChange={(o) => !busy && setDialogOpen(o)}>
          <Button className="w-full" onClick={() => setDialogOpen(true)}>
            Confirm {totalPlayed} player{totalPlayed === 1 ? "" : "s"}
          </Button>
          <AlertDialogContent>
            <AlertDialogBody>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm who played?</AlertDialogTitle>
                <AlertDialogDescription>
                  {totalPlayed === 0
                    ? "You're confirming that nobody played. "
                    : `${totalPlayed} player${totalPlayed === 1 ? "" : "s"} took part. `}
                  This settles every fee for this game and can only be done once: you can't change it afterwards.
                </AlertDialogDescription>
              </AlertDialogHeader>
              {!free && (
                <ul className="m-0 list-none p-0 text-sm">
                  <SummaryLine count={playedRegistered + playedWaiting} label="played: fee is final" money={`${fee} each`} />
                  <SummaryLine count={added} label="added: pay the fee now" money={`${fee} each`} />
                  <SummaryLine count={noShows} label="didn't show up: half back" money={`${money(back)} back each`} />
                  <SummaryLine count={stillWaiting} label="still waiting: full refund" money={`${fee} back each`} />
                </ul>
              )}
            </AlertDialogBody>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>Go back</AlertDialogCancel>
              {/* A plain Button, not AlertDialogAction, so the dialog stays open while the request runs. */}
              <Button disabled={busy} onClick={submit}>
                {busy ? "Confirming…" : "Confirm players"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      }
    >
      {header}

      <Card className="gap-2">
        <p className="m-0 text-sm">Tick everyone who took part. Fees stay pending until you confirm, and you can confirm only once.</p>
        {!free && (
          <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
            <li>Played: the {fee} fee is final.</li>
            <li>Registered but didn't show up: {money(kept)} is kept and {money(back)} goes back to them.</li>
            <li>Still on the wait list and didn't play: the whole {fee} goes back.</li>
            <li>Turned up without registering: they pay {fee} from their balance.</li>
          </ul>
        )}
      </Card>

      {error && <FormMessage>{error}</FormMessage>}

      <section aria-labelledby="registered" className="flex flex-col gap-2">
        <h2 id="registered" className="m-0 mt-1 text-[15px] font-semibold">Registered · {game.players.length}</h2>
        {game.players.length ? (
          <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2">
            {game.players.map((p) => (
              <PersonRow
                key={p.userId}
                person={p}
                checked={ticked.has(p.userId)}
                onToggle={() => toggle(p.userId)}
                detail={
                  free
                    ? ticked.has(p.userId) ? "Played" : "Didn't show up"
                    : ticked.has(p.userId) ? `Played · pays ${fee}` : `Didn't show up · gets ${money(back)} back`
                }
              />
            ))}
          </ul>
        ) : (
          <Card variant="dashed">Nobody registered for this game.</Card>
        )}
      </section>

      {game.waitlist.length > 0 && (
        <section aria-labelledby="waitlist" className="flex flex-col gap-2">
          <h2 id="waitlist" className="m-0 mt-1 text-[15px] font-semibold">Wait list · {game.waitlist.length}</h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2">
            {game.waitlist.map((w) => (
              <PersonRow
                key={w.userId}
                person={w}
                checked={ticked.has(w.userId)}
                onToggle={() => toggle(w.userId)}
                detail={
                  free
                    ? ticked.has(w.userId) ? "Played" : "Didn't play"
                    : ticked.has(w.userId) ? `Played · pays ${fee}` : `Didn't play · gets ${fee} back`
                }
              />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="others" className="flex flex-col gap-2">
        <h2 id="others" className="m-0 mt-1 text-[15px] font-semibold">Turned up without registering</h2>
        {teamError ? (
          <p role="alert" className="m-0 text-sm text-destructive">Couldn't load the team, so you can't add anyone right now.</p>
        ) : !team ? (
          <Skeleton className="h-[56px] rounded-tile" />
        ) : others.length === 0 ? (
          <Card variant="dashed">Everyone in the team is already listed above.</Card>
        ) : !showOthers && added === 0 ? (
          <Button variant="outline" className="w-full md:w-auto md:self-start" onClick={() => setShowOthers(true)}>
            <UserPlus aria-hidden="true" />
            Add team members who played
          </Button>
        ) : (
          <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2">
            {others.map((m) => {
              const short = !free && m.balance < game.fee;
              const isTicked = ticked.has(m.userId);
              return (
                <PersonRow
                  key={m.userId}
                  person={m}
                  checked={isTicked}
                  onToggle={() => toggle(m.userId)}
                  blocked={short && !isTicked}
                  flagged={flagged.has(m.userId)}
                  detail={
                    flagged.has(m.userId)
                      ? `Balance ${money(m.balance)}: can't cover the ${fee} fee`
                      : short
                        ? `Balance ${money(m.balance)}: not enough for the ${fee} fee`
                        : free
                          ? isTicked ? "Played" : "Tick if they played"
                          : isTicked ? `Played · pays ${fee}` : `Tick if they played · pays ${fee}`
                  }
                />
              );
            })}
          </ul>
        )}
      </section>
    </AppScreen>
  );
}

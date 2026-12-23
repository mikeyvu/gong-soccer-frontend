import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createGame, gameConflictReason, getGame, updateGame } from "@/services/gameService";
import { fromStartsAt, todayLocal, toStartsAt } from "@/lib/games";
import { AppScreen, Button, Card, Field, FormMessage, ScreenHeader, Skeleton } from "@/ui";
import type { GameDetail } from "@/types";

type FormState = { date: string; time: string; location: string; maxPlayers: string; fee: string };
type Errors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = { date: "", time: "16:00", location: "", maxPlayers: "18", fee: "10.00" };

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (!f.date) e.date = "Pick a date";
  else if (f.date < todayLocal()) e.date = "Pick today or a later date";
  if (!f.time) e.time = "Pick a kick-off time";
  else if (f.date && new Date(toStartsAt(f.date, f.time)) < new Date()) e.time = "Pick a time that hasn't passed";
  if (!f.location.trim()) e.location = "Add where the game is";
  const max = Number(f.maxPlayers);
  if (!Number.isInteger(max) || max < 2) e.maxPlayers = "At least 2 players";
  else if (max > 40) e.maxPlayers = "At most 40 players";
  if (!/^\d+(\.\d{1,2})?$/.test(f.fee.trim())) e.fee = "Enter dollars and cents, like 10.00";
  return e;
}

/** Create game (mockup 10) and Edit game (same form, prefilled). Captain only. */
export default function GameFormPage() {
  const { teamId, gameId } = useParams<{ teamId: string; gameId?: string }>();
  const navigate = useNavigate();
  const editing = Boolean(gameId);

  const [form, setForm] = useState<FormState>(EMPTY);
  const [original, setOriginal] = useState<GameDetail | null>(null);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!gameId) return;
    let off = false;
    getGame(gameId)
      .then((g) => {
        if (off) return;
        const { date, time } = fromStartsAt(g.startsAt);
        setOriginal(g);
        setForm({ date, time, location: g.location, maxPlayers: String(g.maxPlayers), fee: g.fee.toFixed(2) });
      })
      .catch(() => { if (!off) setLoadError(true); })
      .finally(() => { if (!off) setLoading(false); });
    return () => { off = true; };
  }, [gameId]);

  // The backend locks the fee once anyone is registered or on the wait list (both have a fee held).
  const feeLocked = Boolean(original && (original.registeredCount > 0 || original.waitlistCount > 0));
  const closed = Boolean(original && original.status !== "SCHEDULED");
  const max = Number(form.maxPlayers);
  const overflow = original && Number.isInteger(max) && max >= 2 && max < original.registeredCount ? original.registeredCount - max : 0;
  const promoted =
    original && Number.isInteger(max) && max > original.registeredCount && original.waitlistCount > 0
      ? Math.min(original.waitlistCount, max - original.registeredCount)
      : 0;
  const backTo = editing ? `/${teamId}/games/${gameId}` : `/${teamId}/games`;

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setFormError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const input = {
      startsAt: toStartsAt(form.date, form.time),
      location: form.location.trim(),
      maxPlayers: Number(form.maxPlayers),
      fee: Number(form.fee),
    };
    setSaving(true);
    try {
      const saved = gameId ? await updateGame(gameId, input) : await createGame(input);
      navigate(`/${teamId}/games/${saved.id}`, { replace: true });
    } catch (err) {
      const reason = gameConflictReason(err);
      setFormError(
        reason === "FEE_LOCKED"
          ? "The fee can't change once players have registered."
          : reason === "GAME_CLOSED"
            ? "This game is cancelled or already played, so it can't be edited."
            : editing
              ? "Couldn't save the changes. Please try again."
              : "Couldn't publish the game. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppScreen width="narrow">
      <ScreenHeader title={editing ? "Edit game" : "New game"} backTo={backTo} backLabel={editing ? "Back to game details" : "Back to games"} />
      {loading ? (
        <Skeleton className="h-[360px] rounded-card" />
      ) : loadError ? (
        <Card variant="dashed"><p role="alert" className="m-0 text-destructive">Couldn't load this game. Please try again.</p></Card>
      ) : closed ? (
        <Card variant="dashed">This game is cancelled or already played, so it can't be edited.</Card>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 min-[360px]:gap-3">
            <Field label="Date" name="date" type="date" min={todayLocal()} value={form.date} onChange={(e) => set("date", e.target.value)} error={errors.date} required />
            <Field label="Kick-off" name="time" type="time" value={form.time} onChange={(e) => set("time", e.target.value)} error={errors.time} required />
          </div>
          <Field
            label="Location"
            name="location"
            placeholder="e.g. Beaton Park, Gwynneville"
            maxLength={80}
            value={form.location}
            onChange={(e) => set("location", e.target.value)}
            error={errors.location}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Max players" name="maxPlayers" type="number" inputMode="numeric" min={2} max={40} value={form.maxPlayers} onChange={(e) => set("maxPlayers", e.target.value)} error={errors.maxPlayers} required />
            <Field
              label="Fee each"
              name="fee"
              prefix="$"
              inputMode="decimal"
              value={form.fee}
              onChange={(e) => set("fee", e.target.value)}
              error={errors.fee}
              hint={feeLocked ? "Locked once anyone has registered or joined the wait list" : undefined}
              disabled={feeLocked}
              required
            />
          </div>
          {overflow > 0 && original && (
            <p role="status" className="m-0 rounded-lg bg-warning-soft px-4 py-3 text-sm font-medium text-warning">
              {overflow} registered player{overflow === 1 ? "" : "s"} will move to the top of the wait list. Their fee stays held.
            </p>
          )}
          {promoted > 0 && original && (
            <p role="status" className="m-0 rounded-lg bg-success-soft px-4 py-3 text-sm font-medium text-success">
              {promoted} player{promoted === 1 ? "" : "s"} on the wait list will move up. Their fee is already held, so nothing more is charged.
            </p>
          )}
          <p className="m-0 text-sm text-muted-foreground">
            Players beyond the maximum go on a wait list and move up in order when someone withdraws.
          </p>
          {formError && <FormMessage>{formError}</FormMessage>}
          <Button type="submit" disabled={saving} className="mt-auto w-full">
            {saving ? (editing ? "Saving…" : "Publishing…") : editing ? "Save changes" : "Publish game"}
          </Button>
        </form>
      )}
    </AppScreen>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getTeamPlayers } from "@/services/teamService";
import { AppScreen, Card, Field, ScreenHeader, Skeleton } from "@/ui";
import MemberRow from "./components/MemberRow";
import PaybackNotice from "./components/PaybackNotice";
import type { Payback, TeamPlayer } from "@/types";

/** Member list (mockup 17): search, every member with their balance. Tap one for details and Pay back. */
export default function MembersPage() {
  const { teamId } = useParams<{ teamId: string }>();

  // Opened from the Players' credit card, the back arrow returns there
  const fromFinance = useSearchParams()[0].get("from") === "finance";

  const [players, setPlayers] = useState<TeamPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [paid, setPaid] = useState<{ payback: Payback; name: string } | null>(null);
  const noticeRef = useRef<HTMLDivElement>(null);

  // A payback only changes the balance: fees on hold stay as they were
  const setBalance = (userId: number, balance: number) =>
    setPlayers((all) => all.map((p) => (p.userId === userId ? { ...p, balance } : p)));

  const reload = () => {
    getTeamPlayers().then(setPlayers).catch(() => setError(true));
  };

  useEffect(() => {
    let cancelled = false;
    getTeamPlayers()
      .then((data) => { if (!cancelled) setPlayers(data); })
      .catch(() => { if (!cancelled) setError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return players;
    return players.filter(
      (p) => (p.fullName ?? "").toLowerCase().includes(q) || p.email.toLowerCase().includes(q)
    );
  }, [players, query]);

  const title = loading || error ? "Members" : `Members · ${players.length}`;

  return (
    <AppScreen>
      <ScreenHeader title={title} backTo={`/${teamId}/${fromFinance ? "finance" : "team"}`} backLabel={fromFinance ? "Back to finance" : "Back to team"} />

      {loading ? (
        <Skeleton className="h-[240px] rounded-card" />
      ) : error ? (
        <Card variant="dashed">Member list unavailable right now.</Card>
      ) : players.length === 0 ? (
        <Card variant="dashed">No members yet. Players show up here once they join the team.</Card>
      ) : (
        <>
          {paid && (
            <PaybackNotice
              key={paid.payback.id}
              ref={noticeRef}
              payback={paid.payback}
              name={paid.name}
              onDeleted={setBalance}
              onGone={reload}
            />
          )}
          <Field
            label="Search members"
            hideLabel
            type="search"
            placeholder="Search by name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {shown.length === 0 ? (
            <Card variant="dashed">No members match "{query.trim()}".</Card>
          ) : (
            <Card className="gap-0 py-0">
              <div className="flex justify-between border-b border-muted py-2.5 text-[13px] text-muted-foreground">
                <span>Name</span>
                <span>Balance</span>
              </div>
              {shown.map((player) => (
                <MemberRow
                  key={player.userId}
                  player={player}
                  onPaidBack={(payback, name) => {
                    setPaid({ payback, name });
                    setBalance(payback.userId, payback.balance);
                  }}
                  focusNotice={() => noticeRef.current?.focus()}
                />
              ))}
            </Card>
          )}
        </>
      )}
    </AppScreen>
  );
}

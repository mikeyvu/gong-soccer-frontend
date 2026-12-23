import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { getTeamPlayers } from "@/services/teamService";
import { AppScreen, Card, Field, RowGrid, ScreenHeader, Skeleton } from "@/ui";
import MemberRow from "./components/MemberRow";
import type { TeamPlayer } from "@/types";

/** Member list (mockup 17): search, every member with their balance. */
export default function MembersPage() {
  const { teamId } = useParams<{ teamId: string }>();

  const [players, setPlayers] = useState<TeamPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");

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
      <ScreenHeader title={title} backTo={`/${teamId}/team`} backLabel="Back to team" />

      {loading ? (
        <Skeleton className="h-[240px] rounded-card" />
      ) : error ? (
        <Card variant="dashed">Member list unavailable right now.</Card>
      ) : players.length === 0 ? (
        <Card variant="dashed">No members yet. Players show up here once they join the team.</Card>
      ) : (
        <>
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
              <div className="grid grid-cols-1 text-[13px] text-muted-foreground md:grid-cols-2 md:gap-x-8">
                <div className="flex justify-between border-b border-muted py-2.5">
                  <span>Name</span>
                  <span>Balance</span>
                </div>
                {/* The same headings again over the second column */}
                {shown.length > 1 && (
                  <div aria-hidden="true" className="hidden justify-between border-b border-muted py-2.5 md:flex">
                    <span>Name</span>
                    <span>Balance</span>
                  </div>
                )}
              </div>
              <RowGrid>
                {shown.map((player) => (
                  <MemberRow key={player.userId} player={player} />
                ))}
              </RowGrid>
            </Card>
          )}
        </>
      )}
    </AppScreen>
  );
}

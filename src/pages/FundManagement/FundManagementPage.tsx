import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { getPendingTopUps, approveTopUp, rejectTopUp } from "@/services/topUpService";
import { getTeamPlayers, getTeamFundBalance } from "@/services/teamService";
import type { CaptainTopUpRequest, TeamPlayer } from "@/types";
import TeamFundCard from "@/pages/ManageTeam/components/TeamFundCard";
import PendingRequestsCard, { type ReviewAction } from "./components/PendingRequestsCard";
import PlayerCard from "./components/PlayerCard";
import { AppScreen, Card, ScreenHeader, Skeleton } from "@/ui";

export default function FundManagementPage() {
  const { teamId } = useParams<{ teamId: string }>();

  const [fundBalance, setFundBalance] = useState<number | null>(null);
  const [fundLoading, setFundLoading] = useState(true);
  const [fundError, setFundError] = useState(false);

  const [requests, setRequests] = useState<CaptainTopUpRequest[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  // Only the latest page request may update state, so a slow earlier response can't overwrite it
  const requestSeq = useRef(0);
  const [busy, setBusy] = useState<{ id: number; action: ReviewAction } | null>(null);
  const [rowError, setRowError] = useState<{ id: number; message: string } | null>(null);

  const [players, setPlayers] = useState<TeamPlayer[]>([]);
  const [playersLoading, setPlayersLoading] = useState(true);
  const [playersError, setPlayersError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getTeamFundBalance()
      .then((data) => { if (!cancelled) setFundBalance(data.fundBalance); })
      .catch(() => { if (!cancelled) setFundError(true); })
      .finally(() => { if (!cancelled) setFundLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const loadPage = useCallback(async (target: number) => {
    const seq = ++requestSeq.current;
    try {
      let data = await getPendingTopUps(target);
      // Past the end (e.g. the last item on the last page was just reviewed): step back to the last page
      if (data.content.length === 0 && target > 0 && data.totalPages > 0) {
        data = await getPendingTopUps(data.totalPages - 1);
      }
      if (seq !== requestSeq.current) return;
      setRequests(data.content);
      setPage(data.page);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setLoadError(false);
    } catch {
      if (seq === requestSeq.current) setLoadError(true);
    } finally {
      if (seq === requestSeq.current) {
        setLoading(false);
        setPageLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const seq = requestSeq;
    loadPage(0);
    // Invalidate any in-flight request on unmount
    return () => { seq.current++; };
  }, [loadPage]);

  function handlePageChange(target: number) {
    setPageLoading(true);
    setRowError(null);
    loadPage(target);
  }

  useEffect(() => {
    let cancelled = false;
    getTeamPlayers()
      .then((data) => { if (!cancelled) setPlayers(data); })
      .catch(() => { if (!cancelled) setPlayersError(true); })
      .finally(() => { if (!cancelled) setPlayersLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function handleReview(id: number, action: ReviewAction) {
    setBusy({ id, action });
    setRowError(null);
    try {
      if (action === "approve") {
        const approved = await approveTopUp(id);
        // Approval credits both the team fund and the player's balance, so reflect it without refetching
        setFundBalance((prev) => (prev === null ? prev : prev + approved.amount));
        setPlayers((prev) =>
          prev.map((p) => (p.userId === approved.userId ? { ...p, balance: p.balance + approved.amount } : p))
        );
      } else {
        await rejectTopUp(id);
      }
      // Reload the page so the next request moves up and the totals stay right
      setPageLoading(true);
      await loadPage(page);
    } catch (err) {
      // 409: already reviewed elsewhere, so it's no longer pending
      if (isAxiosError(err) && err.response?.status === 409) {
        setPageLoading(true);
        await loadPage(page);
      } else {
        setRowError({ id, message: `Failed to ${action}. Please try again.` });
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <AppScreen>
      <ScreenHeader title="Fund management" backTo={`/${teamId}/manage`} backLabel="Back to manage team" />

      <TeamFundCard amount={fundBalance} loading={fundLoading} error={fundError} />

      <div className="pt-2">
        <PendingRequestsCard
          requests={requests}
          loading={loading}
          loadError={loadError}
          pageLoading={pageLoading}
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={handlePageChange}
          busy={busy}
          rowError={rowError}
          onReview={handleReview}
        />
      </div>

      <section className="flex flex-col gap-3 pt-4" aria-busy={playersLoading || undefined}>
        <h2 className="m-0 px-1 text-[15px] font-semibold">
          Players{!playersLoading && players.length > 0 && ` · ${players.length}`}
        </h2>
        {playersLoading ? (
          <Skeleton className="h-[200px] rounded-card" />
        ) : playersError ? (
          <Card variant="dashed">Player list unavailable right now.</Card>
        ) : players.length === 0 ? (
          <Card variant="dashed">No players yet. Players show up here once they join the team.</Card>
        ) : (
          <Card className="gap-0 py-0">
            <div className="flex justify-between border-b border-muted py-2.5 text-[13px] text-muted-foreground">
              <span>Name</span>
              <span>Balance</span>
            </div>
            {players.map((player) => (
              <PlayerCard key={player.userId} player={player} />
            ))}
          </Card>
        )}
      </section>
    </AppScreen>
  );
}

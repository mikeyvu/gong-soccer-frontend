import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { getPendingTopUps, approveTopUp, rejectTopUp } from "@/services/topUpService";
import type { CaptainTopUpRequest } from "@/types";
import { AppScreen, ScreenHeader } from "@/ui";
import PendingRequestsCard, { type ReviewAction } from "./components/PendingRequestsCard";

/** Top-up requests (mockup 14): pending requests with Decline / Approve, five per page. */
export default function TopUpRequestsPage() {
  const { teamId } = useParams<{ teamId: string }>();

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

  async function handleReview(id: number, action: ReviewAction) {
    setBusy({ id, action });
    setRowError(null);
    try {
      if (action === "approve") {
        // Approval credits the player's balance and the team fund. Finance and Members
        // refetch them when opened, so there's nothing to update on this screen.
        await approveTopUp(id);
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
        setRowError({ id, message: `Couldn't ${action === "approve" ? "approve" : "decline"} this request. Please try again.` });
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <AppScreen>
      <ScreenHeader title="Top-up requests" backTo={`/${teamId}/finance`} backLabel="Back to finance" />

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
    </AppScreen>
  );
}

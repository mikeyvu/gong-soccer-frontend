import { formatCurrency, formatShortDate } from "@/lib/formatters";
import { Button, Card, CardGrid, Display, MemberAvatar, Skeleton } from "@/ui";
import type { CaptainTopUpRequest } from "@/types";

export type ReviewAction = "approve" | "reject";

/** Pending top-up requests with Decline / Approve and paging. State lives in TopUpRequestsPage. */
export default function PendingRequestsCard({
  requests,
  loading,
  loadError,
  pageLoading,
  page,
  totalPages,
  totalElements,
  onPageChange,
  busy,
  rowError,
  onReview,
}: {
  requests: CaptainTopUpRequest[];
  loading?: boolean;
  loadError?: boolean;
  pageLoading?: boolean;
  page: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
  busy: { id: number; action: ReviewAction } | null;
  rowError: { id: number; message: string } | null;
  onReview: (id: number, action: ReviewAction) => void;
}) {
  return (
    <section className="flex flex-col gap-3" aria-busy={loading || pageLoading || undefined}>
      <p className="m-0 px-1 text-sm text-muted-foreground">
        {requests.some((r) => r.reference)
          ? "Match each reference with a deposit in the club account before you approve it."
          : "Check each payment has reached the club account before you approve it."}
        {!loading && totalElements > 0 && ` ${totalElements} waiting.`}
      </p>

      {loading ? (
        <CardGrid className="gap-3">
          <Skeleton className="h-[136px] rounded-card" />
          <Skeleton className="h-[136px] rounded-card" />
        </CardGrid>
      ) : loadError ? (
        <Card variant="dashed">
          <p role="alert" className="m-0 text-destructive">Couldn't load requests. Please try again.</p>
        </Card>
      ) : requests.length === 0 ? (
        <Card variant="dashed">No requests waiting. New top-ups from players show up here.</Card>
      ) : (
        <>
          <CardGrid className={`gap-3 transition-opacity ${pageLoading ? "opacity-60" : ""}`}>
            {requests.map((req) => {
              const rowBusy = busy?.id === req.id;
              const name = req.userFullName || req.userEmail;
              const when = formatShortDate(req.createdAt);
              return (
                <Card key={req.id}>
                  <div className="flex items-center gap-3">
                    <MemberAvatar name={name} />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 truncate font-semibold">{name}</p>
                      <p className="m-0 mt-0.5 truncate text-[13px] text-muted-foreground">
                        {req.reference ? (
                          <>
                            Ref <span className="font-mono">{req.reference}</span> · {when}
                          </>
                        ) : (
                          when
                        )}
                      </p>
                    </div>
                    <Display as="p" size="xs" className="shrink-0">
                      {formatCurrency(req.amount, "USD")}
                    </Display>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button size="sm" variant="outline" disabled={rowBusy} onClick={() => onReview(req.id, "reject")}>
                      {rowBusy && busy?.action === "reject" ? "Declining…" : "Decline"}
                    </Button>
                    <Button size="sm" disabled={rowBusy} onClick={() => onReview(req.id, "approve")}>
                      {rowBusy && busy?.action === "approve" ? "Approving…" : "Approve"}
                    </Button>
                  </div>
                  {rowError?.id === req.id && (
                    <p role="alert" className="m-0 text-[13px] font-medium text-destructive">
                      {rowError.message}
                    </p>
                  )}
                </Card>
              );
            })}
          </CardGrid>
          {totalPages > 1 && (
            <nav aria-label="Request pages" className="flex items-center justify-between gap-3">
              <Button size="sm" variant="outline" disabled={page === 0 || pageLoading} onClick={() => onPageChange(page - 1)}>
                Previous
              </Button>
              <span className="text-[13px] text-muted-foreground">
                Page {page + 1} of {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages - 1 || pageLoading}
                onClick={() => onPageChange(page + 1)}
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}

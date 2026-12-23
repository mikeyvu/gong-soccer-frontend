import { useEffect, useState } from "react";
import { Button, Card, ExpandableSection, Skeleton } from "@/ui";
import type { PageResponse } from "@/types";

/**
 * One expandable part of Game history. It loads its first page straight away, so the count shows
 * while it's closed, and older games page by page.
 */
export default function HistorySection<T>({
  title,
  load,
  keyOf,
  renderItem,
  emptyText,
  defaultOpen,
}: {
  title: string;
  /** Loads one zero-based page. Must be stable between renders. */
  load: (page: number) => Promise<PageResponse<T>>;
  keyOf: (item: T) => number;
  renderItem: (item: T) => React.ReactNode;
  /** Shown when there are no games. Without it, the section only appears once it has some. */
  emptyText?: string;
  defaultOpen?: boolean;
}) {
  const [items, setItems] = useState<T[]>([]);
  // The last page loaded; null until the first one arrives.
  const [last, setLast] = useState<Omit<PageResponse<T>, "content"> | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let off = false;
    load(0)
      .then((p) => { if (!off) { setItems(p.content); setLast(p); } })
      .catch(() => { if (!off) setError(true); })
      .finally(() => { if (!off) setBusy(false); });
    return () => { off = true; };
  }, [load]);

  async function loadMore() {
    setBusy(true);
    setError(false);
    try {
      const p = await load(last ? last.page + 1 : 0);
      // A game that finished meanwhile shifts the pages, so the same one can come twice.
      setItems((prev) => {
        const seen = new Set(prev.map(keyOf));
        return [...prev, ...p.content.filter((i) => !seen.has(keyOf(i)))];
      });
      setLast(p);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (!emptyText && !error && !last?.totalElements) return null;

  return (
    <ExpandableSection title={title} count={last?.totalElements} defaultOpen={defaultOpen}>
      {!last && busy && <Skeleton className="h-[112px] rounded-card" />}
      {last && items.length === 0 && emptyText && <Card variant="dashed">{emptyText}</Card>}
      {items.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {items.map((i) => <li key={keyOf(i)}>{renderItem(i)}</li>)}
        </ul>
      )}
      {error && <p role="alert" className="m-0 text-sm text-destructive">Couldn't load these games. Please try again.</p>}
      {last ? (
        last.page + 1 < last.totalPages && (
          <Button variant="outline" className="w-full" disabled={busy} onClick={loadMore}>
            {busy ? "Loading…" : "Show older games"}
          </Button>
        )
      ) : (
        error && <Button variant="outline" className="w-full" onClick={loadMore}>Try again</Button>
      )}
    </ExpandableSection>
  );
}

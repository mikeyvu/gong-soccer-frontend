import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import ListControls from "@/components/ListControls";
import ProfileMenu from "@/components/ProfileMenu";
import { money } from "@/lib/games";
import { MONEY_FILTERS, moneyFilter, returnsTo } from "@/lib/transactions";
import { getTransactions } from "@/services/transactionService";
import { AppScreen, Button, Card, Pagination, ScreenHeader, Skeleton } from "@/ui";
import TransactionCard from "./components/TransactionCard";
import type { PageResponse, Transaction, TransactionQuery } from "@/types";

const PAGE_SIZE = 5;

/** "Newest first · 6 to 10"; the position is left out when everything is on one page. */
function positionText({ query, data }: { query: TransactionQuery; data: PageResponse<Transaction> }): string {
  const order = query.sort === "OLDEST" ? "Oldest first" : "Newest first";
  if (data.totalPages < 2 || data.content.length === 0) return order;
  const start = data.page * data.size;
  return `${order} · ${start + 1} to ${start + data.content.length}`;
}

/** The team's money, for its captain. Laid out like Game history. A link can choose the filter: ?type=MONEY_IN. */
export default function TransactionsPage() {
  const { teamId = "" } = useParams<{ teamId: string }>();
  const [params, setParams] = useSearchParams();

  // Every change makes a new query object, and each one is loaded once.
  const [query, setQuery] = useState<TransactionQuery>(() => ({
    type: moneyFilter(params.get("type")), sort: "NEWEST", page: 0, size: PAGE_SIZE,
  }));
  // The last answer, with the query it belongs to. It stays on screen while the next one loads.
  const [loaded, setLoaded] = useState<{ query: TransactionQuery; data: PageResponse<Transaction> } | null>(null);
  const [failed, setFailed] = useState<TransactionQuery | null>(null);
  // A new key empties the date fields when the filters are cleared from the list.
  const [controlsKey, setControlsKey] = useState(0);
  const [deleted, setDeleted] = useState<Transaction | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let off = false; // a newer query took over, or the screen closed
    getTransactions(query)
      .then((data) => {
        if (off) return;
        // Past the end, because the list got shorter meanwhile: go to the last page there is.
        if (data.content.length === 0 && query.page > 0 && data.totalPages > 0) {
          setQuery({ ...query, page: data.totalPages - 1 });
        } else {
          setLoaded({ query, data });
        }
      })
      .catch(() => {
        if (off) return;
        setLoaded(null);
        setFailed(query);
      });
    return () => { off = true; };
  }, [query]);

  // Each new page starts at its first card.
  useLayoutEffect(() => { list.current?.scrollTo(0, 0); }, [loaded]);

  function change(filters: Partial<Omit<TransactionQuery, "page" | "size">>) {
    setDeleted(null);
    setQuery((q) => ({ ...q, ...filters, page: 0 }));
    // Kept in the address, so a refresh shows the same filter.
    if ("type" in filters) setParams(filters.type ? { type: filters.type } : {}, { replace: true });
  }

  // These buttons disappear when clicked, so the focus moves to the list.
  function retry() {
    setQuery({ ...query });
    list.current?.focus();
  }
  function clearFilters() {
    change({ type: undefined, from: undefined, to: undefined });
    setControlsKey((k) => k + 1);
    list.current?.focus();
  }
  function onDeleted(transaction: Transaction) {
    setDeleted(transaction);
    // Gone from the list at once, which also closes its pop-up. The reload then fills the page and the count.
    setLoaded((l) => l && {
      ...l, data: { ...l.data, content: l.data.content.filter((t) => t.id !== transaction.id) },
    });
    retry();
  }

  const error = failed === query;
  const busy = !error && loaded?.query !== query;
  const total = loaded?.data.totalElements ?? 0;
  const filtered = !!(loaded?.query.type || loaded?.query.from || loaded?.query.to);

  let content: React.ReactNode;
  if (error) {
    content = (
      <Card className="items-start">
        <p role="alert" className="m-0 text-destructive">Couldn't load the transactions. Please try again.</p>
        <Button variant="outline" size="sm" onClick={retry}>Try again</Button>
      </Card>
    );
  } else if (!loaded || (busy && loaded.data.content.length === 0)) {
    content = (
      <div role="status" aria-label="Loading transactions" className="flex flex-col gap-2.5">
        {Array.from({ length: PAGE_SIZE }, (_, i) => <Skeleton key={i} className="h-[80px] rounded-card bg-card" />)}
      </div>
    );
  } else if (loaded.data.content.length > 0) {
    content = (
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {loaded.data.content.map((t) => <li key={t.id}><TransactionCard transaction={t} onDeleted={onDeleted} /></li>)}
      </ul>
    );
  } else if (filtered) {
    content = (
      <Card variant="dashed" className="items-start">
        <p className="m-0">No transactions match.</p>
        <Button variant="outline" size="sm" onClick={clearFilters}>Clear filters</Button>
      </Card>
    );
  } else {
    content = (
      <Card variant="dashed">
        No transactions yet. Approved top-ups, expenses, game fees, refunds and money paid back show up here.
      </Card>
    );
  }

  return (
    <AppScreen fill>
      <ScreenHeader title="Transactions" backTo={`/${teamId}/finance`} backLabel="Back to finance" action={<ProfileMenu />} />
      <ListControls
        key={controlsKey}
        options={MONEY_FILTERS}
        filter={query.type}
        onFilter={(type) => change({ type })}
        range={query}
        onRange={change}
      >
        <p aria-live="polite" className="m-0 text-sm leading-snug text-muted-foreground">
          {loaded && (
            <>
              <span className="block text-[15px] font-semibold text-foreground">{total} {total === 1 ? "transaction" : "transactions"}</span>
              {positionText(loaded)}
            </>
          )}
        </p>
      </ListControls>
      <div role="status" className="empty:hidden">
        {deleted && (
          <p className="m-0 rounded-tile bg-success-soft px-3.5 py-3 text-sm text-success">
            {deleted.expenseId != null ? "Expense" : "Payment"} deleted. {money(deleted.amount)} is back in {returnsTo(deleted)}.
          </p>
        )}
      </div>
      {/* The cards scroll in here, not the screen, so the page buttons stay in view. tabIndex lets the keyboard scroll it. */}
      <div
        ref={list}
        role="region"
        aria-label="Transactions"
        aria-busy={busy}
        tabIndex={0}
        className="min-h-40 flex-[1_1_0px] overflow-y-auto rounded-hero border border-border bg-muted p-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
      </div>
      <Pagination page={query.page} totalPages={loaded?.data.totalPages ?? 0} onChange={(page) => setQuery((q) => ({ ...q, page }))} label="Pages of transactions" />
    </AppScreen>
  );
}

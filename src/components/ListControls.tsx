import { useRef, useState } from "react";
import { ArrowDownUp, CalendarDays, Funnel, X } from "lucide-react";
import { formatDate } from "@/lib/games";
import { cn } from "@/lib/utils";
import { Button, Card, Field, Segmented, type SegmentedOption } from "@/ui";

/** Sort and dates (YYYY-MM-DD, inclusive) of a list. */
export interface ListRange {
  sort: "NEWEST" | "OLDEST";
  from?: string;
  to?: string;
}

// Typing a year by hand passes through 0002, 0020 and 0202 on the way to 2026: not a date to search for yet.
const finished = (date: string) => (date >= "1900" ? date : undefined);

function rangeText(from?: string, to?: string): string | null {
  if (from && to) return `${formatDate(from)} to ${formatDate(to)}`;
  if (from) return `From ${formatDate(from)}`;
  return to ? `Up to ${formatDate(to)}` : null;
}

function IconButton({ active, className, ...props }: React.ComponentProps<typeof Button> & { active: boolean }) {
  return (
    <Button
      variant="outline"
      size="icon"
      className={cn(
        "shrink-0 aria-expanded:border-foreground",
        active && "border-primary bg-primary text-primary-foreground hover:bg-primary-hover",
        className
      )}
      {...props}
    />
  );
}

/**
 * The top of Game history and Transactions: the summary, the date, sort and filter icons, their panels, and a tag
 * for each choice.
 */
export default function ListControls<T extends string>({
  options,
  filter,
  onFilter,
  range,
  onRange,
  children,
}: {
  /** The filter's choices. "All" is added in front. */
  options: SegmentedOption<T>[];
  /** Undefined for all. */
  filter: T | undefined;
  onFilter: (filter: T | undefined) => void;
  range: ListRange;
  onRange: (change: Partial<ListRange>) => void;
  /** The summary beside the icons. */
  children: React.ReactNode;
}) {
  const [panel, setPanel] = useState<"date" | "filter" | null>(null);
  // What the date fields say. `filters` only gets the dates once they make a range.
  const [dates, setDates] = useState({ from: "", to: "" });
  const dateButton = useRef<HTMLButtonElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);

  const choices: SegmentedOption<T | "ALL">[] = [{ value: "ALL", label: "All" }, ...options];
  const filterLabel = filter && options.find((o) => o.value === filter)?.label;
  const dateText = rangeText(range.from, range.to);
  const oldest = range.sort === "OLDEST";
  const backwards = (from?: string, to?: string) => !!from && !!to && to < from;

  function changeDates(next: { from: string; to: string }) {
    setDates(next);
    const from = finished(next.from);
    const to = finished(next.to);
    if (backwards(from, to) || (from === range.from && to === range.to)) return;
    onRange({ from, to });
  }

  const toggle = (name: "date" | "filter") => setPanel((p) => (p === name ? null : name));

  return (
    <>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        <IconButton
          ref={dateButton}
          active={!!dateText}
          aria-label={dateText ? `Date range: ${dateText}` : "Date range"}
          title="Date range"
          aria-expanded={panel === "date"}
          aria-controls={panel === "date" ? "list-dates" : undefined}
          onClick={() => toggle("date")}
        >
          <CalendarDays aria-hidden="true" />
        </IconButton>
        <IconButton
          active={oldest}
          aria-label={oldest ? "Sort: oldest first. Switch to newest first" : "Sort: newest first. Switch to oldest first"}
          title={oldest ? "Oldest first" : "Newest first"}
          onClick={() => onRange({ sort: oldest ? "NEWEST" : "OLDEST" })}
        >
          <ArrowDownUp aria-hidden="true" />
        </IconButton>
        <IconButton
          ref={filterButton}
          active={!!filterLabel}
          aria-label={filterLabel ? `Filter: ${filterLabel}` : "Filter"}
          title="Filter"
          aria-expanded={panel === "filter"}
          aria-controls={panel === "filter" ? "list-filter" : undefined}
          onClick={() => toggle("filter")}
        >
          <Funnel aria-hidden="true" />
        </IconButton>
      </div>

      {panel === "date" && (
        <Card id="list-dates" role="group" aria-label="Date range" className="gap-2 p-3">
          <div className="grid grid-cols-2 gap-2">
            <Field
              label="From"
              type="date"
              value={dates.from}
              onChange={(e) => changeDates({ ...dates, from: e.target.value })}
              containerClassName="min-w-0"
              className="px-2"
            />
            <Field
              label="To"
              type="date"
              value={dates.to}
              onChange={(e) => changeDates({ ...dates, to: e.target.value })}
              containerClassName="min-w-0"
              className="px-2"
            />
          </div>
          {backwards(finished(dates.from), finished(dates.to)) && (
            <p role="alert" className="m-0 text-[13px] font-medium text-destructive">The To date is before the From date.</p>
          )}
        </Card>
      )}
      {panel === "filter" && (
        <Card id="list-filter" className="p-3">
          <Segmented
            label="Show"
            options={choices}
            value={filter ?? "ALL"}
            onChange={(v) => onFilter(v === "ALL" ? undefined : v)}
          />
        </Card>
      )}

      {(filterLabel || dateText) && (
        <div className="flex flex-wrap gap-2">
          {filterLabel && (
            <Tag
              text={filterLabel}
              label={`Clear filter: ${filterLabel}`}
              onClear={() => { onFilter(undefined); filterButton.current?.focus(); }}
            />
          )}
          {dateText && (
            <Tag
              text={dateText}
              label={`Clear dates: ${dateText}`}
              onClear={() => {
                setDates({ from: "", to: "" });
                onRange({ from: undefined, to: undefined });
                dateButton.current?.focus();
              }}
            />
          )}
        </div>
      )}
    </>
  );
}

function Tag({ text, label, onClear }: { text: string; label: string; onClear: () => void }) {
  return (
    <Button variant="ghost" size="sm" aria-label={label} onClick={onClear} className="bg-neutral-soft px-3 text-[13px]">
      {text}
      <X aria-hidden="true" />
    </Button>
  );
}

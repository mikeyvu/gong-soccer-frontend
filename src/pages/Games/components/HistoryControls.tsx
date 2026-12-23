import { useRef, useState } from "react";
import { ArrowDownUp, CalendarDays, Funnel, X } from "lucide-react";
import { formatDate } from "@/lib/games";
import { cn } from "@/lib/utils";
import { Button, Card, Field, Segmented, type SegmentedOption } from "@/ui";
import type { GameHistoryOutcome, GameHistoryQuery } from "@/types";

export type HistoryFilters = Pick<GameHistoryQuery, "outcome" | "sort" | "from" | "to">;

type OutcomeChoice = "ALL" | GameHistoryOutcome;
const PLAYER_OPTIONS: SegmentedOption<OutcomeChoice>[] = [
  { value: "ALL", label: "All" },
  { value: "PLAYED", label: "Played" },
  { value: "NO_SHOW", label: "No show" },
];
const CAPTAIN_OPTIONS: SegmentedOption<OutcomeChoice>[] = [...PLAYER_OPTIONS, { value: "NOT_JOINED", label: "Didn't join" }];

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

/** The top of Game history: the summary, the date, sort and filter icons, their panels, and a tag for each choice. */
export default function HistoryControls({
  filters,
  onChange,
  isCaptain,
  children,
}: {
  filters: HistoryFilters;
  onChange: (change: Partial<HistoryFilters>) => void;
  isCaptain: boolean;
  /** The summary beside the icons. */
  children: React.ReactNode;
}) {
  const [panel, setPanel] = useState<"date" | "filter" | null>(null);
  // What the date fields say. `filters` only gets the dates once they make a range.
  const [dates, setDates] = useState({ from: "", to: "" });
  const dateButton = useRef<HTMLButtonElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);

  const options = isCaptain ? CAPTAIN_OPTIONS : PLAYER_OPTIONS;
  const outcomeLabel = filters.outcome && options.find((o) => o.value === filters.outcome)?.label;
  const range = rangeText(filters.from, filters.to);
  const oldest = filters.sort === "OLDEST";
  const backwards = (from?: string, to?: string) => !!from && !!to && to < from;

  function changeDates(next: { from: string; to: string }) {
    setDates(next);
    const from = finished(next.from);
    const to = finished(next.to);
    if (backwards(from, to) || (from === filters.from && to === filters.to)) return;
    onChange({ from, to });
  }

  const toggle = (name: "date" | "filter") => setPanel((p) => (p === name ? null : name));

  return (
    <>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        <IconButton
          ref={dateButton}
          active={!!range}
          aria-label={range ? `Date range: ${range}` : "Date range"}
          title="Date range"
          aria-expanded={panel === "date"}
          aria-controls={panel === "date" ? "history-dates" : undefined}
          onClick={() => toggle("date")}
        >
          <CalendarDays aria-hidden="true" />
        </IconButton>
        <IconButton
          active={oldest}
          aria-label={oldest ? "Sort: oldest first. Switch to newest first" : "Sort: newest first. Switch to oldest first"}
          title={oldest ? "Oldest first" : "Newest first"}
          onClick={() => onChange({ sort: oldest ? "NEWEST" : "OLDEST" })}
        >
          <ArrowDownUp aria-hidden="true" />
        </IconButton>
        <IconButton
          ref={filterButton}
          active={!!outcomeLabel}
          aria-label={outcomeLabel ? `Filter: ${outcomeLabel}` : "Filter"}
          title="Filter"
          aria-expanded={panel === "filter"}
          aria-controls={panel === "filter" ? "history-filter" : undefined}
          onClick={() => toggle("filter")}
        >
          <Funnel aria-hidden="true" />
        </IconButton>
      </div>

      {panel === "date" && (
        <Card id="history-dates" role="group" aria-label="Date range" className="gap-2 p-3">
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
        <Card id="history-filter" className="p-3">
          <Segmented
            label="Show"
            options={options}
            value={filters.outcome ?? "ALL"}
            onChange={(v) => onChange({ outcome: v === "ALL" ? undefined : v })}
          />
        </Card>
      )}

      {(outcomeLabel || range) && (
        <div className="flex flex-wrap gap-2">
          {outcomeLabel && (
            <Tag
              text={outcomeLabel}
              label={`Clear filter: ${outcomeLabel}`}
              onClear={() => { onChange({ outcome: undefined }); filterButton.current?.focus(); }}
            />
          )}
          {range && (
            <Tag
              text={range}
              label={`Clear dates: ${range}`}
              onClear={() => {
                setDates({ from: "", to: "" });
                onChange({ from: undefined, to: undefined });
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

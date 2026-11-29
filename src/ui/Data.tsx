import * as React from "react"

import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Display } from "./Typography"

/** A big number with a caption: games played, money spent. */
export function StatTile({
  value,
  label,
  onPitch = false,
}: {
  value: React.ReactNode
  label: React.ReactNode
  onPitch?: boolean
}) {
  return (
    <Card variant={onPitch ? "pitch" : "default"} className={cn("gap-1 py-4", onPitch && "rounded-card px-card")}>
      <Display as="p" className="text-[40px] leading-none">
        {value}
      </Display>
      <p className={cn("m-0 text-[13px]", onPitch ? "text-pitch-muted" : "text-muted-foreground")}>{label}</p>
    </Card>
  )
}

/**
 * Signed money for lists. Money in is green, money out is red, and the sign
 * is always shown so colour is never the only cue.
 */
export function Amount({
  value,
  format,
  signed = true,
  className,
}: {
  value: number
  /** Show "+" on positive values. Off for balances, where only debt is marked. */
  signed?: boolean
  /** Formats the absolute value, e.g. (n) => formatCurrency(n, "AUD"). */
  format: (n: number) => string
  className?: string
}) {
  const sign = value > 0 && signed ? "+" : value < 0 ? "−" : ""
  return (
    <span
      className={cn(
        "font-semibold tabular-nums",
        value > 0 && signed ? "text-success" : value < 0 ? "text-destructive" : "text-foreground",
        className
      )}
    >
      {sign}
      {format(Math.abs(value))}
    </span>
  )
}

export type SegmentedOption<T extends string> = { value: T; label: string }

/** Single-choice pill filter on shadcn ToggleGroup (All / Money in / Money out). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group. */
  label: string
}) {
  return (
    <ToggleGroup
      type="single"
      aria-label={label}
      value={value}
      // Radix sends "" when the active item is clicked again: keep one selected.
      onValueChange={(v) => v && onChange(v as T)}
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value}>
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

import * as React from "react"
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

export type ListRowProps = {
  /** IconTile, MemberAvatar, or a date tile. */
  leading?: React.ReactNode
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** Right side: amount, badge. Linked rows default to a chevron. */
  trailing?: React.ReactNode
  /** Router path: renders the whole row as a link. */
  to?: string
  onClick?: () => void
  /** "card": its own white card. "plain": a row inside a list Card, divided by lines. */
  variant?: "card" | "plain"
  className?: string
}

/** Rounded icon tile for ListRow's `leading`. */
export function IconTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-tile bg-background text-foreground [&_svg]:size-5",
        className
      )}
    >
      {children}
    </span>
  )
}

/** Leading visual + text + trailing content. Links to sub-screens and list items. */
export function ListRow({ leading, title, subtitle, trailing, to, onClick, variant = "card", className }: ListRowProps) {
  const interactive = Boolean(to || onClick)
  const classes = cn(
    "flex w-full items-center gap-3.5 text-left text-foreground no-underline",
    variant === "card"
      ? "rounded-card border border-border bg-card px-card py-4"
      : "border-b border-muted py-3 last:border-b-0",
    interactive &&
      "transition-transform duration-150 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    className
  )
  const content = (
    <>
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {subtitle && <span className="mt-0.5 block text-[13px] text-muted-foreground">{subtitle}</span>}
      </span>
      {trailing ?? (interactive ? <ChevronRight aria-hidden="true" className="size-5 shrink-0" /> : null)}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    )
  }
  return <div className={classes}>{content}</div>
}

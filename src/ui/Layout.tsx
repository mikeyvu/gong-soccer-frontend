import * as React from "react"
import { Link, NavLink } from "react-router-dom"
import { ChevronLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Display, Eyebrow } from "./Typography"

/**
 * Page frame: ground background, phone-width column, optional pinned footer
 * actions and bottom nav. Every screen renders inside one AppScreen.
 *
 * The same phone-width layout on every screen size (Mike, 2026-12-23). The page
 * itself scrolls; the footer and tab bar are sticky and take up their own space,
 * so they never cover the end of a long list.
 */
export function AppScreen({
  children,
  bottomNav,
  footer,
  className,
}: {
  children: React.ReactNode
  /** <BottomNav> on tab root screens only. */
  bottomNav?: React.ReactNode
  /** Actions pinned to the bottom of the screen (Continue, Publish game). */
  footer?: React.ReactNode
  className?: string
}) {
  return (
    <div className="min-h-dvh bg-background font-sans text-[15px] text-foreground">
      <div className="mx-auto flex min-h-dvh max-w-app flex-col">
        <main className={cn("flex flex-1 flex-col gap-3.5 px-gutter pb-6 pt-6", className)}>{children}</main>
        {footer && <div data-pinned-bottom="" className="sticky bottom-0 z-20 bg-background px-gutter pb-7 pt-3">{footer}</div>}
        {bottomNav}
      </div>
    </div>
  )
}

/**
 * Screen header. Pass `backTo` on sub-screens. Shared screens (game history,
 * top up) must pass the current role's home, never a hard-coded player route
 * (docs/build-notes.md).
 */
export function ScreenHeader({
  title,
  eyebrow,
  subtitle,
  backTo,
  backLabel = "Back",
  action,
  size,
}: {
  title: React.ReactNode
  /** Small label above the title (e.g. "Your team"). */
  eyebrow?: React.ReactNode
  /** Small line under the title. */
  subtitle?: React.ReactNode
  backTo?: string
  backLabel?: string
  /** Right-side control, e.g. a profile icon Button. */
  action?: React.ReactNode
  /** "md" for tab roots, "sm" (default with backTo) for sub-screens. */
  size?: "sm" | "md"
}) {
  return (
    <header className="flex items-center gap-3.5 pb-2">
      {backTo && (
        <Button variant="outline" size="icon" asChild>
          <Link to={backTo} aria-label={backLabel}>
            <ChevronLeft aria-hidden="true" />
          </Link>
        </Button>
      )}
      <div className="min-w-0 flex-1">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Display as="h1" size={size ?? (backTo ? "sm" : "md")}>
          {title}
        </Display>
        {subtitle && <p className="m-0 mt-0.5 text-[13px] text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

export type NavItem = {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  /** Match only the exact path (for the home tab). */
  end?: boolean
}

/** Bottom tab bar. The active tab gets a volt pill behind its icon. */
export function BottomNav({ items, label = "Sections" }: { items: NavItem[]; label?: string }) {
  return (
    <nav
      aria-label={label}
      data-pinned-bottom=""
      className="sticky bottom-0 z-20 grid border-t border-border bg-card px-2 pb-[max(22px,env(safe-area-inset-bottom))] pt-2"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map(({ to, label: itemLabel, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              "group flex h-14 flex-col items-center justify-center gap-1 text-xs no-underline focus-visible:outline-none",
              isActive ? "font-semibold text-foreground" : "font-medium text-muted-foreground hover:text-foreground"
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  "flex h-[30px] w-14 items-center justify-center rounded-full group-focus-visible:ring-2 group-focus-visible:ring-ring",
                  isActive && "bg-primary"
                )}
              >
                <Icon aria-hidden className="size-5" />
              </span>
              {itemLabel}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

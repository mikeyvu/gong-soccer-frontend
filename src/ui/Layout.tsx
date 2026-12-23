import * as React from "react"
import { Link, NavLink } from "react-router-dom"
import { ChevronLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Display, Eyebrow } from "./Typography"

/**
 * Page frame: ground background, content column, optional pinned footer
 * actions and tab bar. Every screen renders inside one AppScreen.
 *
 * The page itself scrolls. The footer and tab bar are sticky and take up their
 * own space, so they never cover the end of a long list.
 */
export function AppScreen({
  children,
  bottomNav,
  footer,
  width = "wide",
  className,
}: {
  children: React.ReactNode
  /** <BottomNav> on tab root screens only. From `lg` it shows as a side navigation. */
  bottomNav?: React.ReactNode
  /** Actions pinned to the bottom of the screen (Continue, Publish game). */
  footer?: React.ReactNode
  /** "wide" grows on tablets and computers. "narrow" keeps the phone column: forms and focused steps. */
  width?: "wide" | "narrow"
  className?: string
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background font-sans text-[15px] text-foreground lg:flex-row">
      <div
        className={cn(
          "mx-auto flex w-full min-w-0 max-w-app flex-1 flex-col",
          width === "wide" && "md:max-w-app-md lg:max-w-app-lg"
        )}
      >
        <main
          className={cn(
            "flex flex-1 flex-col gap-3.5 px-gutter pb-6 pt-6",
            // On a tall screen the submit button follows the form instead of sitting at the bottom.
            width === "narrow" && "md:flex-none",
            className
          )}
        >
          {children}
        </main>
        {footer && (
          <div data-pinned-bottom="" className="sticky bottom-0 z-20 bg-background px-gutter pb-7 pt-3">
            <div className="mx-auto w-full max-w-app">{footer}</div>
          </div>
        )}
      </div>
      {bottomNav}
    </div>
  )
}

/** Cards side by side: one column on phones, two from `md`. Add `xl:grid-cols-3` for short cards. */
export function CardGrid({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid grid-cols-1 gap-3.5 md:grid-cols-2", className)} {...props} />
}

/** Divided rows inside a list Card: one column on phones, two from `md`. */
export function RowGrid({ as: Tag = "div", children }: { as?: "div" | "ul"; children: React.ReactNode }) {
  return (
    <Tag
      className={cn(
        "m-0 grid list-none grid-cols-1 p-0 md:grid-cols-2 md:gap-x-8",
        // Rows drop the divider on the last one; with two columns the last line can hold two rows.
        "md:[&>*:nth-last-child(2):nth-child(odd)]:border-b-0"
      )}
    >
      {children}
    </Tag>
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

/**
 * Tab bar: at the bottom on phones and tablets, a side navigation on the left
 * from `lg`. The active tab gets a volt pill behind its icon.
 */
export function BottomNav({ items, label = "Sections" }: { items: NavItem[]; label?: string }) {
  return (
    <nav
      aria-label={label}
      data-pinned-bottom=""
      className={cn(
        "sticky bottom-0 z-20 mx-auto grid w-full max-w-app border-t border-border bg-card px-2 pb-[max(22px,env(safe-area-inset-bottom))] pt-2",
        // Tablets: the bar spans the screen, its tabs line up with the content column.
        "md:max-w-none md:px-[max(8px,calc(50%-360px))]",
        // Computers: full-height side navigation.
        "lg:bottom-auto lg:top-0 lg:order-first lg:mx-0 lg:flex lg:h-dvh lg:w-56 lg:shrink-0 lg:flex-col lg:gap-1 lg:overflow-y-auto lg:border-r lg:border-t-0 lg:px-3 lg:py-6"
      )}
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
              "lg:h-12 lg:shrink-0 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-full lg:px-2 lg:text-[15px] lg:hover:bg-muted",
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

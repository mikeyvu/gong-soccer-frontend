import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/**
 * The page numbers to show, zero-based: the first, the last and `middle` around the current one.
 * null is a gap. The amount stays the same on every page, so the buttons don't move about.
 */
function pageNumbers(page: number, total: number, middle: number): (number | null)[] {
  if (total <= middle + 2) return Array.from({ length: total }, (_, i) => i)
  const start = Math.min(Math.max(page - (middle - 1) / 2, 1), total - 1 - middle)
  const around = Array.from({ length: middle }, (_, i) => start + i)
  return [0, ...(start > 1 ? [null] : []), ...around, ...(start + middle < total - 1 ? [null] : []), total - 1]
}

/** Previous, next and page numbers. Renders nothing when there is only one page. */
export function Pagination({
  page,
  totalPages,
  onChange,
  label = "Pages",
}: {
  /** Zero-based, like the API. */
  page: number
  totalPages: number
  onChange: (page: number) => void
  label?: string
}) {
  if (totalPages < 2) return null

  // aria-disabled instead of disabled: reaching the last page with "Next" keeps the focus on it.
  const arrow = (target: number, name: string, icon: React.ReactNode) => {
    const off = target < 0 || target >= totalPages
    return (
      <Button
        variant="outline"
        size="icon"
        aria-label={name}
        aria-disabled={off || undefined}
        className="shrink-0 aria-disabled:cursor-default aria-disabled:opacity-40"
        onClick={() => { if (!off) onChange(target) }}
      >
        {icon}
      </Button>
    )
  }

  const numbers = (middle: number, className: string) => (
    <div className={cn("items-center sm:gap-1", className)}>
      {pageNumbers(page, totalPages, middle).map((n, i) =>
        n === null ? (
          <span key={`gap-${i}`} aria-hidden="true" className="w-3 text-center text-muted-foreground">…</span>
        ) : (
          <Button
            key={n}
            variant="ghost"
            size="icon"
            aria-label={`Page ${n + 1}`}
            aria-current={n === page ? "page" : undefined}
            className={cn(
              "border-transparent bg-transparent text-sm tabular-nums",
              n === page && "bg-secondary text-secondary-foreground hover:bg-secondary-hover"
            )}
            onClick={() => { if (n !== page) onChange(n) }}
          >
            {n + 1}
          </Button>
        )
      )}
    </div>
  )

  // Every button is 44px wide, so a 320px screen has room for three numbers and a 375px one for five.
  return (
    <nav aria-label={label} className="flex items-center justify-center sm:gap-1">
      {arrow(page - 1, "Previous page", <ChevronLeft aria-hidden="true" />)}
      {numbers(1, "flex min-[375px]:hidden")}
      {numbers(3, "hidden min-[375px]:flex")}
      {arrow(page + 1, "Next page", <ChevronRight aria-hidden="true" />)}
    </nav>
  )
}

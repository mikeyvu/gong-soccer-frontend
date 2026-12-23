import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

/** A titled part of a long list that opens and closes, with a count beside its title. */
export function ExpandableSection({
  title,
  count,
  defaultOpen = false,
  children,
}: {
  title: string
  /** Hidden while unknown (still loading, or failed). */
  count?: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  const id = React.useId()
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col">
      <h2 className="m-0">
        <button
          type="button"
          id={`${id}-title`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-11 w-full items-center gap-2 rounded-tile text-left text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {title}
          {count != null && <Badge variant="neutral" className="tabular-nums">{count}</Badge>}
          <ChevronDown
            aria-hidden="true"
            className={cn("ml-auto size-5 shrink-0 motion-safe:transition-transform motion-safe:duration-150", open && "rotate-180")}
          />
        </button>
      </h2>
      <div id={`${id}-panel`} hidden={!open}>
        <div className="flex flex-col gap-3.5 pt-2">{children}</div>
      </div>
    </section>
  )
}

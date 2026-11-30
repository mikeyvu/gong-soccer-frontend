import type * as React from "react"

import { cn } from "@/lib/utils"

/** Loading placeholder. Match the size of what it stands in for. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn("animate-pulse rounded-lg bg-muted", className)} {...props} />
}

export { Skeleton }

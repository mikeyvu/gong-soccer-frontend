import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const trackVariants = cva("relative h-1.5 w-full overflow-hidden rounded-full", {
  variants: {
    /** `onPitch` inside a pitch card. */
    tone: { default: "bg-muted", onPitch: "bg-pitch-line" },
  },
  defaultVariants: { tone: "default" },
})

/** Spots taken in a game. Give it an aria-label. */
function Progress({
  className,
  value,
  max = 100,
  tone,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & VariantProps<typeof trackVariants>) {
  const pct = max > 0 ? Math.min(100, Math.max(0, ((value ?? 0) / max) * 100)) : 0
  return (
    <ProgressPrimitive.Root data-slot="progress" value={value} max={max} className={cn(trackVariants({ tone }), className)} {...props}>
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn("h-full rounded-full transition-[width]", tone === "onPitch" ? "bg-primary" : "bg-pitch")}
        style={{ width: `${pct}%` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }

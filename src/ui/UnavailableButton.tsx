import { useEffect, useId, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/**
 * A button that looks disabled but still takes hover, focus and taps, so it can say why it's off.
 * It uses aria-disabled (not disabled): clicking only shows the reason in a tooltip, and screen
 * readers hear the reason as the button's description.
 */
export function UnavailableButton({
  reason,
  children,
  className,
  variant,
  align = "center",
}: {
  /** Why the action isn't available, e.g. "Your balance is not enough to register for this game". */
  reason: string
  children: React.ReactNode
  className?: string
  variant?: React.ComponentProps<typeof Button>["variant"]
  /** "end" for a button in the right half of a row, so the tooltip stays on the screen. */
  align?: "center" | "end"
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const wrap = useRef<HTMLSpanElement>(null)

  // A tap elsewhere or Escape closes it (hover and focus close themselves).
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <span
      ref={wrap}
      className="relative block w-full"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Button
        type="button"
        variant={variant}
        aria-disabled="true"
        aria-describedby={id}
        className={cn(
          "w-full cursor-not-allowed opacity-50 motion-safe:hover:translate-y-0 motion-safe:active:translate-y-0",
          className
        )}
        onClick={(e) => {
          e.preventDefault()
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {children}
      </Button>
      <span
        role="tooltip"
        id={id}
        className={cn(
          "pointer-events-none absolute bottom-full z-10 mb-2 w-max max-w-[260px] rounded-lg bg-secondary px-3 py-2 text-center text-[13px] font-medium text-secondary-foreground transition-opacity duration-150",
          align === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
          open ? "visible opacity-100" : "invisible opacity-0"
        )}
      >
        {reason}
      </span>
    </span>
  )
}

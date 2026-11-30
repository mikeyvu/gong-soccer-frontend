import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

export const displayVariants = cva("m-0 font-display font-bold uppercase tracking-[0.01em]", {
  variants: {
    size: {
      /** Card titles, game date in a list. */
      xs: "text-display-xs",
      /** Screen titles with a back button, team name. */
      sm: "text-display-sm",
      /** Tab root titles: Games, Finance, Team. */
      md: "text-display-md",
      /** Money and big numbers: balance, team fund. */
      lg: "text-display-lg",
      /** Onboarding headlines: Welcome back, You're on the team. */
      xl: "text-display-xl",
    },
  },
  defaultVariants: { size: "sm" },
})

type DisplayTag = "h1" | "h2" | "h3" | "p" | "span" | "div"

export type DisplayProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof displayVariants> & { as?: DisplayTag }

/** Condensed uppercase type for headings and numbers. Body copy stays Inter. */
export function Display({ as: Tag = "h2", size, className, ...props }: DisplayProps) {
  return <Tag className={cn(displayVariants({ size }), className)} {...props} />
}

export type EyebrowProps = React.HTMLAttributes<HTMLElement> & { as?: "p" | "span" | "h2" | "h3" | "div" }

/** Small muted label above a value or a group: "Your balance", "This season". */
export function Eyebrow({ as: Tag = "p", className, ...props }: EyebrowProps) {
  return <Tag className={cn("m-0 text-[13px] font-medium text-muted-foreground", className)} {...props} />
}

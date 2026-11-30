import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Gong Soccer: pill buttons, 52px by default, never under 44px (tap target).
// One `default` (volt) button per screen for the main action.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold select-none transition-[transform,background-color,color,border-color] duration-150 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** Main action: Register, Top up, Continue, Approve. */
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        /** Destructive: Cancel game. Pair with an AlertDialog confirm. */
        destructive: "border border-input bg-transparent text-destructive hover:bg-destructive-soft",
        /** Back, Withdraw, Decline, Edit. */
        outline: "border border-input bg-transparent text-foreground hover:bg-muted",
        /** Strong alternative when volt is already used nearby. */
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary-hover",
        ghost: "text-foreground hover:bg-muted",
        link: "h-auto px-0 text-foreground underline-offset-4 hover:underline motion-safe:hover:translate-y-0",
      },
      size: {
        default: "h-13 px-[22px] text-base",
        sm: "h-11 px-4 text-sm",
        lg: "h-14 px-7 text-base",
        /** Round 44px icon button: back, profile. Needs aria-label. */
        icon: "size-11 border border-border bg-card text-foreground hover:bg-muted [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

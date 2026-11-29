import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const cardVariants = cva("flex flex-col gap-3", {
  variants: {
    variant: {
      /** Default white card. */
      default: "rounded-card border border-border bg-card p-card text-card-foreground",
      /**
       * Deep green hero card: balance, team fund, game capacity. At most one
       * per screen; use text-pitch-muted for secondary text on it.
       */
      pitch: "rounded-hero bg-pitch p-[22px] text-pitch-foreground",
      /** Empty states. */
      dashed: "rounded-card border border-dashed border-input p-card text-muted-foreground",
    },
    /** Linked cards lift 2px on hover. Use with asChild + <Link>. */
    interactive: {
      true: "no-underline transition-transform duration-150 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      false: "",
    },
  },
  defaultVariants: { variant: "default", interactive: false },
})

function Card({
  className,
  variant,
  interactive,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div"
  return <Comp data-slot="card" className={cn(cardVariants({ variant, interactive }), className)} {...props} />
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex items-center justify-between gap-3", className)} {...props} />
}

/** Small label at the top of a card: "Next game", "Your balance". */
function CardTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 data-slot="card-title" className={cn("m-0 text-[13px] font-medium text-muted-foreground", className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("m-0 text-sm text-muted-foreground", className)} {...props} />
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("flex flex-col gap-1.5", className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center gap-2.5 pt-1", className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, cardVariants }

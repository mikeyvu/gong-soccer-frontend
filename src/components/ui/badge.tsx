import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Status pills. The words carry the meaning; colour only supports it.
const badgeVariants = cva(
  "inline-flex h-[26px] w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        /** Counts that need attention (pending requests). */
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        /** Confirmed, approved, played. */
        success: "bg-success-soft text-success",
        /** Wait list, pending. */
        warning: "bg-warning-soft text-warning",
        /** Declined, failed. */
        destructive: "bg-destructive-soft text-destructive",
        /** Cancelled, withdrew, inactive. */
        neutral: "bg-neutral-soft text-muted-foreground",
        outline: "border border-input text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }

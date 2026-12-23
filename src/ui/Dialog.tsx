import * as React from "react"

import { cn } from "@/lib/utils"
import { AlertDialogContent as BaseAlertDialogContent } from "@/components/ui/alert-dialog"

/**
 * shadcn AlertDialogContent, never taller than the screen. Put the header and
 * any details in <AlertDialogBody> and leave <AlertDialogFooter> outside it:
 * a long dialog then scrolls in the body while its buttons stay in view.
 */
export function AlertDialogContent({ className, ...props }: React.ComponentProps<typeof BaseAlertDialogContent>) {
  return (
    <BaseAlertDialogContent
      className={cn("flex max-h-[calc(100dvh-2rem)] flex-col overflow-y-auto", className)}
      {...props}
    />
  )
}

/** The part of a dialog that scrolls when it doesn't fit: everything above the buttons. */
export function AlertDialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain", className)} {...props} />
}

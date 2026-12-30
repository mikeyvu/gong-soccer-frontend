import * as React from "react"
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog"

import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { AlertDialogBody } from "./Dialog"

/**
 * Read-only details over a list. Built on the Radix alert dialog, the one dialog
 * package this app installs, plus the two things that make it an ordinary dialog:
 * the "dialog" role, and closing on a tap outside. Escape, the focus trap and
 * returning focus to the trigger come from Radix.
 *
 * To confirm something hard to undo, use AlertDialog instead.
 */
export function DetailsDialog({
  children,
  open: controlledOpen,
  onOpenChange,
}: {
  children: React.ReactNode
  /** Only needed when the screen decides when it may close, e.g. not while saving. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [ownOpen, setOwnOpen] = React.useState(false)
  const open = controlledOpen ?? ownOpen
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }
  return (
    <CloseContext.Provider value={() => setOpen(false)}>
      <AlertDialog open={open} onOpenChange={setOpen}>
        {children}
      </AlertDialog>
    </CloseContext.Provider>
  )
}

const CloseContext = React.createContext<() => void>(() => {})

/** Never taller than the screen: DetailsDialogBody scrolls and the close button stays in view. */
export function DetailsDialogContent({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Content>) {
  const close = React.useContext(CloseContext)
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay onClick={close} />
      <AlertDialogPrimitive.Content
        role="dialog"
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-app flex-col gap-4 rounded-t-hero bg-card p-6 pb-8 text-card-foreground duration-200",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
          "sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-hero sm:pb-6 sm:data-[state=closed]:slide-out-to-bottom-0 sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:zoom-in-95",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

export {
  AlertDialogTrigger as DetailsDialogTrigger,
  AlertDialogBody as DetailsDialogBody,
  AlertDialogTitle as DetailsDialogTitle,
  AlertDialogDescription as DetailsDialogDescription,
  AlertDialogCancel as DetailsDialogClose,
}

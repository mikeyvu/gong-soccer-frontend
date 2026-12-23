import * as React from "react"
import { Link } from "react-router-dom"
import { ChevronLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Display } from "./Typography"

/** The Gong Soccer wordmark: ring-and-dot mark plus the name. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <circle cx="14" cy="14" r="12" fill="none" stroke="hsl(var(--pitch))" strokeWidth="3" />
        <circle cx="14" cy="14" r="5" fill="hsl(var(--primary))" stroke="hsl(var(--pitch))" strokeWidth="2" />
      </svg>
      <span className="font-display text-[22px] font-bold uppercase tracking-[0.01em]">Gong Soccer</span>
    </div>
  )
}

/**
 * Frame for signed-out and onboarding screens (log in, sign up, verify,
 * complete profile): wordmark, big headline, intro line, then the form.
 * Stays a narrow column on every screen size.
 */
export function AuthScreen({
  title,
  intro,
  children,
  footer,
  backTo,
  backLabel = "Back",
}: {
  title: React.ReactNode
  intro?: React.ReactNode
  /** Steps inside a flow show a back button instead of the wordmark. */
  backTo?: string
  backLabel?: string
  children: React.ReactNode
  /** Under the form: switch between log in and sign up, terms. */
  footer?: React.ReactNode
}) {
  return (
    <div className="min-h-dvh bg-background font-sans text-[15px] text-foreground">
      <div className="mx-auto flex min-h-dvh max-w-app flex-col px-6 pb-7 pt-8 md:pt-16">
        {backTo ? (
          <Button variant="outline" size="icon" asChild className="-mt-2">
            <Link to={backTo} aria-label={backLabel}>
              <ChevronLeft aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <BrandMark />
        )}
        <Display as="h1" size="xl" className={backTo ? "mt-7" : "mt-11"}>
          {title}
        </Display>
        {intro && <p className="m-0 mt-2 text-muted-foreground">{intro}</p>}
        <div className="mt-7 flex flex-1 flex-col md:flex-none">{children}</div>
        {footer && <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>}
      </div>
    </div>
  )
}

/** Inline error or success message for a whole form. Announced to screen readers. */
export function FormMessage({ tone = "error", children }: { tone?: "error" | "success"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "m-0 rounded-lg px-4 py-3 text-sm font-medium",
        tone === "error" ? "bg-destructive-soft text-destructive" : "bg-success-soft text-success"
      )}
    >
      {children}
    </p>
  )
}

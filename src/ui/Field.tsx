import * as React from "react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type FieldProps = Omit<React.ComponentProps<typeof Input>, "prefix"> & {
  /** Visible label. Always shown: no placeholder-only fields. */
  label: string
  /** Help text under the field. */
  hint?: React.ReactNode
  /** Error under the field; also marks the input invalid. */
  error?: React.ReactNode
  /** Short fixed text inside the left edge, e.g. "$". */
  prefix?: string
  /** Hide the label visually but keep it for screen readers (search boxes). */
  hideLabel?: boolean
  containerClassName?: string
}

/** shadcn Label + Input + hint/error, wired together for accessibility. */
export function Field({ label, hint, error, prefix, hideLabel, id, className, containerClassName, ...props }: FieldProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined

  return (
    <div className={cn("flex flex-col gap-1.5", containerClassName)}>
      <Label htmlFor={inputId} className={cn(hideLabel && "sr-only")}>
        {label}
      </Label>
      <div className="relative">
        {prefix && (
          <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            {prefix}
          </span>
        )}
        <Input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
          className={cn(prefix && "pl-8", className)}
          {...props}
        />
      </div>
      {error ? (
        <p id={errorId} className="m-0 text-[13px] font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="m-0 text-[13px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

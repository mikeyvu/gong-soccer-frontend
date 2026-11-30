import * as React from "react"

import { Card } from "@/components/ui/card"
import { IconTile } from "./ListRow"

/**
 * Empty state for a screen whose backend isn't built yet. One sentence on
 * what will show here. Remove once every feature is live.
 */
export function ComingSoon({
  icon,
  title,
  children,
}: {
  /** lucide icon element, e.g. <CalendarDays /> */
  icon: React.ReactNode
  title: string
  /** One sentence: what will show here. */
  children: React.ReactNode
}) {
  return (
    <Card variant="dashed" className="items-start">
      <IconTile>{icon}</IconTile>
      <div>
        <p className="m-0 font-semibold text-foreground">{title}</p>
        <p className="m-0 mt-1 text-sm">{children}</p>
      </div>
    </Card>
  )
}

import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { ParticipantStatus } from "@/types"

/** Registration status for a game: dashboard, game cards, player lists. */
export function ParticipantStatusBadge({ status, slot }: { status: ParticipantStatus; slot?: number }) {
  switch (status) {
    case "registered":
      return (
        <Badge variant="success">
          <Check aria-hidden="true" strokeWidth={3} />
          Confirmed
        </Badge>
      )
    case "waitingList":
      return <Badge variant="warning">Wait list{slot != null ? ` · #${slot}` : ""}</Badge>
    case "cancelled":
      return <Badge variant="neutral">Cancelled</Badge>
    case "withdrew":
      return <Badge variant="neutral">Withdrew</Badge>
  }
}

/** Count pill for things waiting on the user, e.g. pending top-up requests. */
export function CountBadge({ count, label }: { count: number; label: string }) {
  return (
    <Badge aria-label={label} className="min-w-[26px] px-1.5 text-[13px] font-bold">
      {count}
    </Badge>
  )
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

const avatarSizes = { sm: "size-[30px] [&_[data-slot=avatar-fallback]]:text-[13px]", md: "size-10" } as const

/** shadcn Avatar with initials fallback. */
export function MemberAvatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string
  src?: string
  size?: keyof typeof avatarSizes
  className?: string
}) {
  return (
    <Avatar className={cn(avatarSizes[size], className)}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback aria-hidden="true">{initials(name) || "?"}</AvatarFallback>
    </Avatar>
  )
}

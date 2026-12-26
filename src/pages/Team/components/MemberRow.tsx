import { useRef, useState } from "react";
import { formatCurrency } from "@/lib/formatters";
import { resolveAssetUrl } from "@/lib/utils";
import { Amount, Badge, DetailsDialog, DetailsDialogTrigger, MemberAvatar } from "@/ui";
import MemberDialog from "./MemberDialog";
import type { Payback, TeamPlayer } from "@/types";

/**
 * One member in the member list: avatar, name (+ Captain badge), balance and fees on hold.
 * Tapping it opens their details, where the captain can pay them back. Render inside a list Card.
 */
export default function MemberRow({
  player,
  onPaidBack,
  focusNotice,
}: {
  player: TeamPlayer;
  onPaidBack: (payback: Payback, name: string) => void;
  /** Moves focus to the "paid back" message once the pop-up has closed. */
  focusNotice: () => void;
}) {
  const [open, setOpen] = useState(false);
  const saving = useRef(false);
  const recorded = useRef(false);
  // TODO: fall back to username once the backend has one; email for now
  const name = player.fullName || player.email;
  const isCaptain = player.role?.replace(/^ROLE_/, "") === "CAPTAIN";

  return (
    <DetailsDialog
      open={open}
      onOpenChange={(next) => {
        if (saving.current) return;
        if (next) recorded.current = false;
        setOpen(next);
      }}
    >
      <DetailsDialogTrigger className="flex w-full items-center gap-3.5 border-b border-muted py-3 text-left text-foreground last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <MemberAvatar name={name} src={player.avatarUrl ? resolveAssetUrl(player.avatarUrl) : undefined} />
        <span className="flex min-w-0 flex-1 items-center gap-1.5 font-semibold">
          <span className="truncate">{name}</span>
          {isCaptain && <Badge className="h-[22px] px-2 text-[11px]">Captain</Badge>}
        </span>
        <span className="flex shrink-0 flex-col items-end">
          <Amount value={player.balance} format={(n) => formatCurrency(n, "USD")} signed={false} />
          {!!player.heldAmount && (
            <span className="text-xs text-muted-foreground">{formatCurrency(player.heldAmount, "USD")} on hold</span>
          )}
        </span>
      </DetailsDialogTrigger>
      <MemberDialog
        userId={player.userId}
        name={name}
        avatarUrl={player.avatarUrl ? resolveAssetUrl(player.avatarUrl) : undefined}
        isCaptain={isCaptain}
        onSavingChange={(value) => { saving.current = value; }}
        onPaidBack={(payback) => {
          saving.current = false;
          recorded.current = true;
          setOpen(false);
          onPaidBack(payback, name);
        }}
        onCloseAutoFocus={(event) => {
          if (!recorded.current) return;
          event.preventDefault();
          focusNotice();
        }}
      />
    </DetailsDialog>
  );
}

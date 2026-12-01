import { formatCurrency } from "@/lib/formatters";
import { resolveAssetUrl } from "@/lib/utils";
import { Amount, Badge, ListRow, MemberAvatar } from "@/ui";
import type { TeamPlayer } from "@/types";

/** One member in the member list: avatar, name (+ Captain badge), balance. Render inside a list Card. */
export default function MemberRow({ player }: { player: TeamPlayer }) {
  // TODO: fall back to username once the backend has one; email for now
  const name = player.fullName || player.email;
  const isCaptain = player.role?.replace(/^ROLE_/, "") === "CAPTAIN";

  return (
    <ListRow
      variant="plain"
      leading={<MemberAvatar name={name} src={player.avatarUrl ? resolveAssetUrl(player.avatarUrl) : undefined} />}
      title={
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate">{name}</span>
          {isCaptain && <Badge className="h-[22px] px-2 text-[11px]">Captain</Badge>}
        </span>
      }
      trailing={<Amount value={player.balance} format={(n) => formatCurrency(n, "USD")} signed={false} />}
    />
  );
}

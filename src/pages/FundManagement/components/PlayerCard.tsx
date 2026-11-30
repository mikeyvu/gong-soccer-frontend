import { formatCurrency } from "@/lib/formatters";
import { resolveAssetUrl } from "@/lib/utils";
import { Amount, ListRow, MemberAvatar } from "@/ui";
import type { TeamPlayer } from "@/types";

/** One player in the members list: avatar, name, balance. Render inside a list Card. */
export default function PlayerCard({ player }: { player: TeamPlayer }) {
  // TODO: fall back to username once the backend has one; email for now
  const name = player.fullName || player.email;

  return (
    <ListRow
      variant="plain"
      leading={<MemberAvatar name={name} src={player.avatarUrl ? resolveAssetUrl(player.avatarUrl) : undefined} />}
      title={<span className="block truncate">{name}</span>}
      trailing={<Amount value={player.balance} format={(n) => formatCurrency(n, "USD")} signed={false} />}
    />
  );
}

import { History } from "lucide-react";
import { IconTile, ListRow } from "@/ui";

/** Opens Game history: on Home for players, on the Games tab for captains. */
export default function GameHistoryRow({ teamId }: { teamId: string }) {
  return (
    <ListRow
      to={`/${teamId}/history`}
      leading={<IconTile><History /></IconTile>}
      title="Game history"
      subtitle="Games you've played and what they cost"
    />
  );
}

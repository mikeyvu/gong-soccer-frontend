import { Card, Skeleton } from "@/ui";
import type { TeamInfo } from "@/types";

/** Team name and location, under the team ID card on the Team tab. */
export default function TeamDetailsCard({ team, loading }: { team: TeamInfo | null; loading?: boolean }) {
  if (loading) return <Skeleton className="h-[106px] rounded-card" />;
  // The ID card above already says it's unavailable; don't repeat it.
  if (!team) return null;

  return (
    <Card className="gap-0 py-1">
      <dl className="m-0">
        <div className="flex justify-between gap-3 border-b border-muted py-3">
          <dt className="text-[13px] text-muted-foreground">Name</dt>
          <dd className="m-0 min-w-0 truncate font-semibold">{team.name}</dd>
        </div>
        <div className="flex justify-between gap-3 py-3">
          <dt className="text-[13px] text-muted-foreground">Location</dt>
          <dd className="m-0 min-w-0 truncate font-semibold">{team.location}</dd>
        </div>
      </dl>
    </Card>
  );
}

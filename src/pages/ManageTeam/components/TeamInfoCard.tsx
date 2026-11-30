import { Badge, Card, CardHeader, CardTitle, Display, Skeleton } from "@/ui";
import { CopyCodeButton } from "@/pages/TeamSetup/components/JoinCode";
import type { TeamInfo } from "@/types";

/** T6: team details on Manage team. The page is captain-only, so players never see the join code. */
export default function TeamInfoCard({
  team,
  loading,
  error,
}: {
  team: TeamInfo | null;
  loading?: boolean;
  error?: boolean;
}) {
  return (
    <Card aria-busy={loading || undefined}>
      <CardHeader>
        <CardTitle className="text-[15px] font-semibold text-foreground">Team information</CardTitle>
        <Badge variant="success" className="h-[22px] text-[11px]">
          Captain only
        </Badge>
      </CardHeader>
      {loading ? (
        <div className="flex flex-col gap-3 py-1">
          <Skeleton className="h-6" />
          <Skeleton className="h-6" />
          <Skeleton className="h-11" />
        </div>
      ) : error || !team ? (
        <p className="m-0 text-sm text-muted-foreground">Team information is unavailable right now.</p>
      ) : (
        <>
          <dl className="m-0">
            <div className="flex justify-between gap-3 border-b border-muted py-3">
              <dt className="text-[13px] text-muted-foreground">Name</dt>
              <dd className="m-0 font-semibold">{team.name}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-muted py-3">
              <dt className="text-[13px] text-muted-foreground">Location</dt>
              <dd className="m-0 font-semibold">{team.location}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 pt-3">
              <div>
                <dt className="text-[13px] text-muted-foreground">Team ID</dt>
                <dd className="m-0">
                  <Display as="span" size="sm" className="tracking-[0.06em]">
                    {team.joinCode}
                  </Display>
                </dd>
              </div>
              <CopyCodeButton code={team.joinCode} />
            </div>
          </dl>
          <p className="m-0 text-[13px] text-muted-foreground">
            Share the team ID with players so they can join. Players can't see it.
          </p>
        </>
      )}
    </Card>
  );
}

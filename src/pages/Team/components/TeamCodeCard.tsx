import { Share2 } from "lucide-react";
import { CopyCodeButton } from "@/pages/TeamSetup/components/JoinCode";
import { Button, Card, CardTitle, Display, Skeleton } from "@/ui";
import type { TeamInfo } from "@/types";

/**
 * Pitch card on the Team tab: the team ID players type to join, with Share
 * (phone share sheet) or Copy where sharing isn't supported. The Team tab is
 * captain-only, so players never see the ID.
 */
export default function TeamCodeCard({
  team,
  loading,
  error,
}: {
  team: TeamInfo | null;
  loading?: boolean;
  error?: boolean;
}) {
  const canShare = typeof navigator !== "undefined" && !!navigator.share;

  return (
    <Card variant="pitch" aria-busy={loading || undefined}>
      <CardTitle className="font-normal text-pitch-muted">Invite players with this team ID</CardTitle>
      {loading ? (
        <Skeleton className="h-12 w-48 bg-pitch-line" />
      ) : error || !team ? (
        <div>
          <Display as="p" size="lg">—</Display>
          <p className="m-0 mt-1 text-[13px] text-pitch-muted">Unavailable right now</p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Display as="p" size="lg" className="tracking-[0.04em]">
            {team.joinCode}
          </Display>
          {canShare ? (
            <Button
              size="sm"
              onClick={() =>
                navigator
                  .share({
                    title: `Join ${team.name}`,
                    text: `Join ${team.name} on Gong Soccer with team ID ${team.joinCode}`,
                  })
                  .catch(() => {})
              }
            >
              <Share2 aria-hidden="true" />
              Share ID
            </Button>
          ) : (
            <CopyCodeButton code={team.joinCode} variant="default" />
          )}
        </div>
      )}
    </Card>
  );
}

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Package, Users } from "lucide-react";
import { getTeamInfo, getTeamPlayers } from "@/services/teamService";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import ProfileMenu from "@/components/ProfileMenu";
import { AppScreen, CardGrid, IconTile, ListRow, ScreenHeader } from "@/ui";
import TeamCodeCard from "./components/TeamCodeCard";
import TeamDetailsCard from "./components/TeamDetailsCard";
import type { TeamInfo } from "@/types";

/** Team tab (mockup 16): team ID to invite players, team details, members, equipment. */
export default function TeamPage() {
  const { teamId } = useParams<{ teamId: string }>();

  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getTeamInfo()
      .then((data) => { if (!cancelled) setTeam(data); })
      .catch(() => { if (!cancelled) setTeamError(true); })
      .finally(() => { if (!cancelled) setTeamLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const [memberCount, setMemberCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getTeamPlayers()
      .then((data) => { if (!cancelled) setMemberCount(data.length); })
      .catch(() => { if (!cancelled) setMemberCount(null); });
    return () => { cancelled = true; };
  }, []);

  return (
    <AppScreen bottomNav={<CaptainBottomNav />}>
      <ScreenHeader title="Team" action={<ProfileMenu />} />

      <CardGrid>
        <TeamCodeCard team={team} loading={teamLoading} error={teamError} />
        <TeamDetailsCard team={team} loading={teamLoading} />

        <ListRow
          to={`/${teamId}/team/members`}
          leading={
            <IconTile>
              <Users />
            </IconTile>
          }
          title="Member list"
          subtitle={
            memberCount === null ? "Names and balances" : `${memberCount} ${memberCount === 1 ? "member" : "members"}`
          }
        />

        <ListRow
          to={`/${teamId}/team/equipment`}
          leading={
            <IconTile>
              <Package />
            </IconTile>
          }
          title="Equipment"
          subtitle="Coming soon"
        />
      </CardGrid>
    </AppScreen>
  );
}

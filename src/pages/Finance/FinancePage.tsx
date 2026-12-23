import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowUpRight, ListOrdered } from "lucide-react";
import { getTeamFundBalance } from "@/services/teamService";
import { getPendingTopUps } from "@/services/topUpService";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import ProfileMenu from "@/components/ProfileMenu";
import { AppScreen, CardGrid, CountBadge, IconTile, ListRow, ScreenHeader } from "@/ui";
import TeamFundCard from "./components/TeamFundCard";
import type { TeamFundBalance } from "@/types";

/** Finance tab (mockup 13): team fund, link to top-up requests, link to transactions. */
export default function FinancePage() {
  const { teamId } = useParams<{ teamId: string }>();

  const [fund, setFund] = useState<TeamFundBalance | null>(null);
  const [fundLoading, setFundLoading] = useState(true);
  const [fundError, setFundError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getTeamFundBalance()
      .then((data) => { if (!cancelled) setFund(data); })
      .catch(() => { if (!cancelled) setFundError(true); })
      .finally(() => { if (!cancelled) setFundLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Only the count is needed here: ask for one item and read the total.
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getPendingTopUps(0, 1)
      .then((data) => { if (!cancelled) setPendingCount(data.totalElements); })
      .catch(() => { if (!cancelled) setPendingCount(null); });
    return () => { cancelled = true; };
  }, []);

  return (
    <AppScreen bottomNav={<CaptainBottomNav />}>
      <ScreenHeader title="Finance" action={<ProfileMenu />} />

      <TeamFundCard
        amount={fund?.fundBalance ?? null}
        monthIn={fund?.monthIn}
        monthOut={fund?.monthOut}
        loading={fundLoading}
        error={fundError}
      />

      <CardGrid>
        <ListRow
          to={`/${teamId}/finance/top-ups`}
          leading={
            <IconTile>
              <ArrowUpRight />
            </IconTile>
          }
          title="Top-up requests"
          subtitle="Check the bank, then approve"
          trailing={
            pendingCount ? <CountBadge count={pendingCount} label={`${pendingCount} waiting`} /> : undefined
          }
        />

        <ListRow
          to={`/${teamId}/finance/transactions`}
          leading={
            <IconTile>
              <ListOrdered />
            </IconTile>
          }
          title="Transaction history"
          subtitle="Coming soon"
        />
      </CardGrid>
    </AppScreen>
  );
}

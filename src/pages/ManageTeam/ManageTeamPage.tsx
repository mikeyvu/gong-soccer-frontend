import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Wallet } from "lucide-react";
import { getTeamFundBalance } from "@/services/teamService";
import { AppScreen, IconTile, ListRow, ScreenHeader } from "@/ui";
import TeamFundCard from "./components/TeamFundCard";

export default function ManageTeamPage() {
  const { teamId } = useParams<{ teamId: string }>();

  const [fundBalance, setFundBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getTeamFundBalance()
      .then((data) => { if (!cancelled) setFundBalance(data.fundBalance); })
      .catch(() => { if (!cancelled) setError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <AppScreen>
      <ScreenHeader title="Manage team" backTo={`/${teamId}/dashboard`} backLabel="Back to dashboard" />

      <TeamFundCard amount={fundBalance} loading={loading} error={error} />

      <ListRow
        to={`/${teamId}/manage/fund`}
        leading={
          <IconTile>
            <Wallet />
          </IconTile>
        }
        title="Fund management"
        subtitle="Approve top-ups and see player balances"
      />
    </AppScreen>
  );
}

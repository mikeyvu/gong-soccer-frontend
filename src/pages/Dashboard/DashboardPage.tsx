import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import TeamSwitcher from "@/components/TeamSwitcher";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import ProfileMenu from "@/components/ProfileMenu";
import { AppScreen } from "@/ui";
import BalanceCard from "./components/BalanceCard";
import NextGameSection from "./components/NextGameSection";
import { features } from "@/lib/features";
import { useRole } from "@/hooks/useRole";
import { getUserBalance } from "@/services/profileService";

export default function DashboardPage() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const { isCaptain } = useRole();

  const activeTeamId = auth.workspace?.activeMembership.teamId;

  const [balance, setBalance] = useState<number | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getUserBalance()
      .then((data) => { if (!cancelled) setBalance(data.balance); })
      .catch(() => { if (!cancelled) setBalance(null); })
      .finally(() => { if (!cancelled) setBalanceLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <AppScreen bottomNav={<CaptainBottomNav />}>
      <header className="flex items-center justify-between gap-3 pb-2">
        <TeamSwitcher />
        <ProfileMenu />
      </header>

      {/* From md: the next game on the right, everything else on the left. The last row takes the spare height. */}
      <div className="flex flex-col gap-3.5 md:grid md:grid-cols-2 md:grid-rows-[auto_auto_auto_1fr] md:items-start">
        <BalanceCard
          amount={balance}
          loading={balanceLoading}
          onTopUp={() => activeTeamId && navigate(`/${activeTeamId}/top-up`)}
        />

        {features.games && activeTeamId && (
          <NextGameSection teamId={activeTeamId} isCaptain={isCaptain} balance={balance} onBalanceChange={setBalance} />
        )}
      </div>
    </AppScreen>
  );
}

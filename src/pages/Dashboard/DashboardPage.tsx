import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import TeamSwitcher from "@/components/TeamSwitcher";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import {
  AppScreen,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  MemberAvatar,
} from "@/ui";
import BalanceCard from "./components/BalanceCard";
import NextGameSection from "./components/NextGameSection";
import { features } from "@/lib/features";
import { useRole } from "@/hooks/useRole";
import { getUserBalance } from "@/services/profileService";
import { resolveAssetUrl } from "@/lib/utils";

function ProfileMenu({ name, avatarUrl, onLogout }: { name: string; avatarUrl?: string; onLogout: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Profile menu"
        className="flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <MemberAvatar name={name || "?"} src={avatarUrl} className="size-11" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate text-foreground">{name || "Account"}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* TODO: Profile and Settings screens don't exist yet */}
        <DropdownMenuItem disabled>Profile</DropdownMenuItem>
        <DropdownMenuItem disabled>Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onLogout}>
          <LogOut aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function DashboardPage() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const { isCaptain } = useRole();

  const fullName = auth.user?.fullName ?? "";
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
        <ProfileMenu name={fullName} avatarUrl={auth.user?.avatarUrl ? resolveAssetUrl(auth.user.avatarUrl) : undefined} onLogout={logout} />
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

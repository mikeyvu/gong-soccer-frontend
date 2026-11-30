import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import TeamSwitcher from "@/components/TeamSwitcher";
import RoleGate from "@/components/RoleGate";
import {
  AppScreen,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconTile,
  ListRow,
  MemberAvatar,
} from "@/ui";
import BalanceCard from "./components/BalanceCard";
// TODO: re-enable once Balance Card is done
// import NextGameCard from "./components/NextGameCard";
// import GameHistoryCard from "./components/GameHistoryCard";
// import { mockNextGame, mockGameHistory } from "@/mocks/dashboardMocks";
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
    <AppScreen>
      <header className="flex items-center justify-between gap-3 pb-2">
        <TeamSwitcher />
        <ProfileMenu name={fullName} avatarUrl={auth.user?.avatarUrl ? resolveAssetUrl(auth.user.avatarUrl) : undefined} onLogout={logout} />
      </header>

      <BalanceCard
        amount={balance}
        loading={balanceLoading}
        onTopUp={() => activeTeamId && navigate(`/${activeTeamId}/top-up`)}
      />

      {/* TODO: re-enable once Balance Card is done
      <NextGameCard game={mockNextGame} />
      <GameHistoryCard games={mockGameHistory} />
      */}

      <RoleGate minRole="CAPTAIN">
        <ListRow
          to={`/${activeTeamId}/manage`}
          leading={
            <IconTile>
              <Shield />
            </IconTile>
          }
          title="Manage team"
          subtitle="Team fund, top-up requests and players"
        />
      </RoleGate>
    </AppScreen>
  );
}

import { useParams } from "react-router-dom";
import { CalendarDays, Home, Shield, Wallet } from "lucide-react";
import { useRole } from "@/hooks/useRole";
import { BottomNav, type NavItem } from "@/ui";

function captainNavItems(teamId: string): NavItem[] {
  return [
    { to: `/${teamId}/dashboard`, label: "Home", icon: Home, end: true },
    { to: `/${teamId}/games`, label: "Games", icon: CalendarDays },
    { to: `/${teamId}/finance`, label: "Finance", icon: Wallet },
    { to: `/${teamId}/team`, label: "Team", icon: Shield },
  ];
}

/**
 * Captain tab bar (Home / Games / Finance / Team). Pass it to AppScreen's
 * `bottomNav` on tab roots only. Renders nothing for players.
 */
export default function CaptainBottomNav() {
  const { teamId } = useParams<{ teamId: string }>();
  const { isCaptain } = useRole();
  if (!teamId || !isCaptain) return null;
  return <BottomNav label="Captain sections" items={captainNavItems(teamId)} />;
}

import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  Badge,
  Display,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Eyebrow,
} from "@/ui";
import type { Role } from "@/types";

const ROLE_LABEL: Record<Role, string> = { CAPTAIN: "Captain", PLAYER: "Player", SPECTATOR: "Spectator" };

/**
 * Page title for team screens: "Your team" + team name + role.
 * With more than one team, the name opens a menu to switch teams.
 */
export default function TeamSwitcher() {
  const { auth, switchTeam } = useAuth();
  const navigate = useNavigate();

  const workspace = auth.workspace;
  if (!workspace) return null;

  const { memberships, activeMembership } = workspace;
  const multi = memberships.length > 1;

  function handleSelect(teamId: string) {
    switchTeam(teamId);
    navigate(`/${teamId}/dashboard`);
  }

  const title = (
    <span className="flex items-center gap-2">
      <Display as="span" size="sm" className="truncate">
        {activeMembership.teamName}
      </Display>
      {multi && <ChevronDown aria-hidden="true" className="size-5 shrink-0" />}
    </span>
  );

  return (
    <div className="min-w-0">
      <Eyebrow className="flex items-center gap-2">
        Your team
        {activeMembership.role !== "PLAYER" && (
          <Badge variant={activeMembership.role === "CAPTAIN" ? "success" : "neutral"} className="h-[22px] text-[11px]">
            {ROLE_LABEL[activeMembership.role]}
          </Badge>
        )}
      </Eyebrow>
      {multi ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Switch team. Current team: ${activeMembership.teamName}`}
            className="-mx-1 flex min-h-11 max-w-full items-center rounded-lg px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {title}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel>Your teams</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={activeMembership.teamId} onValueChange={handleSelect}>
              {memberships.map((m) => (
                <DropdownMenuRadioItem key={m.teamId} value={m.teamId}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{m.teamName}</span>
                    <span className="block text-[13px] text-muted-foreground">{ROLE_LABEL[m.role]}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <h1 className="m-0">{title}</h1>
      )}
    </div>
  );
}

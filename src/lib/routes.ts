import type { AuthState } from "@/types";

export const TEAM_SETUP_PATH = "/team-setup";

/**
 * Where a signed-in user belongs: profile first, then a team, then the
 * active team's dashboard (which serves both players and captains).
 */
export function homePath(auth: Pick<AuthState, "hasProfile" | "workspace">): string {
  if (!auth.hasProfile) return "/complete-profile";
  const teamId = auth.workspace?.activeMembership.teamId;
  return teamId ? `/${teamId}/dashboard` : TEAM_SETUP_PATH;
}

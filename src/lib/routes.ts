import type { AuthState, Role } from "@/types";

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

/** Each role's home screen inside a team. Both use the shared dashboard today. */
const ROLE_HOME: Record<Role, string> = {
  CAPTAIN: "dashboard",
  PLAYER: "dashboard",
  SPECTATOR: "dashboard",
};

/**
 * Back target for screens shared by every role (Top up). Game history sends captains to Games instead.
 * Never hard-code a player route there (docs/build-notes.md).
 */
export function roleHomePath(teamId: string, role: Role | undefined): string {
  return `/${teamId}/${ROLE_HOME[role ?? "PLAYER"]}`;
}

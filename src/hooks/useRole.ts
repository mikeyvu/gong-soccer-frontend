import { useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { hasRole as checkRole } from "@/lib/rbac";
import type { Role } from "@/types";

interface UseRoleResult {
  role: Role | undefined;
  hasRole: (minRole: Role) => boolean;
  isCaptain: boolean;
}

/** The user's role in the team in the URL, or in the active team when the route has none. */
export function useRole(): UseRoleResult {
  const { auth } = useAuth();
  const { teamId } = useParams<{ teamId: string }>();
  const workspace = auth.workspace;
  const role = teamId
    ? workspace?.memberships.find((m) => m.teamId === teamId)?.role
    : workspace?.activeMembership.role;
  return {
    role,
    hasRole: (minRole: Role) => checkRole(role, minRole),
    isCaptain: role === "CAPTAIN",
  };
}

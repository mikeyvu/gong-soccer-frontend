import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { hasRole } from "@/lib/rbac";
import { homePath, TEAM_SETUP_PATH } from "@/lib/routes";
import type { Role } from "@/types";

interface Props {
  children: React.ReactNode;
  requireProfile?: boolean;
  minRole?: Role;
}

export default function ProtectedRoute({ children, requireProfile = true, minRole }: Props) {
  const { auth } = useAuth();
  const { teamId } = useParams<{ teamId: string }>();

  if (!auth.token) {
    return <Navigate to="/auth" replace />;
  }

  if (requireProfile && !auth.hasProfile) {
    return <Navigate to="/complete-profile" replace />;
  }

  if (!requireProfile && auth.hasProfile) {
    return <Navigate to={homePath(auth)} replace />;
  }

  const memberships = auth.workspace?.memberships ?? [];

  // Team pages need a team: users without one create or join one first.
  if (teamId && memberships.length === 0) {
    return <Navigate to={TEAM_SETUP_PATH} replace />;
  }

  const membership = teamId ? memberships.find((m) => m.teamId === teamId) : auth.workspace?.activeMembership;

  if (teamId && !membership) {
    return <Navigate to={homePath(auth)} replace />;
  }

  // Check the role in the team in the URL, not the active team's role.
  if (minRole && !hasRole(membership?.role, minRole)) {
    return <Navigate to={homePath(auth)} replace />;
  }

  return <>{children}</>;
}

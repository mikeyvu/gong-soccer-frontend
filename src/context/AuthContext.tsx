import { createContext, useContext, useEffect, useState } from "react";
import type { AuthState, UserProfile, ActiveWorkspaceState, LoginResponse, ApiTeamMembership, TeamMembership, Role } from "@/types";
import { setTokenGetter, setUnauthorizedHandler } from "@/shared/services/api";
import { markSessionExpired } from "@/lib/session";
import { getUserProfile } from "@/services/profileService";

function toTeamMembership(membership: ApiTeamMembership): TeamMembership {
  return {
    teamId: String(membership.team.id),
    teamName: membership.team.name,
    role: membership.role.replace(/^ROLE_/, "") as Role,
  };
}

const TOKEN_KEY = 'gong_token';
const USER_KEY = 'gong_user';
const WORKSPACE_KEY = 'gong_workspace';
const HAS_PROFILE_KEY = 'gong_has_profile';

interface AuthContextValue {
  auth: AuthState;
  login: (payload: LoginResponse) => AuthState;
  logout: () => void;
  switchTeam: (teamId: string) => void;
  setProfileComplete: (user: UserProfile) => void;
  /** Add a team the user just created or joined and make it the active team. */
  addMembership: (membership: ApiTeamMembership) => TeamMembership;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    const rawWorkspace = localStorage.getItem(WORKSPACE_KEY);
    return {
      token,
      user: rawUser ? (JSON.parse(rawUser) as UserProfile) : null,
      workspace: rawWorkspace ? (JSON.parse(rawWorkspace) as ActiveWorkspaceState) : null,
      hasProfile: localStorage.getItem(HAS_PROFILE_KEY) === 'true',
    };
  });

  // Keep the token getter in sync with current state via closure ref
  setTokenGetter(() => auth.token);
  // 401 on a signed-in request: the session expired. Sign out; ProtectedRoute then sends the user to /auth.
  setUnauthorizedHandler(() => {
    markSessionExpired();
    logout();
  });

  // People signed in before login sent the name and photo: ask once and store the answer. A stored
  // null means "no name on the account", so it isn't asked again. If it fails, the avatar keeps its fallback.
  const { token, hasProfile, user } = auth;
  useEffect(() => {
    if (!token || !hasProfile || user?.fullName !== undefined) return;
    let off = false;
    getUserProfile()
      .then((p) => {
        if (off) return;
        const updated: UserProfile = {
          ...user,
          id: String(p.id),
          email: p.email,
          fullName: p.fullName ?? null,
          avatarUrl: p.avatarUrl ?? null,
        };
        localStorage.setItem(USER_KEY, JSON.stringify(updated));
        setAuth((prev) => ({ ...prev, user: updated }));
      })
      .catch(() => { /* keep the fallback */ });
    return () => { off = true; };
  }, [token, hasProfile, user]);

  function login(payload: LoginResponse): AuthState {
    // Fall back to cached profile/workspace info if the backend omits
    // hasProfile/user/memberships on a given response.
    const hasProfile = payload.hasProfile ?? true;
    const user = payload.user !== undefined ? payload.user : auth.user;
    const workspace: ActiveWorkspaceState | null =
      payload.memberships && payload.memberships.length > 0
        ? (() => {
            const memberships = payload.memberships!.map(toTeamMembership);
            return { memberships, activeMembership: memberships[0] };
          })()
        : auth.workspace;

    localStorage.setItem(TOKEN_KEY, payload.token);
    localStorage.setItem(HAS_PROFILE_KEY, String(hasProfile));
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (workspace) localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));

    const nextAuth: AuthState = { token: payload.token, user, workspace, hasProfile };
    setAuth(nextAuth);
    return nextAuth;
  }

  function logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(WORKSPACE_KEY);
    localStorage.removeItem(HAS_PROFILE_KEY);
    setAuth({ token: null, user: null, workspace: null, hasProfile: false });
  }

  function switchTeam(teamId: string): void {
    if (!auth.workspace) return;
    const found = auth.workspace.memberships.find((m) => m.teamId === teamId);
    if (!found) return;
    const updated: ActiveWorkspaceState = { ...auth.workspace, activeMembership: found };
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify(updated));
    setAuth((prev) => ({ ...prev, workspace: updated }));
  }

  function setProfileComplete(user: UserProfile): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(HAS_PROFILE_KEY, 'true');
    setAuth((prev) => ({ ...prev, user, hasProfile: true }));
  }

  function addMembership(membership: ApiTeamMembership): TeamMembership {
    const added = toTeamMembership(membership);
    const others = (auth.workspace?.memberships ?? []).filter((m) => m.teamId !== added.teamId);
    const updated: ActiveWorkspaceState = { memberships: [...others, added], activeMembership: added };
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify(updated));
    setAuth((prev) => ({ ...prev, workspace: updated }));
    return added;
  }

  return (
    <AuthContext.Provider value={{ auth, login, logout, switchTeam, setProfileComplete, addMembership }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

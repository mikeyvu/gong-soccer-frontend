export type Role = 'CAPTAIN' | 'PLAYER' | 'SPECTATOR';

export interface TeamMembership {
  teamId: string;
  teamName: string;
  role: Role;
  logoUrl?: string;
}

// Shape actually returned by the backend for each membership entry.
export interface ApiTeamMembership {
  team: { id: number; name: string };
  role: string;
}

// Team details a captain can see, including the code players use to join.
// Shape expected from POST /api/teams and GET /api/captain/team (planned, not built on the backend yet).
export interface TeamInfo {
  id: number;
  name: string;
  location: string;
  // Random join code, e.g. "GS-7K4Q". Never the database id, which is guessable.
  joinCode: string;
}

// Shape expected from POST /api/teams (planned): the new team, with the creator as captain.
export interface CreateTeamResponse {
  team: TeamInfo;
  role: string;
}

// Shape expected from POST /api/teams/join (planned): the team joined and the player's role.
export interface JoinTeamResponse {
  team: { id: number; name: string; location?: string };
  role: string;
}

export interface ActiveWorkspaceState {
  memberships: TeamMembership[];
  activeMembership: TeamMembership;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  avatarUrl?: string;
}

export interface AuthState {
  user: UserProfile | null;
  token: string | null;
  workspace: ActiveWorkspaceState | null;
  hasProfile: boolean;
}

export interface LoginResponse {
  token: string;
  hasProfile?: boolean;
  user?: UserProfile | null;
  memberships?: ApiTeamMembership[];
}

export type GameStatus = 'upcoming' | 'past' | 'cancelled';
export type ParticipantStatus = 'waitingList' | 'registered' | 'cancelled';

export interface Game {
  id: string;
  title: string;
  dateTime: string;
  venue: string;
  status: GameStatus;
  participantStatus: ParticipantStatus;
  participantSlot?: number;
}

export interface FinanceBalance {
  amount: number;
  currency: string;
  description: string;
}

// Shape returned by GET /api/user/balance
export interface UserBalance {
  userId: number;
  balance: number;
}

// Shape expected from GET /api/captain/team/fund-balance (planned, not built on the backend yet)
export interface TeamFundBalance {
  teamId: number;
  fundBalance: number;
  // Totals for the current calendar month, both positive. Optional: the Finance tab hides the row when missing.
  monthIn?: number;
  monthOut?: number;
}

// Shape returned by GET /api/captain/team/players (includes the captain)
export interface TeamPlayer {
  userId: number;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  balance: number;
  // Optional until the backend sends it; may carry a ROLE_ prefix. The member list shows a Captain badge.
  role?: string;
}

export type TopUpStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

// Shape returned by POST/GET /api/user/top-ups
export interface TopUpRequest {
  id: number;
  amount: number;
  status: TopUpStatus;
  createdAt: string;
}

// Shape returned by GET /api/captain/top-ups and POST /api/captain/top-ups/{id}/approve|reject
export interface CaptainTopUpRequest {
  id: number;
  userId: number;
  userEmail: string;
  // Optional until the backend sends them. Name falls back to the email; the reference is hidden when missing.
  userFullName?: string | null;
  reference?: string | null;
  amount: number;
  status: TopUpStatus;
  createdAt: string;
  reviewedAt: string | null;
}

// Paginated list shape returned by the backend (zero-based page)
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface GameHistoryEntry {
  id: string;
  title: string;
  date: string;
  venue: string;
  result: string;
}

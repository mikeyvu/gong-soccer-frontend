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
  /** null: no name on the account. Missing: signed in before login sent it (AuthContext then asks once). */
  fullName?: string | null;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  avatarUrl?: string | null;
}

// GET /api/user/profile
export interface UserProfileSummary {
  id: number;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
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

// Registration status shown on badges (dashboard, game cards, player lists).
export type ParticipantStatus = 'waitingList' | 'registered' | 'cancelled' | 'withdrew';

// ---- Games (phases 3-5). Shapes agreed with the backend: docs/backend-api-requirements.md, section 6.

export type GameState = 'SCHEDULED' | 'CANCELLED' | 'PLAYED';
/** The caller's own place in a game. Captains can register too. */
export type MyGameStatus = 'NONE' | 'REGISTERED' | 'WAITLISTED' | 'WITHDRAWN';
/** The caller's fee for a game: nothing held, held until the captain confirms who played, or settled. */
export type FeeStatus = 'NONE' | 'PENDING' | 'FINAL';
/** Set on each player once the captain confirms who played. */
export type Attendance = 'PLAYED' | 'NO_SHOW';

// One game in a list: GET /api/games?status=UPCOMING|CANCELLED|PLAYED
export interface TeamGame {
  id: number;
  startsAt: string;
  location: string;
  maxPlayers: number;
  fee: number;
  status: GameState;
  registeredCount: number;
  waitlistCount: number;
  myStatus: MyGameStatus;
  myWaitlistPosition: number | null;
  myFeeStatus: FeeStatus;
  /** When the captain confirmed the players. A PLAYED game with null still needs confirming. */
  confirmedAt: string | null;
  /** How many people played. null until the captain confirms; missing on older backends. */
  playedCount?: number | null;
}

export interface GamePlayer {
  userId: number;
  fullName: string | null;
  email?: string;
  avatarUrl: string | null;
  registeredAt: string;
  /** null until the captain confirms the players. */
  attendance: Attendance | null;
}

export interface GameWaitlistEntry {
  userId: number;
  fullName: string | null;
  email?: string;
  avatarUrl: string | null;
  position: number;
  joinedAt: string;
}

// GET /api/games/{id}, and the captain create/edit/cancel/confirm responses
export interface GameDetail extends TeamGame {
  players: GamePlayer[];
  waitlist: GameWaitlistEntry[];
  /** Captains only. */
  feesCollected?: number | null;
}

// POST /api/captain/games and PUT /api/captain/games/{id}
export interface GameInput {
  startsAt: string;
  location: string;
  maxPlayers: number;
  fee: number;
}

// POST /api/captain/games/{id}/confirm: everyone who took part (registered, wait-listed or turned up).
export interface ConfirmPlayersInput {
  playedUserIds: number[];
}

// POST /api/games/{id}/register
export interface RegisterResult {
  status: 'REGISTERED' | 'WAITLISTED';
  position: number | null;
  /** The caller's balance after the fee came off. */
  balance: number;
}

// POST /api/games/{id}/withdraw
export interface WithdrawResult {
  status: 'WITHDRAWN';
  balance: number;
}

/** NOT_JOINED: a team game the captain had no spot in. Players never get these. */
export type GameHistoryOutcome = Attendance | 'NOT_JOINED';

// GET /api/games/history returns a PageResponse of these
export interface GameHistoryItem {
  gameId: number;
  startsAt: string;
  location: string;
  fee: number;
  /** A game the captain hasn't confirmed yet counts as PLAYED. */
  outcome: GameHistoryOutcome;
  /** What the caller has paid and not had back. 0 for NOT_JOINED. */
  charged: number;
  /** PENDING until the captain confirms who played. NONE for NOT_JOINED. */
  feeStatus: FeeStatus;
  /** null until the captain confirms who played. */
  confirmedAt: string | null;
  registeredCount: number;
  /** null until the captain confirms who played. */
  playedCount: number | null;
}

// The query of GET /api/games/history. Everything is optional there; a missing outcome means all games.
export interface GameHistoryQuery {
  outcome?: GameHistoryOutcome;
  sort: 'NEWEST' | 'OLDEST';
  /** YYYY-MM-DD in the team's time zone, inclusive. */
  from?: string;
  to?: string;
  page: number;
  size: number;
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

// Shape returned by GET /api/captain/team/fund-balance
export interface TeamFundBalance {
  teamId: number;
  fundBalance: number;
}

// Shape returned by GET /api/captain/finance
export interface FinanceSummary {
  teamId: number;
  fundBalance: number;
  /** Still owed to players: their balances plus fees on hold. */
  playersCredit: number;
  /** The rest of the fund. Below zero when the fund no longer covers the players' credit. */
  teamCredit: number;
  totalTopUps: number;
  topUpsThisMonth: number;
  /** Expenses and money paid back to players. */
  totalSpent: number;
  spentThisMonth: number;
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
  /** Pending game fees, already taken from the balance. Missing from an older backend. */
  heldAmount?: number;
}

/** GET /captain/team/players/{userId}: phone and date of birth are only here, never in the list. */
export interface TeamMember {
  userId: number;
  email: string;
  fullName: string | null;
  phone: string | null;
  /** YYYY-MM-DD */
  dateOfBirth: string | null;
  avatarUrl: string | null;
  balance: number;
  heldAmount: number;
  role: string;
}

/** Money a captain gave back to a player. balance and fundBalance are the values afterwards. */
export interface Payback {
  id: number;
  userId: number;
  amount: number;
  /** YYYY-MM-DD */
  paidOn: string;
  note: string | null;
  balance: number;
  fundBalance: number;
}

/** The filter of GET /api/captain/transactions. */
export type MoneyFilter = 'MONEY_IN' | 'MONEY_OUT' | 'GAME_FEES' | 'REFUNDS';

/** What the captain can spend the team fund on. */
export type ExpenseType = 'PITCH_FEE' | 'EQUIPMENT';

// POST /api/captain/expenses
export interface ExpenseInput {
  type: ExpenseType;
  amount: number;
  /** YYYY-MM-DD, today or earlier. */
  spentOn: string;
  note: string | null;
}

export interface Expense extends ExpenseInput {
  id: number;
  /** The team fund after the expense. */
  fundBalance: number;
}

/** GAME_FEES covers a whole confirmed game. */
export type MoneyKind = 'TOP_UP' | 'PLAYER_PAYBACK' | ExpenseType | 'GAME_FEES' | 'REFUND';

/** NO_SPOT: still on the wait list when the captain confirmed the game. */
export type RefundReason = 'NO_SHOW' | 'WITHDREW' | 'NO_SPOT' | 'GAME_CANCELLED';

export interface TransactionPerson {
  userId: number;
  name: string;
  amount: number;
  noShow: boolean;
}

// GET /api/captain/transactions returns a PageResponse of these
export interface Transaction {
  /** Only a key for the list. */
  id: string;
  kind: MoneyKind;
  /** Always positive: kind says which way it went. */
  amount: number;
  /** YYYY-MM-DD in the team's time zone. For a payback or an expense, the day the captain entered. */
  date: string;
  /** When it was recorded. */
  occurredAt: string;
  /** null for an expense, or when it covers a whole game. */
  playerName: string | null;
  /** The game's, for GAME_FEES and REFUND. */
  location: string | null;
  refundReason: RefundReason | null;
  note: string | null;
  /** For DELETE /api/captain/paybacks/{id}. */
  paybackId: number | null;
  /** For DELETE /api/captain/expenses/{id}. */
  expenseId: number | null;
  /** Who paid, or who got money back when a game was cancelled. Empty for the rest. */
  people: TransactionPerson[];
}

export interface TransactionQuery {
  /** Missing for everything. */
  type?: MoneyFilter;
  sort: 'NEWEST' | 'OLDEST';
  /** YYYY-MM-DD in the team's time zone, inclusive. */
  from?: string;
  to?: string;
  page: number;
  size: number;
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

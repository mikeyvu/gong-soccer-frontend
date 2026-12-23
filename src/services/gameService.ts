import { isAxiosError } from "axios";
import api from "../shared/services/api";
import type {
  Attendance,
  ConfirmPlayersInput,
  GameDetail,
  GameHistoryPage,
  GameInput,
  PageResponse,
  RegisterResult,
  TeamGame,
  WithdrawResult,
} from "@/types";

// Reads: any team member. The team comes from the token (one team per user for now).
export const getUpcomingGames = async (): Promise<TeamGame[]> =>
  (await api.get<TeamGame[]>("/games", { params: { status: "UPCOMING" } })).data;

export const getCancelledGames = async (): Promise<TeamGame[]> =>
  (await api.get<TeamGame[]>("/games", { params: { status: "CANCELLED" } })).data;

/** Played games, newest first (at most 50). Captains use it to find games whose players still need confirming. */
export const getPlayedGames = async (): Promise<TeamGame[]> =>
  (await api.get<TeamGame[]>("/games", { params: { status: "PLAYED" } })).data;

export const getGame = async (id: number | string): Promise<GameDetail> =>
  (await api.get<GameDetail>(`/games/${id}`)).data;

/**
 * The caller's games with one outcome, newest first, paged like top-ups (zero-based page, size up to 50).
 * PLAYED includes games the captain hasn't confirmed yet.
 */
export const getMyGameHistory = async (outcome: Attendance, page = 0, size = 20): Promise<GameHistoryPage> =>
  (await api.get<GameHistoryPage>("/user/games/history", { params: { outcome, page, size } })).data;

/** Captain only: the team's started games the captain wasn't in (never signed up, withdrew or only waited). */
export const getNotJoinedGames = async (page = 0, size = 20): Promise<PageResponse<TeamGame>> =>
  (await api.get<PageResponse<TeamGame>>("/captain/games/not-joined", { params: { page, size } })).data;

// Captain writes.
export const createGame = async (input: GameInput): Promise<GameDetail> =>
  (await api.post<GameDetail>("/captain/games", input)).data;

export const updateGame = async (id: number | string, input: GameInput): Promise<GameDetail> =>
  (await api.put<GameDetail>(`/captain/games/${id}`, input)).data;

export const cancelGame = async (id: number | string): Promise<GameDetail> =>
  (await api.post<GameDetail>(`/captain/games/${id}/cancel`)).data;

/** Settles every pending fee once: full for players, half back for no-shows, full refund for anyone still waiting. */
export const confirmPlayers = async (id: number | string, input: ConfirmPlayersInput): Promise<GameDetail> =>
  (await api.post<GameDetail>(`/captain/games/${id}/confirm`, input)).data;

// Player actions (captains can register too).
export const registerForGame = async (id: number | string): Promise<RegisterResult> =>
  (await api.post<RegisterResult>(`/games/${id}/register`)).data;

export const withdrawFromGame = async (id: number | string): Promise<WithdrawResult> =>
  (await api.post<WithdrawResult>(`/games/${id}/withdraw`)).data;

export type GameConflictReason =
  | "ALREADY_REGISTERED"
  | "INSUFFICIENT_BALANCE"
  | "GAME_CLOSED"
  | "NOT_REGISTERED"
  | "FEE_LOCKED"
  | "GAME_NOT_PLAYED"
  | "ALREADY_CONFIRMED";

/** The { "reason" } of a 409 from a games endpoint, or null for anything else. */
export function gameConflictReason(err: unknown): GameConflictReason | null {
  if (!isAxiosError(err) || err.response?.status !== 409) return null;
  return ((err.response.data as { reason?: GameConflictReason } | undefined)?.reason) ?? null;
}

/** The "userIds" on a 409 INSUFFICIENT_BALANCE from confirm: the added players who can't cover the fee. */
export function conflictUserIds(err: unknown): number[] {
  if (!isAxiosError(err) || err.response?.status !== 409) return [];
  const ids = (err.response.data as { userIds?: unknown } | undefined)?.userIds;
  return Array.isArray(ids) ? ids.filter((n): n is number => typeof n === "number") : [];
}

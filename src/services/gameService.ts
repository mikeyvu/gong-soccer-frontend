import { isAxiosError } from "axios";
import api from "../shared/services/api";
import type {
  GameDetail,
  GameHistoryItem,
  GameInput,
  RegisterResult,
  TeamGame,
  WithdrawResult,
} from "@/types";

// Reads: any team member. The team comes from the token (one team per user for now).
export const getUpcomingGames = async (): Promise<TeamGame[]> =>
  (await api.get<TeamGame[]>("/games", { params: { status: "UPCOMING" } })).data;

export const getCancelledGames = async (): Promise<TeamGame[]> =>
  (await api.get<TeamGame[]>("/games", { params: { status: "CANCELLED" } })).data;

export const getGame = async (id: number | string): Promise<GameDetail> =>
  (await api.get<GameDetail>(`/games/${id}`)).data;

export const getMyGameHistory = async (): Promise<GameHistoryItem[]> =>
  (await api.get<GameHistoryItem[]>("/user/games/history")).data;

// Captain writes.
export const createGame = async (input: GameInput): Promise<GameDetail> =>
  (await api.post<GameDetail>("/captain/games", input)).data;

export const updateGame = async (id: number | string, input: GameInput): Promise<GameDetail> =>
  (await api.put<GameDetail>(`/captain/games/${id}`, input)).data;

export const cancelGame = async (id: number | string): Promise<GameDetail> =>
  (await api.post<GameDetail>(`/captain/games/${id}/cancel`)).data;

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
  | "FEE_LOCKED";

/** The { "reason" } of a 409 from a games endpoint, or null for anything else. */
export function gameConflictReason(err: unknown): GameConflictReason | null {
  if (!isAxiosError(err) || err.response?.status !== 409) return null;
  return ((err.response.data as { reason?: GameConflictReason } | undefined)?.reason) ?? null;
}

import { isAxiosError } from "axios";
import api from "../shared/services/api";
import type { TeamFundBalance, TeamPlayer, TeamInfo, CreateTeamResponse, JoinTeamResponse } from "@/types";

// Captain-scoped and single-team for now (team comes from the token); move to /teams/{teamId}/fund-balance when users can belong to more than one team.
export const getTeamFundBalance = async (): Promise<TeamFundBalance> => {
    const res = await api.get<TeamFundBalance>("/captain/team/fund-balance");
    return res.data;
};

// Captain-scoped and single-team for now; move to /teams/{teamId}/players when users can belong to more than one team.
export const getTeamPlayers = async (): Promise<TeamPlayer[]> => {
    const res = await api.get<TeamPlayer[]>("/captain/team/players");
    return res.data;
};

// TODO: endpoint is planned — creates a team with a random join code and makes the caller its captain.
export const createTeam = async (data: { name: string; location: string }): Promise<CreateTeamResponse> => {
    const res = await api.post<CreateTeamResponse>("/teams", data);
    return res.data;
};

// TODO: endpoint is planned — adds the caller to the team as a player straight away (no captain approval).
// Expected errors: 404 when no team has this code, 409 when the caller is already on the team.
export const joinTeam = async (joinCode: string): Promise<JoinTeamResponse> => {
    const res = await api.post<JoinTeamResponse>("/teams/join", { joinCode });
    return res.data;
};

// TODO: endpoint is planned — captain-only team details, including the join code.
// Captain-scoped and single-team for now; move to /teams/{teamId} when users can belong to more than one team.
export const getTeamInfo = async (): Promise<TeamInfo> => {
    const res = await api.get<TeamInfo>("/captain/team");
    return res.data;
};

/** Join codes are typed by people: ignore case and surrounding spaces. */
export function normalizeJoinCode(code: string): string {
    return code.trim().toUpperCase();
}

/** Why a create or join was refused with 409, from the backend's { "reason": … } body. */
export type TeamConflictReason = "ALREADY_MEMBER" | "ALREADY_IN_A_TEAM";

export function teamConflictReason(err: unknown): TeamConflictReason | null {
  if (!isAxiosError(err) || err.response?.status !== 409) return null;
  const reason = (err.response.data as { reason?: string } | undefined)?.reason;
  return reason === "ALREADY_IN_A_TEAM" ? "ALREADY_IN_A_TEAM" : "ALREADY_MEMBER";
}

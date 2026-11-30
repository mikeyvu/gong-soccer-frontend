import api from "../shared/services/api";
import type { TeamFundBalance, TeamPlayer, TeamInfo, CreateTeamResponse, JoinTeamResponse } from "@/types";

// TODO: endpoint is planned — the backend has TeamEntity.fundBalance but doesn't expose it yet.
// Captain-scoped and single-team for now (team comes from the token); move to /teams/{teamId}/fund-balance when users can belong to more than one team.
export const getTeamFundBalance = async (): Promise<TeamFundBalance> => {
    const res = await api.get<TeamFundBalance>("/captain/team/fund-balance");
    return res.data;
};

// TODO: endpoint is planned — no backend endpoint lists team members yet.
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

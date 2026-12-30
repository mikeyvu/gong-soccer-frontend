import { isAxiosError } from "axios";
import api from "../shared/services/api";
import type { Expense, ExpenseInput } from "@/types";

/** Records money already spent in real life: lowers the team fund. */
export const recordExpense = async (input: ExpenseInput): Promise<Expense> =>
  (await api.post<Expense>("/captain/expenses", input)).data;

/** Deletes a wrong expense: the team fund goes back up. */
export const deleteExpense = async (id: number): Promise<{ fundBalance: number }> =>
  (await api.delete<{ fundBalance: number }>(`/captain/expenses/${id}`)).data;

/** True for the 409 when the expense is more than the team fund holds. */
export const isFundTooLow = (err: unknown): boolean =>
  isAxiosError(err) && err.response?.status === 409
  && (err.response.data as { reason?: string } | undefined)?.reason === "FUND_TOO_LOW";

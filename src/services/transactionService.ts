import api from "../shared/services/api";
import type { PageResponse, Transaction, TransactionQuery } from "@/types";

/** The team's money, for its captain, one zero-based page at a time. */
export const getTransactions = async (query: TransactionQuery): Promise<PageResponse<Transaction>> =>
  (await api.get<PageResponse<Transaction>>("/captain/transactions", { params: query })).data;

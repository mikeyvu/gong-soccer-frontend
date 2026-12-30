import api from "../shared/services/api";
import type { FinanceSummary } from "@/types";

/** The totals on the Finance tab, for the captain's own team. */
export const getFinanceSummary = async (): Promise<FinanceSummary> =>
  (await api.get<FinanceSummary>("/captain/finance")).data;

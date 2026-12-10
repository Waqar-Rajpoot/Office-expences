import type { ExpenseRecord, ExpenseSummary } from "./types";

/** Totals money received, money spent, and what is left. Ignores invalid amounts. */
export function summarizeExpenses(records: readonly ExpenseRecord[]): ExpenseSummary {
  let totalReceived = 0;
  let totalSpent = 0;

  for (const record of records) {
    if (!Number.isFinite(record.amount) || record.amount < 0) continue;
    if (record.kind === "received") totalReceived += record.amount;
    else totalSpent += record.amount;
  }

  return { totalReceived, totalSpent, balance: totalReceived - totalSpent };
}
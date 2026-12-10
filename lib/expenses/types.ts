import type { EXPENSE_CATEGORIES } from './constants';

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface ReceivedInput {
  date: string;
  amount: number;
  givenBy: string;
  note: string;
}

export interface SpentInput {
  date: string;
  amount: number;
  takenBy: string;
  reason: string;
  category: ExpenseCategory;
  /** Optional bill or voucher number. */
  receiptReference: string;
}

interface StoredFields {
  id: string;
  createdAt: string;
}

export type ReceivedEntry = ReceivedInput & StoredFields;
export type SpentEntry = SpentInput & StoredFields;

export interface Ledger {
  received: ReceivedEntry[];
  spent: SpentEntry[];
}

export interface DateRange {
  from: string;
  to: string;
}

export type BalanceStatus = 'ok' | 'low' | 'overspent';

export interface BalanceSummary {
  totalReceived: number;
  totalSpent: number;
  remaining: number;
  amountOwed: number;
  percentSpent: number;
  status: BalanceStatus;
}

export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; message: string };


export interface ExpenseRecord {
  id: string;
  date: string; // ISO date, e.g. "2026-12-09"
  description: string;
  kind: "received" | "spent";
  amount: number;
}

export interface ExpenseSummary {
  totalReceived: number;
  totalSpent: number;
  balance: number;
}
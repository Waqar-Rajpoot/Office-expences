import type { EXPENSE_CATEGORIES } from './constants';

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

/** Fields the person types when recording money received from the manager. */
export interface ReceivedInput {
  /** Date the money was handed over, as YYYY-MM-DD. */
  date: string;
  amount: number;
  givenBy: string;
  /** Optional remark, for example "March petty cash". */
  note: string;
}

/** Fields the person types when recording money spent. */
export interface SpentInput {
  /** Date the money was taken or spent, as YYYY-MM-DD. */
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
  /** ISO timestamp of when the entry was recorded; used to order entries on the same date. */
  createdAt: string;
}

export type ReceivedEntry = ReceivedInput & StoredFields;
export type SpentEntry = SpentInput & StoredFields;

export interface Ledger {
  received: ReceivedEntry[];
  spent: SpentEntry[];
}

/** Inclusive date range; an empty string means "no limit" on that side. */
export interface DateRange {
  from: string;
  to: string;
}

export type BalanceStatus = 'ok' | 'low' | 'overspent';

export interface BalanceSummary {
  totalReceived: number;
  totalSpent: number;
  remaining: number;
  /** Share of received money already spent, clamped to 0-100. */
  percentSpent: number;
  status: BalanceStatus;
}

/** What every server action returns, so the UI can show a message instead of crashing. */
export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; message: string };


/** One row in the expense tracker. */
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
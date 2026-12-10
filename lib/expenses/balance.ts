import { MINOR_UNITS_PER_MAJOR } from './constants';
import type { BalanceStatus, BalanceSummary } from './types';

export function toMinorUnits(amount: number): number {
  return Math.round(amount * MINOR_UNITS_PER_MAJOR);
}

export function sumAmounts(entries: ReadonlyArray<{ amount: number }>): number {
  const totalMinorUnits = entries.reduce((total, entry) => total + toMinorUnits(entry.amount), 0);
  return totalMinorUnits / MINOR_UNITS_PER_MAJOR;
}


export function calculateBalance(
  received: ReadonlyArray<{ amount: number }>,
  spent: ReadonlyArray<{ amount: number }>,
  lowBalanceThreshold: number,
): BalanceSummary {
  const totalReceived = sumAmounts(received);
  const totalSpent = sumAmounts(spent);
  const remaining = (toMinorUnits(totalReceived) - toMinorUnits(totalSpent)) / MINOR_UNITS_PER_MAJOR;

  let percentSpent = 0;
  if (totalReceived > 0) {
    percentSpent = Math.min(100, Math.round((totalSpent / totalReceived) * 100));
  } else if (totalSpent > 0) {
    percentSpent = 100;
  }

  let status: BalanceStatus = 'ok';
  if (remaining < 0) status = 'overspent';
  else if (remaining <= lowBalanceThreshold) status = 'low';

  const amountOwed = remaining < 0 ? -remaining : 0;

  return { totalReceived, totalSpent, remaining, amountOwed, percentSpent, status };
}

export function calculateOverspend(remainingBalance: number, amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const availableMinorUnits = Math.max(toMinorUnits(remainingBalance), 0);
  const excessMinorUnits = toMinorUnits(amount) - availableMinorUnits;
  return excessMinorUnits > 0 ? excessMinorUnits / MINOR_UNITS_PER_MAJOR : 0;
}
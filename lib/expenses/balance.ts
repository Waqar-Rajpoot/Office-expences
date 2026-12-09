import { MINOR_UNITS_PER_MAJOR } from './constants';
import type { BalanceStatus, BalanceSummary } from './types';

/** Converts an amount to whole minor units (paisa) to keep arithmetic exact. */
export function toMinorUnits(amount: number): number {
  return Math.round(amount * MINOR_UNITS_PER_MAJOR);
}

/** Adds up the amounts of the given entries without floating-point drift. */
export function sumAmounts(entries: ReadonlyArray<{ amount: number }>): number {
  const totalMinorUnits = entries.reduce((total, entry) => total + toMinorUnits(entry.amount), 0);
  return totalMinorUnits / MINOR_UNITS_PER_MAJOR;
}

/**
 * Balance = total received - total spent.
 *
 * @param lowBalanceThreshold Remaining amount at or below which the status becomes "low".
 */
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

  return { totalReceived, totalSpent, remaining, percentSpent, status };
}

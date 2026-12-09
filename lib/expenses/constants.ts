import type { Ledger } from './types';

/** Smallest currency unit per whole unit (paisa per rupee). Used to avoid floating-point drift. */
export const MINOR_UNITS_PER_MAJOR = 100;

export const MAX_AMOUNT = 100_000_000;
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 80;
export const MIN_REASON_LENGTH = 3;
export const MAX_REASON_LENGTH = 500;
export const MAX_NOTE_LENGTH = 200;
export const MAX_REFERENCE_LENGTH = 60;

export const EXPENSE_CATEGORIES = [
  'Stationery',
  'Refreshments',
  'Travel and fuel',
  'Utilities',
  'Repairs and maintenance',
  'Courier and printing',
  'Other',
] as const;

export const DEFAULT_EXPENSE_CATEGORY = 'Other';

/**
 * The server accepts dates up to this many days ahead of its own today. The browser has already
 * enforced the exact local date; this margin stops a server in another time zone (for example UTC)
 * from rejecting "today" for a user who is hours ahead.
 */
export const SERVER_DATE_TOLERANCE_DAYS = 1;

export const EMPTY_LEDGER: Ledger = { received: [], spent: [] };

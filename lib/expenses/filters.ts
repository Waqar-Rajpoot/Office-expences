import type { DateRange } from './types';

/** Keeps entries whose date falls inside the inclusive range. ISO dates compare correctly as text. */
export function filterByDateRange<T extends { date: string }>(
  entries: readonly T[],
  range: DateRange,
): T[] {
  return entries.filter(
    (entry) => (!range.from || entry.date >= range.from) && (!range.to || entry.date <= range.to),
  );
}

/** Returns a copy ordered newest first; entries on the same date are ordered by when they were recorded. */
export function sortNewestFirst<T extends { date: string; createdAt: string }>(
  entries: readonly T[],
): T[] {
  return [...entries].sort(
    (first, second) =>
      second.date.localeCompare(first.date) || second.createdAt.localeCompare(first.createdAt),
  );
}

/** A range is valid when either side is empty or "from" is not after "to". */
export function isRangeValid(range: DateRange): boolean {
  return !range.from || !range.to || range.from <= range.to;
}

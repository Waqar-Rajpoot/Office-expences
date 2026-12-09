import { sortNewestFirst } from './filters';
import type { ReceivedEntry, SpentEntry } from './types';

const CSV_HEADER = ['Type', 'Date', 'Amount', 'Person', 'Category', 'Reason or note', 'Reference'];

/** Escapes a cell and neutralises spreadsheet formulas (a leading = + - @ would otherwise execute). */
function toCsvCell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Builds a CSV report of received and spent entries, newest first within each type. */
export function buildReportCsv(
  received: readonly ReceivedEntry[],
  spent: readonly SpentEntry[],
): string {
  const receivedRows = sortNewestFirst(received).map((entry) => [
    'Received', entry.date, entry.amount, entry.givenBy, '', entry.note, '',
  ]);
  const spentRows = sortNewestFirst(spent).map((entry) => [
    'Spent', entry.date, entry.amount, entry.takenBy, entry.category, entry.reason, entry.receiptReference,
  ]);

  return [CSV_HEADER, ...receivedRows, ...spentRows]
    .map((row) => row.map(toCsvCell).join(','))
    .join('\r\n');
}

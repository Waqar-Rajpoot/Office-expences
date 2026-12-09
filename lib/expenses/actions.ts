'use server';

import { EntryValidationError } from './errors';
import {
  createReceivedEntry,
  createSpentEntry,
  deleteReceivedEntry,
  deleteSpentEntry,
  listLedger,
} from './repository';
import type { ActionResult, Ledger, ReceivedEntry, ReceivedInput, SpentEntry, SpentInput } from './types';

const DATABASE_UNAVAILABLE_MESSAGE =
  'Could not reach the database. Check your internet connection and try again.';
const ENTRY_NOT_FOUND_MESSAGE = 'That entry no longer exists. Refresh the page.';

/**
 * Runs a database operation and turns every failure into a message the UI can show.
 * Unexpected errors are logged on the server only, so details such as the connection string never reach the browser.
 */
async function runAction<T>(operation: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await operation() };
  } catch (error) {
    if (error instanceof EntryValidationError) {
      return { ok: false, message: error.issues.join('. ') };
    }
    console.error('Expense action failed:', error);
    return { ok: false, message: DATABASE_UNAVAILABLE_MESSAGE };
  }
}

export async function loadLedgerAction(): Promise<ActionResult<Ledger>> {
  return runAction(listLedger);
}

export async function addReceivedAction(input: ReceivedInput): Promise<ActionResult<ReceivedEntry>> {
  return runAction(() => createReceivedEntry(input));
}

export async function addSpentAction(input: SpentInput): Promise<ActionResult<SpentEntry>> {
  return runAction(() => createSpentEntry(input));
}

export async function deleteReceivedAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    if (!(await deleteReceivedEntry(id))) throw new EntryValidationError([ENTRY_NOT_FOUND_MESSAGE]);
  });
}

export async function deleteSpentAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    if (!(await deleteSpentEntry(id))) throw new EntryValidationError([ENTRY_NOT_FOUND_MESSAGE]);
  });
}

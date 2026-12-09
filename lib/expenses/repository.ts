import 'server-only';
import { isValidObjectId, type Types } from 'mongoose';
import { connectToDatabase } from '@/lib/db/mongoose';
import { APP_CONFIG } from '@/lib/config';
import { calculateBalance } from './balance';
import { SERVER_DATE_TOLERANCE_DAYS } from './constants';
import { EntryValidationError } from './errors';
import { shiftedTodayIsoDate } from './format';
import { ReceivedEntryModel, type ReceivedEntryDocument } from './models/receivedEntryModel';
import { SpentEntryModel, type SpentEntryDocument } from './models/spentEntryModel';
import type { Ledger, ReceivedEntry, ReceivedInput, SpentEntry, SpentInput } from './types';
import { createReceivedInputSchema, createSpentInputSchema } from './validation';

type WithId<T> = T & { _id: Types.ObjectId };

function toReceivedEntry(record: WithId<ReceivedEntryDocument>): ReceivedEntry {
  return {
    id: record._id.toString(),
    date: record.date,
    amount: record.amount,
    givenBy: record.givenBy,
    note: record.note,
    createdAt: record.createdAt.toISOString(),
  };
}

function toSpentEntry(record: WithId<SpentEntryDocument>): SpentEntry {
  return {
    id: record._id.toString(),
    date: record.date,
    amount: record.amount,
    takenBy: record.takenBy,
    reason: record.reason,
    category: record.category,
    receiptReference: record.receiptReference,
    createdAt: record.createdAt.toISOString(),
  };
}

/** Loads every received and spent entry, newest first. */
export async function listLedger(): Promise<Ledger> {
  await connectToDatabase();
  const [receivedRecords, spentRecords] = await Promise.all([
    ReceivedEntryModel.find().sort({ date: -1, createdAt: -1 }).lean<WithId<ReceivedEntryDocument>[]>(),
    SpentEntryModel.find().sort({ date: -1, createdAt: -1 }).lean<WithId<SpentEntryDocument>[]>(),
  ]);
  return { received: receivedRecords.map(toReceivedEntry), spent: spentRecords.map(toSpentEntry) };
}

/**
 * Validates and saves money received.
 * @throws {EntryValidationError} when the input is invalid.
 */
export async function createReceivedEntry(input: ReceivedInput): Promise<ReceivedEntry> {
  const parsedInput = createReceivedInputSchema(shiftedTodayIsoDate(SERVER_DATE_TOLERANCE_DAYS)).safeParse(input);
  if (!parsedInput.success) {
    throw new EntryValidationError(parsedInput.error.issues.map((issue) => issue.message));
  }
  await connectToDatabase();
  const record = await ReceivedEntryModel.create(parsedInput.data);
  return toReceivedEntry(record.toObject());
}

/**
 * Validates and saves money spent. The balance is re-checked against the database,
 * so an entry larger than the remaining balance is rejected even if the browser check is bypassed.
 * @throws {EntryValidationError} when the input is invalid or exceeds the remaining balance.
 */
export async function createSpentEntry(input: SpentInput): Promise<SpentEntry> {
  await connectToDatabase();
  const [receivedAmounts, spentAmounts] = await Promise.all([
    ReceivedEntryModel.find().select('amount').lean<{ amount: number }[]>(),
    SpentEntryModel.find().select('amount').lean<{ amount: number }[]>(),
  ]);
  const { remaining } = calculateBalance(receivedAmounts, spentAmounts, APP_CONFIG.lowBalanceThreshold);

  const parsedInput = createSpentInputSchema(
    remaining,
    shiftedTodayIsoDate(SERVER_DATE_TOLERANCE_DAYS),
  ).safeParse(input);
  if (!parsedInput.success) {
    throw new EntryValidationError(parsedInput.error.issues.map((issue) => issue.message));
  }
  const record = await SpentEntryModel.create(parsedInput.data);
  return toSpentEntry(record.toObject());
}

/** Deletes a received entry. Returns false when no entry has that id. */
export async function deleteReceivedEntry(id: string): Promise<boolean> {
  if (!isValidObjectId(id)) return false;
  await connectToDatabase();
  return (await ReceivedEntryModel.findByIdAndDelete(id)) !== null;
}

/** Deletes a spent entry. Returns false when no entry has that id. */
export async function deleteSpentEntry(id: string): Promise<boolean> {
  if (!isValidObjectId(id)) return false;
  await connectToDatabase();
  return (await SpentEntryModel.findByIdAndDelete(id)) !== null;
}

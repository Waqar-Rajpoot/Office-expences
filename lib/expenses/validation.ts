import { z } from 'zod';
import { toMinorUnits } from './balance';
import {
  EXPENSE_CATEGORIES,
  MAX_AMOUNT,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_REASON_LENGTH,
  MAX_REFERENCE_LENGTH,
  MIN_NAME_LENGTH,
  MIN_REASON_LENGTH,
} from './constants';
import { todayIsoDate } from './format';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function createDateField(latestAllowedDate: string) {
  return z
    .string()
    .regex(ISO_DATE_PATTERN, 'Choose a date')
    .refine((isoDate) => isoDate <= latestAllowedDate, 'Date cannot be in the future');
}

const amountField = z
  .number({ invalid_type_error: 'Enter an amount', required_error: 'Enter an amount' })
  .positive('Amount must be more than 0')
  .max(MAX_AMOUNT, 'Amount is too large')
  .refine(
    (amount) => Math.abs(amount * 100 - toMinorUnits(amount)) < 1e-6,
    'Use at most 2 decimal places',
  );

function personNameField(emptyMessage: string) {
  return z
    .string()
    .trim()
    .min(MIN_NAME_LENGTH, emptyMessage)
    .max(MAX_NAME_LENGTH, `Use ${MAX_NAME_LENGTH} characters or fewer`);
}

/**
 * Schema for the "Add amount" form.
 *
 * @param latestAllowedDate Last accepted date (YYYY-MM-DD); defaults to today.
 */
export function createReceivedInputSchema(latestAllowedDate: string = todayIsoDate()) {
  return z.object({
  date: createDateField(latestAllowedDate),
  amount: amountField,
  givenBy: personNameField('Enter who gave the amount'),
  note: z.string().trim().max(MAX_NOTE_LENGTH, `Use ${MAX_NOTE_LENGTH} characters or fewer`),
  });
}

/**
 * Schema for the "Used amount" form.
 *
 * @param remainingBalance Current remaining balance; an entry may not exceed it.
 * @param latestAllowedDate Last accepted date (YYYY-MM-DD); defaults to today.
 */
export function createSpentInputSchema(
  remainingBalance: number,
  latestAllowedDate: string = todayIsoDate(),
) {
  return z.object({
    date: createDateField(latestAllowedDate),
    amount: amountField.refine(
      (amount) => toMinorUnits(amount) <= toMinorUnits(remainingBalance),
      'This is more than the remaining balance',
    ),
    takenBy: personNameField('Enter who took the amount'),
    reason: z
      .string()
      .trim()
      .min(MIN_REASON_LENGTH, 'Enter the reason')
      .max(MAX_REASON_LENGTH, `Use ${MAX_REASON_LENGTH} characters or fewer`),
    category: z.enum(EXPENSE_CATEGORIES, { errorMap: () => ({ message: 'Choose a category' }) }),
    receiptReference: z
      .string()
      .trim()
      .max(MAX_REFERENCE_LENGTH, `Use ${MAX_REFERENCE_LENGTH} characters or fewer`),
  });
}

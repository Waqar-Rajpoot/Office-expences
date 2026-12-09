import 'server-only';
import { model, models, Schema, type Model } from 'mongoose';
import {
  EXPENSE_CATEGORIES,
  MAX_AMOUNT,
  MAX_NAME_LENGTH,
  MAX_REASON_LENGTH,
  MAX_REFERENCE_LENGTH,
} from '../constants';
import type { ExpenseCategory } from '../types';

/** Shape of a spent-entry record as stored in MongoDB. */
export interface SpentEntryDocument {
  /** YYYY-MM-DD; kept as text so time zones can never shift the date. */
  date: string;
  amount: number;
  takenBy: string;
  reason: string;
  category: ExpenseCategory;
  receiptReference: string;
  createdAt: Date;
  updatedAt: Date;
}

const spentEntrySchema = new Schema<SpentEntryDocument>(
  {
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    amount: { type: Number, required: true, min: 0.01, max: MAX_AMOUNT },
    takenBy: { type: String, required: true, trim: true, maxlength: MAX_NAME_LENGTH },
    reason: { type: String, required: true, trim: true, maxlength: MAX_REASON_LENGTH },
    category: { type: String, required: true, enum: [...EXPENSE_CATEGORIES] },
    receiptReference: { type: String, default: '', trim: true, maxlength: MAX_REFERENCE_LENGTH },
  },
  { timestamps: true },
);

spentEntrySchema.index({ date: -1, createdAt: -1 });

export const SpentEntryModel: Model<SpentEntryDocument> =
  (models.SpentEntry as Model<SpentEntryDocument> | undefined) ??
  model<SpentEntryDocument>('SpentEntry', spentEntrySchema);

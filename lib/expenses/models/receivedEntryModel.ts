import 'server-only';
import { model, models, Schema, type Model } from 'mongoose';
import { MAX_AMOUNT, MAX_NAME_LENGTH, MAX_NOTE_LENGTH } from '../constants';

/** Shape of a received-entry record as stored in MongoDB. */
export interface ReceivedEntryDocument {
  /** YYYY-MM-DD; kept as text so time zones can never shift the date. */
  date: string;
  amount: number;
  givenBy: string;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

const receivedEntrySchema = new Schema<ReceivedEntryDocument>(
  {
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    amount: { type: Number, required: true, min: 0.01, max: MAX_AMOUNT },
    givenBy: { type: String, required: true, trim: true, maxlength: MAX_NAME_LENGTH },
    note: { type: String, default: '', trim: true, maxlength: MAX_NOTE_LENGTH },
  },
  { timestamps: true },
);

receivedEntrySchema.index({ date: -1, createdAt: -1 });

export const ReceivedEntryModel: Model<ReceivedEntryDocument> =
  (models.ReceivedEntry as Model<ReceivedEntryDocument> | undefined) ??
  model<ReceivedEntryDocument>('ReceivedEntry', receivedEntrySchema);

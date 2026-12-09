'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { DEFAULT_EXPENSE_CATEGORY, EXPENSE_CATEGORIES } from '@/lib/expenses/constants';
import { formatCurrency, todayIsoDate } from '@/lib/expenses/format';
import type { ActionResult, SpentInput } from '@/lib/expenses/types';
import { createSpentInputSchema } from '@/lib/expenses/validation';
import { FormField } from './FormField';

interface UsedAmountFormProps {
  /** Money still available; the form rejects entries above it. */
  remainingBalance: number;
  /** Saves the entry; the form clears itself only when this resolves with ok: true. */
  onAddEntry: (input: SpentInput) => Promise<ActionResult<unknown>>;
}

function createDefaultValues(): Partial<SpentInput> {
  return {
    date: todayIsoDate(),
    takenBy: '',
    reason: '',
    category: DEFAULT_EXPENSE_CATEGORY,
    receiptReference: '',
  };
}

/** Form for recording money that was taken or spent. */
export function UsedAmountForm({ remainingBalance, onAddEntry }: UsedAmountFormProps) {
  const schema = useMemo(() => createSpentInputSchema(remainingBalance), [remainingBalance]);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SpentInput>({
    resolver: zodResolver(schema),
    defaultValues: createDefaultValues(),
  });

  const submit = handleSubmit(async (input) => {
    const result = await onAddEntry(input);
    if (result.ok) reset(createDefaultValues());
    else setError('root.server', { message: result.message });
  });

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>Used amount</h2>
      <p className="panelIntro">Money that was taken or spent.</p>

      <FormField label="Date taken" htmlFor="spent-date" error={errors.date?.message}>
        <input id="spent-date" type="date" max={todayIsoDate()} {...register('date')} />
      </FormField>

      <FormField
        label="Amount taken"
        htmlFor="spent-amount"
        error={errors.amount?.message}
        hint={`Available: ${formatCurrency(Math.max(remainingBalance, 0))}`}
      >
        <input
          id="spent-amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          {...register('amount', { valueAsNumber: true })}
        />
      </FormField>

      <FormField label="Taken by" htmlFor="spent-taken-by" error={errors.takenBy?.message}>
        <input id="spent-taken-by" type="text" autoComplete="off" {...register('takenBy')} />
      </FormField>

      <FormField label="Reason" htmlFor="spent-reason" error={errors.reason?.message}>
        <textarea id="spent-reason" rows={3} {...register('reason')} />
      </FormField>

      <FormField label="Category" htmlFor="spent-category" error={errors.category?.message}>
        <select id="spent-category" {...register('category')}>
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </FormField>

      <FormField
        label="Bill or receipt number (optional)"
        htmlFor="spent-receipt"
        error={errors.receiptReference?.message}
      >
        <input id="spent-receipt" type="text" autoComplete="off" {...register('receiptReference')} />
      </FormField>

      {errors.root?.server && <p className="fieldError" role="alert">{errors.root.server.message}</p>}

      <button className="button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Add used amount'}
      </button>
    </form>
  );
}

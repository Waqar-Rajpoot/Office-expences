'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { todayIsoDate } from '@/lib/expenses/format';
import type { ActionResult, ReceivedInput } from '@/lib/expenses/types';
import { createReceivedInputSchema } from '@/lib/expenses/validation';
import { FormField } from './FormField';

interface AddAmountFormProps {
  /** Saves the entry; the form clears itself only when this resolves with ok: true. */
  onAddEntry: (input: ReceivedInput) => Promise<ActionResult<unknown>>;
}

function createDefaultValues() {
  return { date: todayIsoDate(), givenBy: '', note: '' };
}

/** Form for recording money received from the manager. */
export function AddAmountForm({ onAddEntry }: AddAmountFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReceivedInput>({
    resolver: zodResolver(createReceivedInputSchema()),
    defaultValues: createDefaultValues(),
  });

  const submit = handleSubmit(async (input) => {
    const result = await onAddEntry(input);
    if (result.ok) reset(createDefaultValues());
    else setError('root.server', { message: result.message });
  });

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>Add amount</h2>
      <p className="panelIntro">Money you received for office use.</p>

      <FormField label="Date received" htmlFor="received-date" error={errors.date?.message}>
        <input id="received-date" type="date" max={todayIsoDate()} {...register('date')} />
      </FormField>

      <FormField label="Amount received" htmlFor="received-amount" error={errors.amount?.message}>
        <input
          id="received-amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          {...register('amount', { valueAsNumber: true })}
        />
      </FormField>

      <FormField label="Given by" htmlFor="received-given-by" error={errors.givenBy?.message}>
        <input id="received-given-by" type="text" autoComplete="off" {...register('givenBy')} />
      </FormField>

      <FormField label="Note (optional)" htmlFor="received-note" error={errors.note?.message}>
        <input id="received-note" type="text" autoComplete="off" {...register('note')} />
      </FormField>

      {errors.root?.server && <p className="fieldError" role="alert">{errors.root.server.message}</p>}

      <button className="button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Add amount'}
      </button>
    </form>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowUpRight, LoaderCircle, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_EXPENSE_CATEGORY, EXPENSE_CATEGORIES } from '@/lib/expenses/constants';
import { formatCurrency, todayIsoDate } from '@/lib/expenses/format';
import type { ActionResult, SpentInput } from '@/lib/expenses/types';
import { createSpentInputSchema } from '@/lib/expenses/validation';
import { FormField, fieldAriaProps } from './FormField';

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
    formState: { errors, isSubmitting },
  } = useForm<SpentInput>({
    resolver: zodResolver(schema),
    defaultValues: createDefaultValues(),
  });

  const submit = handleSubmit(async (input) => {
    const result = await onAddEntry(input);
    if (result.ok) {
      reset(createDefaultValues());
      toast.success('Used amount recorded', {
        description: `${formatCurrency(input.amount)} taken by ${input.takenBy}`,
      });
    } else {
      toast.error('Could not save the used amount', { description: result.message });
    }
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-xl border bg-background p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700"
          aria-hidden="true"
        >
          <ArrowUpRight className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">Used amount</h2>
          <p className="text-sm text-muted-foreground">Money that was taken or spent.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Date taken" htmlFor="spent-date" error={errors.date?.message}>
          <Input
            type="date"
            max={todayIsoDate()}
            {...fieldAriaProps('spent-date', errors.date?.message)}
            {...register('date')}
          />
        </FormField>

        <FormField
          label="Amount taken"
          htmlFor="spent-amount"
          error={errors.amount?.message}
          hint={`Available: ${formatCurrency(Math.max(remainingBalance, 0))}`}
        >
          <Input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            placeholder="0.00"
            {...fieldAriaProps('spent-amount', errors.amount?.message)}
            {...register('amount', { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <FormField label="Who took the money?" htmlFor="spent-taken-by" error={errors.takenBy?.message}>
        <Input
          type="text"
          autoComplete="off"
          placeholder="Who took the money"
          {...fieldAriaProps('spent-taken-by', errors.takenBy?.message)}
          {...register('takenBy')}
        />
      </FormField>

      <FormField label="Reason" htmlFor="spent-reason" error={errors.reason?.message}>
        <Textarea
          rows={3}
          placeholder="What was the money used for?"
          {...fieldAriaProps('spent-reason', errors.reason?.message)}
          {...register('reason')}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Category" htmlFor="spent-category" error={errors.category?.message}>
          <NativeSelect {...fieldAriaProps('spent-category', errors.category?.message)} {...register('category')}>
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </NativeSelect>
        </FormField>

        <FormField label="Bill number (optional)" htmlFor="spent-receipt" error={errors.receiptReference?.message}>
          <Input
            type="text"
            autoComplete="off"
            {...fieldAriaProps('spent-receipt', errors.receiptReference?.message)}
            {...register('receiptReference')}
          />
        </FormField>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-fit">
        {isSubmitting ? <LoaderCircle className="animate-spin" /> : <Plus />}
        {isSubmitting ? 'Saving…' : 'Add used amount'}
      </Button>
    </form>
  );
}
// 'use client';

// import { zodResolver } from '@hookform/resolvers/zod';
// import { useForm } from 'react-hook-form';
// import { todayIsoDate } from '@/lib/expenses/format';
// import type { ActionResult, ReceivedInput } from '@/lib/expenses/types';
// import { createReceivedInputSchema } from '@/lib/expenses/validation';
// import { FormField } from './FormField';

// interface AddAmountFormProps {
//   /** Saves the entry; the form clears itself only when this resolves with ok: true. */
//   onAddEntry: (input: ReceivedInput) => Promise<ActionResult<unknown>>;
// }

// function createDefaultValues() {
//   return { date: todayIsoDate(), givenBy: '', note: '' };
// }

// /** Form for recording money received from the manager. */
// export function AddAmountForm({ onAddEntry }: AddAmountFormProps) {
//   const {
//     register,
//     handleSubmit,
//     reset,
//     setError,
//     formState: { errors, isSubmitting },
//   } = useForm<ReceivedInput>({
//     resolver: zodResolver(createReceivedInputSchema()),
//     defaultValues: createDefaultValues(),
//   });

//   const submit = handleSubmit(async (input) => {
//     const result = await onAddEntry(input);
//     if (result.ok) reset(createDefaultValues());
//     else setError('root.server', { message: result.message });
//   });

//   return (
//     <form className="panel" onSubmit={submit} noValidate>
//       <h2>Add amount</h2>
//       <p className="panelIntro">Money you received for office use.</p>

//       <FormField label="Date received" htmlFor="received-date" error={errors.date?.message}>
//         <input id="received-date" type="date" max={todayIsoDate()} {...register('date')} />
//       </FormField>

//       <FormField label="Amount received" htmlFor="received-amount" error={errors.amount?.message}>
//         <input
//           id="received-amount"
//           type="number"
//           inputMode="decimal"
//           step="0.01"
//           min="0"
//           {...register('amount', { valueAsNumber: true })}
//         />
//       </FormField>

//       <FormField label="Given by" htmlFor="received-given-by" error={errors.givenBy?.message}>
//         <input id="received-given-by" type="text" autoComplete="off" {...register('givenBy')} />
//       </FormField>

//       <FormField label="Note (optional)" htmlFor="received-note" error={errors.note?.message}>
//         <input id="received-note" type="text" autoComplete="off" {...register('note')} />
//       </FormField>

//       {errors.root?.server && <p className="fieldError" role="alert">{errors.root.server.message}</p>}

//       <button className="button" type="submit" disabled={isSubmitting}>
//         {isSubmitting ? 'Saving…' : 'Add amount'}
//       </button>
//     </form>
//   );
// }







'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDownLeft, LoaderCircle, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { formatCurrency, todayIsoDate } from '@/lib/expenses/format';
import type { ActionResult, ReceivedInput } from '@/lib/expenses/types';
import { createReceivedInputSchema } from '@/lib/expenses/validation';
import { FormField, fieldAriaProps } from './FormField';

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
    formState: { errors, isSubmitting },
  } = useForm<ReceivedInput>({
    resolver: zodResolver(createReceivedInputSchema()),
    defaultValues: createDefaultValues(),
  });

  const submit = handleSubmit(async (input) => {
    const result = await onAddEntry(input);
    if (result.ok) {
      reset(createDefaultValues());
      toast.success('Amount added', {
        description: `${formatCurrency(input.amount)} from ${input.givenBy}`,
      });
    } else {
      toast.error('Could not save the amount', { description: result.message });
    }
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-xl border bg-background p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
          aria-hidden="true"
        >
          <ArrowDownLeft className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">Add amount</h2>
          <p className="text-sm text-muted-foreground">Money you received for office use.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Date received" htmlFor="received-date" error={errors.date?.message}>
          <Input
            type="date"
            max={todayIsoDate()}
            {...fieldAriaProps('received-date', errors.date?.message)}
            {...register('date')}
          />
        </FormField>

        <FormField label="Amount received" htmlFor="received-amount" error={errors.amount?.message}>
          <Input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            placeholder="0.00"
            {...fieldAriaProps('received-amount', errors.amount?.message)}
            {...register('amount', { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <FormField label="Given by" htmlFor="received-given-by" error={errors.givenBy?.message}>
        <Input
          type="text"
          autoComplete="off"
          placeholder="Who gave the money"
          {...fieldAriaProps('received-given-by', errors.givenBy?.message)}
          {...register('givenBy')}
        />
      </FormField>

      <FormField label="Note (optional)" htmlFor="received-note" error={errors.note?.message}>
        <Input
          type="text"
          autoComplete="off"
          {...fieldAriaProps('received-note', errors.note?.message)}
          {...register('note')}
        />
      </FormField>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-fit">
        {isSubmitting ? <LoaderCircle className="animate-spin" /> : <Plus />}
        {isSubmitting ? 'Saving…' : 'Add amount'}
      </Button>
    </form>
  );
}
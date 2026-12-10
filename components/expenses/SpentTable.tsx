'use client';

import { ArrowUpRight, Inbox, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { sumAmounts } from '@/lib/expenses/balance';
import { formatCurrency, formatDisplayDate } from '@/lib/expenses/format';
import type { SpentEntry } from '@/lib/expenses/types';
import { DeleteEntryDialog } from './DeleteEntryDialog';
import { OwedAmount } from './OwedAmount';

interface SpentTableProps {
  entries: readonly SpentEntry[];
  /** Deletes the entry; the table closes its confirmation dialog when this resolves. */
  onDelete: (id: string) => Promise<void>;
  /** Money the user paid from their own pocket and still has to take back from the boss. */
  amountOwed: number;
}

/** Lists money spent, newest first, with a total for the entries shown. */
export function SpentTable({ entries, onDelete, amountOwed }: SpentTableProps) {
  const [entryToDelete, setEntryToDelete] = useState<SpentEntry | null>(null);

  return (
    <section
      aria-labelledby="spent-heading"
      className="rounded-xl border bg-background shadow-sm print:border-0 print:shadow-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700"
            aria-hidden="true"
          >
            <ArrowUpRight className="size-5" />
          </span>
          <div>
            <h2 id="spent-heading" className="font-semibold">Amount used</h2>
            <p className="text-sm text-muted-foreground">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-6">
          <OwedAmount amountOwed={amountOwed} />
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total shown</p>
            <p className="text-lg font-semibold text-rose-700 tabular-nums">{formatCurrency(sumAmounts(entries))}</p>
          </div>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 p-10 text-center text-muted-foreground">
          <Inbox className="size-8" aria-hidden="true" />
          <p>No expenses for this period.</p>
          <p className="text-sm">Use &quot;Used amount&quot; to record one.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-secondary/60 text-left text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap sm:pl-6">Date</th>
                <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">Taken by</th>
                <th scope="col" className="px-4 py-3 font-medium">Reason</th>
                <th scope="col" className="px-4 py-3 font-medium">Category</th>
                <th scope="col" className="px-4 py-3 font-medium">Receipt</th>
                <th scope="col" className="px-4 py-3 text-right font-medium whitespace-nowrap">Amount</th>
                <th scope="col" className="w-14 px-4 py-3 print:hidden sm:pr-6">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b last:border-0 hover:bg-secondary/40">
                  <td className="px-4 py-3 align-top whitespace-nowrap sm:pl-6">{formatDisplayDate(entry.date)}</td>
                  <td className="px-4 py-3 align-top">{entry.takenBy}</td>
                  <td className="min-w-48 px-4 py-3 align-top">{entry.reason}</td>
                  <td className="px-4 py-3 align-top">
                    <span className="inline-flex rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium whitespace-nowrap">
                      {entry.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-top text-muted-foreground">{entry.receiptReference || '—'}</td>
                  <td className="px-4 py-3 text-right align-top font-medium whitespace-nowrap text-rose-700 tabular-nums">
                    {formatCurrency(entry.amount)}
                  </td>
                  <td className="px-4 py-2 align-top print:hidden sm:pr-6">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={`Delete ${formatCurrency(entry.amount)} entry taken by ${entry.takenBy}`}
                      onClick={() => setEntryToDelete(entry)}
                    >
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DeleteEntryDialog
        isOpen={entryToDelete !== null}
        title="Delete this entry?"
        description={
          entryToDelete
            ? `${formatCurrency(entryToDelete.amount)} taken by ${entryToDelete.takenBy} on ${formatDisplayDate(entryToDelete.date)} will be removed permanently.`
            : ''
        }
        onConfirm={async () => {
          if (entryToDelete) await onDelete(entryToDelete.id);
          setEntryToDelete(null);
        }}
        onCancel={() => setEntryToDelete(null)}
      />
    </section>
  );
}
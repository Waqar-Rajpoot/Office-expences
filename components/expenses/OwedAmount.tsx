import { Banknote } from 'lucide-react';
import { OWED_BY_LABEL } from '@/lib/expenses/constants';
import { formatCurrency } from '@/lib/expenses/format';

interface OwedAmountProps {
  /** Money the user paid from their own pocket and still has to take back. */
  amountOwed: number;
}

/** Reminder of how much to take back from the boss; renders nothing when nothing is owed. */
export function OwedAmount({ amountOwed }: OwedAmountProps) {
  if (amountOwed <= 0) return null;

  return (
    <div className="text-right">
      <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
        <Banknote className="size-3.5" aria-hidden="true" />
        To take from {OWED_BY_LABEL}
      </p>
      <p className="text-lg font-semibold text-amber-700 tabular-nums">{formatCurrency(amountOwed)}</p>
      <p className="text-xs text-muted-foreground">Paid from your pocket</p>
    </div>
  );
}
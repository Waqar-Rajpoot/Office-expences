import { formatCurrency } from '@/lib/expenses/format';
import type { BalanceSummary as BalanceSummaryData } from '@/lib/expenses/types';

interface BalanceSummaryProps {
  summary: BalanceSummaryData;
}

const STATUS_MESSAGES = {
  ok: null,
  low: 'Balance is running low. Ask for more before the next expense.',
  overspent: 'More has been spent than received. Check the entries below.',
} as const;

/** Shows the remaining balance prominently, with total received and spent beside it. */
export function BalanceSummary({ summary }: BalanceSummaryProps) {
  const statusMessage = STATUS_MESSAGES[summary.status];

  return (
    <section className="balance" aria-label="Balance summary">
      <div className="balanceMain">
        <p className="balanceLabel">Remaining balance</p>
        <p className={`balanceAmount balanceAmount-${summary.status}`}>
          {formatCurrency(summary.remaining)}
        </p>
        {statusMessage && <p className="balanceNotice" role="status">{statusMessage}</p>}
      </div>

      <dl className="balanceTotals">
        <div>
          <dt>Total received</dt>
          <dd className="amountIn">{formatCurrency(summary.totalReceived)}</dd>
        </div>
        <div>
          <dt>Total spent</dt>
          <dd className="amountOut">{formatCurrency(summary.totalSpent)}</dd>
        </div>
      </dl>

      <div
        className="usageBar"
        role="img"
        aria-label={`${summary.percentSpent} percent of received money has been spent`}
      >
        <div className="usageBarFill" style={{ width: `${summary.percentSpent}%` }} />
      </div>
      <p className="usageCaption">{summary.percentSpent}% of received money spent</p>
    </section>
  );
}

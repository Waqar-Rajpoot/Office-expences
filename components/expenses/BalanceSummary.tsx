import { ArrowDownLeft, ArrowUpRight, TriangleAlert, Wallet } from 'lucide-react';
import { OWED_BY_LABEL } from '@/lib/expenses/constants';
import { formatCurrency } from '@/lib/expenses/format';
import type { BalanceStatus, BalanceSummary as BalanceSummaryData } from '@/lib/expenses/types';

interface BalanceSummaryProps {
  summary: BalanceSummaryData;
}

const STATUS_STYLES: Record<
  BalanceStatus,
  { amount: string; bar: string; notice: ((summary: BalanceSummaryData) => string) | string | null; noticeClass: string }
> = {
  ok: { amount: 'text-white', bar: 'bg-emerald-400', notice: null, noticeClass: '' },
  low: {
    amount: 'text-amber-200',
    bar: 'bg-amber-300',
    notice: 'Balance is running low. Ask for more before the next expense.',
    noticeClass: 'bg-amber-400/15 text-amber-100',
  },
  overspent: {
    amount: 'text-rose-300',
    bar: 'bg-rose-400',
    notice: (summary) =>
      `You paid ${formatCurrency(summary.amountOwed)} more than you received. It will be cleared from the next amount ${OWED_BY_LABEL} gives you.`,
    noticeClass: 'bg-rose-400/15 text-rose-100',
  },
};

/** Shows the remaining balance prominently, with total received and spent beside it. */
export function BalanceSummary({ summary }: BalanceSummaryProps) {
  const style = STATUS_STYLES[summary.status];
  const isOverspent = summary.status === 'overspent';
  const notice = typeof style.notice === 'function' ? style.notice(summary) : style.notice;

  return (
    <section
      aria-label="Balance summary"
      className="grid gap-5 rounded-xl bg-primary p-6 text-primary-foreground shadow-sm print:border print:border-black print:bg-white print:text-black print:shadow-none"
    >
      <div className="grid gap-1">
        <p className="flex items-center gap-2 text-sm text-primary-foreground/70 print:text-black">
          <Wallet className="size-4" aria-hidden="true" />
          {isOverspent ? `${OWED_BY_LABEL} owes you` : 'Remaining balance'}
        </p>
        <p className={`text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl print:text-black ${style.amount}`}>
          {formatCurrency(isOverspent ? summary.amountOwed : summary.remaining)}
        </p>
        {notice && (
          <p
            role="status"
            className={`mt-2 flex items-start gap-2 rounded-md px-3 py-2 text-sm print:text-black ${style.noticeClass}`}
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {notice}
          </p>
        )}
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-lg bg-white/10 p-4 print:bg-transparent">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300 print:text-black"
            aria-hidden="true"
          >
            <ArrowDownLeft className="size-5" />
          </span>
          <div>
            <dt className="text-sm text-primary-foreground/70 print:text-black">Total received</dt>
            <dd className="text-xl font-semibold tabular-nums">{formatCurrency(summary.totalReceived)}</dd>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg bg-white/10 p-4 print:bg-transparent">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-400/20 text-rose-300 print:text-black"
            aria-hidden="true"
          >
            <ArrowUpRight className="size-5" />
          </span>
          <div>
            <dt className="text-sm text-primary-foreground/70 print:text-black">Total spent</dt>
            <dd className="text-xl font-semibold tabular-nums">{formatCurrency(summary.totalSpent)}</dd>
          </div>
        </div>
      </dl>

      <div className="grid gap-2">
        <div
          role="progressbar"
          aria-label="Share of received money already spent"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.percentSpent}
          className="h-2 overflow-hidden rounded-full bg-white/20 print:border print:border-black print:bg-transparent"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none print:bg-black ${style.bar}`}
            style={{ width: `${summary.percentSpent}%` }}
          />
        </div>
        <p className="text-sm text-primary-foreground/70 print:text-black">
          {summary.percentSpent}% of received money spent
        </p>
      </div>
    </section>
  );
}
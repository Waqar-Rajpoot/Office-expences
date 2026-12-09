'use client';

import { useMemo, useState } from 'react';
import { APP_CONFIG } from '@/lib/config';
import { calculateBalance } from '@/lib/expenses/balance';
import { filterByDateRange, isRangeValid, sortNewestFirst } from '@/lib/expenses/filters';
import type { DateRange } from '@/lib/expenses/types';
import { AddAmountForm } from './AddAmountForm';
import { BalanceSummary } from './BalanceSummary';
import { DateRangeFilter } from './DateRangeFilter';
import { ExportCsvButton } from './ExportCsvButton';
import { ReceivedTable } from './ReceivedTable';
import { SpentTable } from './SpentTable';
import { UsedAmountForm } from './UsedAmountForm';
import { useLedger } from './useLedger';

const NO_DATE_LIMIT: DateRange = { from: '', to: '' };

/** Page-level composition: balance, entry forms, date filter, and the two ledgers. */
export function ExpensesView() {
  const { ledger, isReady, errorMessage, addReceived, addSpent, removeReceived, removeSpent } = useLedger();
  const [range, setRange] = useState<DateRange>(NO_DATE_LIMIT);

  // The balance always covers every entry; the date filter only narrows the tables and exports.
  const balance = useMemo(
    () => calculateBalance(ledger.received, ledger.spent, APP_CONFIG.lowBalanceThreshold),
    [ledger],
  );

  const activeRange = isRangeValid(range) ? range : NO_DATE_LIMIT;
  const visibleReceived = useMemo(
    () => sortNewestFirst(filterByDateRange(ledger.received, activeRange)),
    [ledger.received, activeRange],
  );
  const visibleSpent = useMemo(
    () => sortNewestFirst(filterByDateRange(ledger.spent, activeRange)),
    [ledger.spent, activeRange],
  );

  return (
    <main className="page">
      <header className="pageHeader">
        <h1>{APP_CONFIG.appTitle}</h1>
        {isReady && (
          <div className="toolbar noPrint">
            <ExportCsvButton received={visibleReceived} spent={visibleSpent} />
            <button className="button buttonSecondary" type="button" onClick={() => window.print()}>
              Print report
            </button>
          </div>
        )}
      </header>

      {!isReady ? (
        <p className="empty">Loading your records…</p>
      ) : (
        <>
          {errorMessage && (
            <p className="banner" role="alert">{errorMessage}</p>
          )}

          <BalanceSummary summary={balance} />

          <div className="formGrid noPrint">
            <AddAmountForm onAddEntry={addReceived} />
            <UsedAmountForm remainingBalance={balance.remaining} onAddEntry={addSpent} />
          </div>

          <div className="noPrint">
            <DateRangeFilter range={range} onChange={setRange} />
          </div>

          <ReceivedTable entries={visibleReceived} onDelete={removeReceived} />
          <SpentTable entries={visibleSpent} onDelete={removeSpent} />
        </>
      )}
    </main>
  );
}

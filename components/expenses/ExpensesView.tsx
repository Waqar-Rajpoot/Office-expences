"use client";

import { TriangleAlert, Printer, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { APP_CONFIG } from "@/lib/config";
import { calculateBalance } from "@/lib/expenses/balance";
import {
  filterByDateRange,
  isRangeValid,
  sortNewestFirst,
} from "@/lib/expenses/filters";
import type { ActionResult, DateRange } from "@/lib/expenses/types";
import { AddAmountForm } from "./AddAmountForm";
import { AnimatedLoader } from "./AnimatedLoader";
import { BalanceSummary } from "./BalanceSummary";
import { DateRangeFilter } from "./DateRangeFilter";
import { ExportPdfButton } from "./ExportPdfButton";
import { ReceivedTable } from "./ReceivedTable";
import { SpentTable } from "./SpentTable";
import { UsedAmountForm } from "./UsedAmountForm";
import { useLedger } from "./useLedger";

const NO_DATE_LIMIT: DateRange = { from: "", to: "" };

/** Shows a toast for the outcome of a delete. */
function reportDeleteResult(result: ActionResult) {
  if (result.ok) toast.success("Entry deleted");
  else
    toast.error("Could not delete the entry", { description: result.message });
}

/** Page-level composition: balance, entry forms, date filter, and the two ledgers. */
export function ExpensesView() {
  const {
    ledger,
    isReady,
    loadErrorMessage,
    addReceived,
    addSpent,
    removeReceived,
    removeSpent,
  } = useLedger();
  const [range, setRange] = useState<DateRange>(NO_DATE_LIMIT);

  // The balance always covers every entry; the date filter only narrows the tables and exports.
  const balance = useMemo(
    () =>
      calculateBalance(
        ledger.received,
        ledger.spent,
        APP_CONFIG.lowBalanceThreshold,
      ),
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

  async function deleteReceivedEntry(id: string) {
    reportDeleteResult(await removeReceived(id));
  }

  async function deleteSpentEntry(id: string) {
    reportDeleteResult(await removeSpent(id));
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 pb-16 print:max-w-none print:p-0">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground print:hidden"
            aria-hidden="true"
          >
            <Wallet className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {APP_CONFIG.appTitle}
            </h1>
            <p className="text-sm text-muted-foreground">
              Money received, money used, and what is left.
            </p>
          </div>
        </div>

        {isReady && (
          <div className="flex flex-wrap gap-2 print:hidden">
            <ExportPdfButton
              title={APP_CONFIG.appTitle}
              received={visibleReceived}
              spent={visibleSpent}
              remainingBalance={balance.remaining}
              range={activeRange}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
            >
              <Printer />
              Print report
            </Button>
          </div>
        )}
      </header>

      {!isReady ? (
        <AnimatedLoader />
      ) : (
        <div className="animate-fade-in grid gap-6">
          {loadErrorMessage && (
            <div
              className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive"
              role="alert"
            >
              <TriangleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{loadErrorMessage} Refresh the page to try again.</p>
            </div>
          )}

          <BalanceSummary summary={balance} />

          <div className="grid items-start gap-6 lg:grid-cols-2 print:hidden">
            <AddAmountForm onAddEntry={addReceived} />
            <UsedAmountForm
              remainingBalance={balance.remaining}
              onAddEntry={addSpent}
            />
          </div>

          <div className="print:hidden">
            <DateRangeFilter range={range} onChange={setRange} />
          </div>

          <ReceivedTable
            entries={visibleReceived}
            onDelete={deleteReceivedEntry}
            amountOwed={balance.amountOwed}
          />
          <SpentTable
            entries={visibleSpent}
            onDelete={deleteSpentEntry}
            amountOwed={balance.amountOwed}
          />
        </div>
      )}
    </main>
  );
}

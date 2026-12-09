'use client';

import { buildReportCsv } from '@/lib/expenses/csv';
import { todayIsoDate } from '@/lib/expenses/format';
import type { ReceivedEntry, SpentEntry } from '@/lib/expenses/types';

interface ExportCsvButtonProps {
  received: readonly ReceivedEntry[];
  spent: readonly SpentEntry[];
}

/** Downloads the entries currently shown as a CSV file that opens in Excel. */
export function ExportCsvButton({ received, spent }: ExportCsvButtonProps) {
  function downloadReport() {
    // The byte-order mark makes Excel read the file as UTF-8.
    const blob = new Blob(['\uFEFF', buildReportCsv(received, spent)], { type: 'text/csv;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `expense-report-${todayIsoDate()}.csv`;
    link.click();
    URL.revokeObjectURL(downloadUrl);
  }

  return (
    <button className="button buttonSecondary" type="button" onClick={downloadReport}>
      Download CSV
    </button>
  );
}

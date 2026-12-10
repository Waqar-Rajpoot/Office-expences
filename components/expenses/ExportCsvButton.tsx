'use client';

import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { buildReportCsv } from '@/lib/expenses/csv';
import { todayIsoDate } from '@/lib/expenses/format';
import type { ReceivedEntry, SpentEntry } from '@/lib/expenses/types';

interface ExportCsvButtonProps {
  received: readonly ReceivedEntry[];
  spent: readonly SpentEntry[];
}

/** Downloads the entries currently shown as a CSV file that opens in Excel. */
export function ExportCsvButton({ received, spent }: ExportCsvButtonProps) {
  const hasEntries = received.length > 0 || spent.length > 0;

  function downloadReport() {
    // The byte-order mark makes Excel read the file as UTF-8.
    const blob = new Blob(['\uFEFF', buildReportCsv(received, spent)], { type: 'text/csv;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `expense-report-${todayIsoDate()}.csv`;
    link.click();
    URL.revokeObjectURL(downloadUrl);
    toast.success('CSV downloaded', { description: `${received.length + spent.length} entries exported.` });
  }

  return (
    <Button type="button" variant="outline" onClick={downloadReport} disabled={!hasEntries}>
      <Download />
      Download CSV
    </Button>
  );
}
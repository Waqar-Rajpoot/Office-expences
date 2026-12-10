'use client';

import { FileDown } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { exportLedgerPdf, type PdfReportInput } from '@/lib/expenses/exportPdf';

/** Downloads the currently visible entries as a PDF. Replaces ExportCsvButton. */
export function ExportPdfButton(props: PdfReportInput) {
  const [isExporting, setIsExporting] = useState(false);
  const hasNothingToExport = props.received.length === 0 && props.spent.length === 0;

  async function handleClick() {
    setIsExporting(true);
    try {
      await exportLedgerPdf(props);
      toast.success('PDF downloaded');
    } catch (error) {
      toast.error('Could not create the PDF', {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <Button type="button" variant="outline" onClick={handleClick} disabled={hasNothingToExport || isExporting}>
      <FileDown className={isExporting ? 'animate-pulse' : undefined} />
      {isExporting ? 'Preparing PDF…' : 'Download PDF'}
    </Button>
  );
}
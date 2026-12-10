import { OWED_BY_LABEL } from './constants';
import type { DateRange } from './types';

export interface PdfEntry {
  date: string;
  amount: number;
  note?: string;
}

export interface PdfReportInput {
  title: string;
  received: readonly PdfEntry[];
  spent: readonly PdfEntry[];
  remainingBalance: number;
  range: DateRange;
}

export const PDF_EXPORT_CONFIG = {
  fileNamePrefix: 'office-expenses',
  locale: 'en-PK',
  currencyLabel: 'PKR',
  headerColor: [37, 99, 235] as [number, number, number],
};

function formatAmount(amount: number): string {
  return `${PDF_EXPORT_CONFIG.currencyLabel} ${amount.toLocaleString(PDF_EXPORT_CONFIG.locale)}`;
}

/** "Remaining balance: PKR 500", or who owes the user when the balance is negative. */
function describeBalance(remainingBalance: number): string {
  if (remainingBalance < 0) return `${OWED_BY_LABEL} owes you: ${formatAmount(-remainingBalance)}`;
  return `Remaining balance: ${formatAmount(remainingBalance)}`;
}

function sumAmounts(entries: readonly PdfEntry[]): number {
  return entries.reduce((total, entry) => total + (Number.isFinite(entry.amount) ? entry.amount : 0), 0);
}

function describeRange({ from, to }: DateRange): string {
  if (!from && !to) return 'All dates';
  return `${from || 'Start'} to ${to || 'Today'}`;
}

export async function exportLedgerPdf(input: PdfReportInput): Promise<void> {
  const { title, received, spent, remainingBalance, range } = input;
  if (received.length === 0 && spent.length === 0) {
    throw new Error('There are no entries to export.');
  }

  const [{ default: JsPdf }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new JsPdf();
  const today = new Date().toISOString().slice(0, 10);
  const pageHeight = doc.internal.pageSize.getHeight();
  let cursorY = 18;

  doc.setFontSize(16);
  doc.text(title, 14, cursorY);
  doc.setFontSize(10);
  doc.text(`Generated on ${today}  |  Period: ${describeRange(range)}`, 14, (cursorY += 7));
  doc.setFontSize(12);
  doc.text(describeBalance(remainingBalance), 14, (cursorY += 9));
  cursorY += 6;

  const sections = [
    { heading: 'Money received', entries: received },
    { heading: 'Money used', entries: spent },
  ];

  for (const { heading, entries } of sections) {
    if (cursorY > pageHeight - 40) {
      doc.addPage();
      cursorY = 18;
    }
    doc.setFontSize(12);
    doc.text(heading, 14, cursorY);

    if (entries.length === 0) {
      doc.setFontSize(10);
      doc.text('No entries in this period.', 14, cursorY + 7);
      cursorY += 16;
      continue;
    }

    autoTable(doc, {
      startY: cursorY + 3,
      head: [['Date', 'Note', 'Amount']],
      body: entries.map((entry) => [entry.date, entry.note ?? '', formatAmount(entry.amount)]),
      foot: [['', 'Total', formatAmount(sumAmounts(entries))]],
      headStyles: { fillColor: PDF_EXPORT_CONFIG.headerColor },
      footStyles: { fillColor: [241, 245, 249], textColor: 20, fontStyle: 'bold' },
      columnStyles: { 2: { halign: 'right' } },
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  }

  doc.save(`${PDF_EXPORT_CONFIG.fileNamePrefix}-${today}.pdf`);
}
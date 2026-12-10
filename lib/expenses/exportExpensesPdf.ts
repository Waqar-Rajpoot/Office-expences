import type { ExpenseRecord } from "./types";
import { summarizeExpenses } from "./summarizeExpenses";

export const PDF_EXPORT_CONFIG = {
  title: "Office Expense Tracker",
  fileNamePrefix: "office-expenses",
  locale: "en-PK",
  currencyLabel: "PKR", // change to your currency
  headerColor: [37, 99, 235] as [number, number, number],
} as const;

/** Formats a number for display in the PDF, e.g. "PKR 12,500". */
function formatMoney(amount: number): string {
  return `${PDF_EXPORT_CONFIG.currencyLabel} ${amount.toLocaleString(PDF_EXPORT_CONFIG.locale)}`;
}

/**
 * Builds and downloads a PDF of the given expense records.
 * jsPDF is loaded on demand so it does not slow the initial page load.
 *
 * @param records Rows to include. Must not be empty.
 * @throws Error when there is nothing to export.
 */
export async function exportExpensesPdf(records: readonly ExpenseRecord[]): Promise<void> {
  if (records.length === 0) {
    throw new Error("There are no records to export.");
  }

  const [{ default: JsPdf }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new JsPdf();
  const summary = summarizeExpenses(records);
  const today = new Date().toISOString().slice(0, 10);

  doc.setFontSize(16);
  doc.text(PDF_EXPORT_CONFIG.title, 14, 18);
  doc.setFontSize(10);
  doc.text(`Generated on ${today}`, 14, 25);

  autoTable(doc, {
    startY: 32,
    head: [["Date", "Description", "Type", "Amount"]],
    body: records.map((r) => [
      r.date,
      r.description,
      r.kind === "received" ? "Received" : "Spent",
      formatMoney(r.amount),
    ]),
    headStyles: { fillColor: [...PDF_EXPORT_CONFIG.headerColor] },
    columnStyles: { 3: { halign: "right" } },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  doc.setFontSize(11);
  doc.text(`Received: ${formatMoney(summary.totalReceived)}`, 14, finalY + 10);
  doc.text(`Spent: ${formatMoney(summary.totalSpent)}`, 14, finalY + 17);
  doc.text(`Left: ${formatMoney(summary.balance)}`, 14, finalY + 24);

  doc.save(`${PDF_EXPORT_CONFIG.fileNamePrefix}-${today}.pdf`);
}
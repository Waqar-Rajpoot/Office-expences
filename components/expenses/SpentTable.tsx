import { sumAmounts } from '@/lib/expenses/balance';
import { formatCurrency, formatDisplayDate } from '@/lib/expenses/format';
import type { SpentEntry } from '@/lib/expenses/types';

interface SpentTableProps {
  entries: readonly SpentEntry[];
  onDelete: (id: string) => void;
}

/** Lists money spent, newest first, with a total for the entries shown. */
export function SpentTable({ entries, onDelete }: SpentTableProps) {
  return (
    <section className="tableSection" aria-labelledby="spent-heading">
      <h2 id="spent-heading">Amount used</h2>
      {entries.length === 0 ? (
        <p className="empty">No expenses for this period. Use "Used amount" to record one.</p>
      ) : (
        <div className="tableScroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Taken by</th>
                <th scope="col">Reason</th>
                <th scope="col">Category</th>
                <th scope="col">Receipt</th>
                <th scope="col" className="numeric">Amount</th>
                <th scope="col" className="noPrint"><span className="visuallyHidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{formatDisplayDate(entry.date)}</td>
                  <td>{entry.takenBy}</td>
                  <td className="wrap">{entry.reason}</td>
                  <td>{entry.category}</td>
                  <td>{entry.receiptReference}</td>
                  <td className="numeric amountOut">{formatCurrency(entry.amount)}</td>
                  <td className="noPrint">
                    <button
                      className="linkButton"
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete the ${formatCurrency(entry.amount)} entry taken by ${entry.takenBy}?`)) {
                          onDelete(entry.id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={5}>Total shown</th>
                <td className="numeric amountOut">{formatCurrency(sumAmounts(entries))}</td>
                <td className="noPrint" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}

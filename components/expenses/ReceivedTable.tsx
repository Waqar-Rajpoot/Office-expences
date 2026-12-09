import { sumAmounts } from '@/lib/expenses/balance';
import { formatCurrency, formatDisplayDate } from '@/lib/expenses/format';
import type { ReceivedEntry } from '@/lib/expenses/types';

interface ReceivedTableProps {
  entries: readonly ReceivedEntry[];
  onDelete: (id: string) => void;
}

/** Lists money received, newest first, with a total for the entries shown. */
export function ReceivedTable({ entries, onDelete }: ReceivedTableProps) {
  return (
    <section className="tableSection" aria-labelledby="received-heading">
      <h2 id="received-heading">Amount received</h2>
      {entries.length === 0 ? (
        <p className="empty">No amounts received for this period. Use "Add amount" to record one.</p>
      ) : (
        <div className="tableScroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Given by</th>
                <th scope="col">Note</th>
                <th scope="col" className="numeric">Amount</th>
                <th scope="col" className="noPrint"><span className="visuallyHidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{formatDisplayDate(entry.date)}</td>
                  <td>{entry.givenBy}</td>
                  <td>{entry.note}</td>
                  <td className="numeric amountIn">{formatCurrency(entry.amount)}</td>
                  <td className="noPrint">
                    <button
                      className="linkButton"
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete the ${formatCurrency(entry.amount)} entry from ${entry.givenBy}?`)) {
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
                <th scope="row" colSpan={3}>Total shown</th>
                <td className="numeric amountIn">{formatCurrency(sumAmounts(entries))}</td>
                <td className="noPrint" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}

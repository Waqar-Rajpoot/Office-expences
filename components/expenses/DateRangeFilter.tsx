import { isRangeValid } from '@/lib/expenses/filters';
import type { DateRange } from '@/lib/expenses/types';
import { FormField } from './FormField';

interface DateRangeFilterProps {
  range: DateRange;
  onChange: (range: DateRange) => void;
}

/** From/to date inputs that limit the tables, the CSV export, and the printed report. */
export function DateRangeFilter({ range, onChange }: DateRangeFilterProps) {
  const isActive = Boolean(range.from || range.to);
  const rangeError = isRangeValid(range) ? undefined : '"From" must be on or before "To"';

  return (
    <section className="filter" aria-label="Filter by date">
      <FormField label="From" htmlFor="filter-from">
        <input
          id="filter-from"
          type="date"
          value={range.from}
          onChange={(event) => onChange({ ...range, from: event.target.value })}
        />
      </FormField>
      <FormField label="To" htmlFor="filter-to" error={rangeError}>
        <input
          id="filter-to"
          type="date"
          value={range.to}
          onChange={(event) => onChange({ ...range, to: event.target.value })}
        />
      </FormField>
      {isActive && (
        <button className="button buttonSecondary" type="button" onClick={() => onChange({ from: '', to: '' })}>
          Clear dates
        </button>
      )}
    </section>
  );
}

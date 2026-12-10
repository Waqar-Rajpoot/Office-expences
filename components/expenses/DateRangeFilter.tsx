import { CalendarRange, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isRangeValid } from '@/lib/expenses/filters';
import type { DateRange } from '@/lib/expenses/types';
import { FormField, fieldAriaProps } from './FormField';

interface DateRangeFilterProps {
  range: DateRange;
  onChange: (range: DateRange) => void;
}

/** From/to date inputs that limit the tables, the CSV export, and the printed report. */
export function DateRangeFilter({ range, onChange }: DateRangeFilterProps) {
  const isActive = Boolean(range.from || range.to);
  const rangeError = isRangeValid(range) ? undefined : '"From" must be on or before "To"';

  return (
    <section aria-label="Filter by date" className="grid gap-3 rounded-xl border bg-background p-4 shadow-sm sm:px-6">
      <div className="flex flex-wrap items-end gap-4">
        <p className="flex items-center gap-2 pb-2 text-sm font-medium text-muted-foreground">
          <CalendarRange className="size-4" aria-hidden="true" />
          Report period
        </p>
        <div className="w-full sm:w-44">
          <FormField label="From" htmlFor="filter-from">
            <Input
              type="date"
              value={range.from}
              onChange={(event) => onChange({ ...range, from: event.target.value })}
              {...fieldAriaProps('filter-from')}
            />
          </FormField>
        </div>
        <div className="w-full sm:w-44">
          <FormField label="To" htmlFor="filter-to" error={rangeError}>
            <Input
              type="date"
              value={range.to}
              onChange={(event) => onChange({ ...range, to: event.target.value })}
              {...fieldAriaProps('filter-to', rangeError)}
            />
          </FormField>
        </div>
        {isActive && (
          <Button type="button" variant="ghost" onClick={() => onChange({ from: '', to: '' })}>
            <X />
            Clear dates
          </Button>
        )}
      </div>
      {isActive && (
        <p className="text-sm text-muted-foreground">
          The tables, CSV and printed report show this period only. The balance above always covers every entry.
        </p>
      )}
    </section>
  );
}
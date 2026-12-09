import { describe, expect, it } from 'vitest';
import { calculateBalance, sumAmounts } from './balance';
import { buildReportCsv } from './csv';
import { filterByDateRange } from './filters';
import { createSpentInputSchema } from './validation';

describe('sumAmounts', () => {
  it('avoids floating-point drift', () => {
    expect(sumAmounts([{ amount: 0.1 }, { amount: 0.2 }])).toBe(0.3);
  });
});

describe('calculateBalance', () => {
  it('returns received minus spent', () => {
    const summary = calculateBalance([{ amount: 10000 }], [{ amount: 2500.5 }], 1000);
    expect(summary).toMatchObject({ totalReceived: 10000, totalSpent: 2500.5, remaining: 7499.5, status: 'ok' });
  });

  it('flags a low balance', () => {
    expect(calculateBalance([{ amount: 1000 }], [{ amount: 900 }], 500).status).toBe('low');
  });

  it('flags overspending', () => {
    expect(calculateBalance([{ amount: 100 }], [{ amount: 150 }], 50).status).toBe('overspent');
  });
});

describe('filterByDateRange', () => {
  const entries = [{ date: '2026-01-05' }, { date: '2026-02-10' }, { date: '2026-03-15' }];
  it('is inclusive on both ends', () => {
    expect(filterByDateRange(entries, { from: '2026-02-10', to: '2026-03-15' })).toHaveLength(2);
  });
  it('treats empty sides as unlimited', () => {
    expect(filterByDateRange(entries, { from: '', to: '' })).toHaveLength(3);
  });
});

describe('createSpentInputSchema', () => {
  const validEntry = {
    date: '2026-01-05',
    amount: 500,
    takenBy: 'Ali',
    reason: 'Printer paper',
    category: 'Stationery',
    receiptReference: '',
  };

  it('accepts an amount within the remaining balance', () => {
    expect(createSpentInputSchema(500).safeParse(validEntry).success).toBe(true);
  });

  it('rejects a future date unless the latest allowed date is moved forward', () => {
    const futureEntry = { ...validEntry, date: '2999-01-01' };
    expect(createSpentInputSchema(500).safeParse(futureEntry).success).toBe(false);
    expect(createSpentInputSchema(500, '2999-01-01').safeParse(futureEntry).success).toBe(true);
  });

  it('rejects an amount above the remaining balance', () => {
    expect(createSpentInputSchema(499.99).safeParse(validEntry).success).toBe(false);
  });
});

describe('buildReportCsv', () => {
  it('neutralises formulas in text cells', () => {
    const csv = buildReportCsv(
      [{ id: '1', date: '2026-01-05', amount: 100, givenBy: '=HYPERLINK("x")', note: '', createdAt: '' }],
      [],
    );
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });
});

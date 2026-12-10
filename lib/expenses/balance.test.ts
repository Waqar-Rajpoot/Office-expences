import { describe, expect, it } from 'vitest';
import { calculateBalance, calculateOverspend, sumAmounts } from './balance';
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

  it('reports the amount owed back when more was handed out than received', () => {
    const summary = calculateBalance([{ amount: 1000 }], [{ amount: 1200 }], 500);
    expect(summary).toMatchObject({ remaining: -200, amountOwed: 200, status: 'overspent' });
  });

  it('clears the owed amount when new money is received', () => {
    const summary = calculateBalance([{ amount: 1000 }, { amount: 500 }], [{ amount: 1200 }], 100);
    expect(summary).toMatchObject({ remaining: 300, amountOwed: 0, status: 'ok' });
  });

  it('owes nothing when the balance is not negative', () => {
    expect(calculateBalance([{ amount: 1000 }], [{ amount: 400 }], 100).amountOwed).toBe(0);
  });
});

describe('calculateOverspend', () => {
  it('is 0 when the amount fits within the balance', () => {
    expect(calculateOverspend(1000, 1000)).toBe(0);
  });

  it('returns the part above the balance', () => {
    expect(calculateOverspend(1000, 1200)).toBe(200);
  });

  it('treats the whole amount as extra when the balance is already negative', () => {
    expect(calculateOverspend(-200, 300)).toBe(300);
  });

  it('ignores an empty or invalid amount', () => {
    expect(calculateOverspend(1000, Number.NaN)).toBe(0);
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

  it('accepts a normal amount', () => {
    expect(createSpentInputSchema().safeParse(validEntry).success).toBe(true);
  });

  it('rejects a future date unless the latest allowed date is moved forward', () => {
    const futureEntry = { ...validEntry, date: '2999-01-01' };
    expect(createSpentInputSchema().safeParse(futureEntry).success).toBe(false);
    expect(createSpentInputSchema('2999-01-01').safeParse(futureEntry).success).toBe(true);
  });

  it('accepts any amount, even one above the remaining balance', () => {
    expect(createSpentInputSchema().safeParse({ ...validEntry, amount: 1200 }).success).toBe(true);
  });

  it('still rejects a zero amount', () => {
    expect(createSpentInputSchema().safeParse({ ...validEntry, amount: 0 }).success).toBe(false);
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
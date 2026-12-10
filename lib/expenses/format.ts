// import { APP_CONFIG } from '@/lib/config';

// const currencyFormatter = new Intl.NumberFormat(APP_CONFIG.locale, {
//   style: 'currency',
//   currency: APP_CONFIG.currencyCode,
//   minimumFractionDigits: 0,
//   maximumFractionDigits: 2,
// });

// const dateFormatter = new Intl.DateTimeFormat(APP_CONFIG.locale, {
//   day: 'numeric',
//   month: 'short',
//   year: 'numeric',
// });

// /** Formats a number as money using the configured currency and locale. */
// export function formatCurrency(amount: number): string {
//   return currencyFormatter.format(amount);
// }

// /** Formats a YYYY-MM-DD string for display, without time-zone shifts. */
// export function formatDisplayDate(isoDate: string): string {
//   const [year, month, day] = isoDate.split('-').map(Number);
//   if (!year || !month || !day) return isoDate;
//   return dateFormatter.format(new Date(year, month - 1, day));
// }

// function toIsoDate(date: Date): string {
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${date.getFullYear()}-${month}-${day}`;
// }

// /** Today's date in the current time zone, as YYYY-MM-DD. */
// export function todayIsoDate(): string {
//   return toIsoDate(new Date());
// }

// /** Today's date shifted by a whole number of days, as YYYY-MM-DD. */
// export function shiftedTodayIsoDate(days: number): string {
//   const date = new Date();
//   date.setDate(date.getDate() + days);
//   return toIsoDate(date);
// }





import { APP_CONFIG } from '@/lib/config';

const currencyFormatOptions = { style: 'currency', currency: APP_CONFIG.currencyCode } as const;

/** Whole amounts show without decimals (Rs 1,200). */
const wholeAmountFormatter = new Intl.NumberFormat(APP_CONFIG.locale, {
  ...currencyFormatOptions,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Amounts with paise always show two decimals (Rs 1,200.50), never one (Rs 1,200.5). */
const preciseAmountFormatter = new Intl.NumberFormat(APP_CONFIG.locale, {
  ...currencyFormatOptions,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat(APP_CONFIG.locale, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** Formats a number as money using the configured currency and locale. */
export function formatCurrency(amount: number): string {
  return (Number.isInteger(amount) ? wholeAmountFormatter : preciseAmountFormatter).format(amount);
}

/** Formats a YYYY-MM-DD string for display, without time-zone shifts. */
export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return dateFormatter.format(new Date(year, month - 1, day));
}

/** Today's date in the current time zone, as YYYY-MM-DD. */
function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Today's date in the current time zone, as YYYY-MM-DD. */
export function todayIsoDate(): string {
  return toIsoDate(new Date());
}

/** Today's date shifted by a whole number of days, as YYYY-MM-DD. */
export function shiftedTodayIsoDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}
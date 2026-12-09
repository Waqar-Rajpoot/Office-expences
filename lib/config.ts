// /**
//  * The only place that reads environment variables.
//  * Next.js inlines NEXT_PUBLIC_* values only when they are accessed literally,
//  * so each variable is referenced by its full name below.
//  */

// function readNumber(rawValue: string | undefined, fallback: number): number {
//   const parsedValue = Number(rawValue);
//   return rawValue !== undefined && rawValue.trim() !== '' && Number.isFinite(parsedValue)
//     ? parsedValue
//     : fallback;
// }

// export const APP_CONFIG = {
//   appTitle: process.env.NEXT_PUBLIC_APP_TITLE ?? 'Office Expense Tracker',
//   currencyCode: process.env.NEXT_PUBLIC_CURRENCY_CODE ?? 'PKR',
//   locale: process.env.NEXT_PUBLIC_LOCALE ?? 'en-PK',
//   lowBalanceThreshold: readNumber(process.env.NEXT_PUBLIC_LOW_BALANCE_THRESHOLD, 5000),
// } as const;

// /**
//  * Database settings. Read on demand, on the server only: MONGODB_URI has no NEXT_PUBLIC_ prefix,
//  * so Next.js never sends it to the browser. Throws a clear error when the URI is missing.
//  */
// export function getDatabaseConfig() {
//   const uri = process.env.MONGODB_URI;
//   if (!uri) {
//     throw new Error('MONGODB_URI is not set. Copy .env.example to .env.local and add your connection string.');
//   }
//   return { uri, databaseName: process.env.MONGODB_DB_NAME ?? 'office_expenses' } as const;
// }




/**
 * The only place that reads environment variables.
 * Next.js inlines NEXT_PUBLIC_* values only when they are accessed literally,
 * so each variable is referenced by its full name below.
 */

function readNumber(rawValue: string | undefined, fallback: number): number {
  const parsedValue = Number(rawValue);
  return rawValue !== undefined && rawValue.trim() !== '' && Number.isFinite(parsedValue)
    ? parsedValue
    : fallback;
}

export const APP_CONFIG = {
  appTitle: process.env.NEXT_PUBLIC_APP_TITLE ?? 'Office Expense Tracker',
  currencyCode: process.env.NEXT_PUBLIC_CURRENCY_CODE ?? 'PKR',
  locale: process.env.NEXT_PUBLIC_LOCALE ?? 'en-PK',
  lowBalanceThreshold: readNumber(process.env.NEXT_PUBLIC_LOW_BALANCE_THRESHOLD, 5000),
} as const;

/**
 * Database settings. Read on demand, on the server only: MONGODB_URI has no NEXT_PUBLIC_ prefix,
 * so Next.js never sends it to the browser. Throws a clear error when the URI is missing.
 */
export function getDatabaseConfig() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env.local and add your connection string.');
  }
  const dnsServers = (process.env.MONGODB_DNS_SERVERS ?? '')
    .split(',')
    .map((server) => server.trim())
    .filter(Boolean);
  return { uri, databaseName: process.env.MONGODB_DB_NAME ?? 'office_expenses', dnsServers } as const;
}
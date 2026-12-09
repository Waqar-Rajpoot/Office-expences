// import 'server-only';
// import mongoose from 'mongoose';
// import { getDatabaseConfig } from '@/lib/config';

// /** Fail fast with a readable error instead of hanging when the database is unreachable. */
// const SERVER_SELECTION_TIMEOUT_MS = 5000;

// interface ConnectionCache {
//   connection: typeof mongoose | null;
//   pendingConnection: Promise<typeof mongoose> | null;
// }

// declare global {
//   // Survives hot reloads in development, which would otherwise open a new connection on every edit.
//   var mongooseConnectionCache: ConnectionCache | undefined;
// }

// const cache: ConnectionCache = (globalThis.mongooseConnectionCache ??= {
//   connection: null,
//   pendingConnection: null,
// });

// /**
//  * Returns a shared Mongoose connection, creating it on first use.
//  * Call this at the start of every server function that touches the database.
//  */
// export async function connectToDatabase(): Promise<typeof mongoose> {
//   if (cache.connection) return cache.connection;

//   if (!cache.pendingConnection) {
//     const { uri, databaseName } = getDatabaseConfig();
//     cache.pendingConnection = mongoose.connect(uri, {
//       dbName: databaseName,
//       // Queries must wait for a real connection rather than silently queueing in serverless runtimes.
//       bufferCommands: false,
//       serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
//     });
//   }

//   try {
//     cache.connection = await cache.pendingConnection;
//   } catch (error) {
//     // Allow the next request to retry instead of caching a failed attempt.
//     cache.pendingConnection = null;
//     throw error;
//   }
//   return cache.connection;
// }






import 'server-only';
import { setServers } from 'node:dns';
import mongoose from 'mongoose';
import { getDatabaseConfig } from '@/lib/config';

/** Fail fast with a readable error instead of hanging when the database is unreachable. */
const SERVER_SELECTION_TIMEOUT_MS = 5000;

interface ConnectionCache {
  connection: typeof mongoose | null;
  pendingConnection: Promise<typeof mongoose> | null;
}

declare global {
  // Survives hot reloads in development, which would otherwise open a new connection on every edit.
  var mongooseConnectionCache: ConnectionCache | undefined;
}

const cache: ConnectionCache = (globalThis.mongooseConnectionCache ??= {
  connection: null,
  pendingConnection: null,
});

/**
 * Returns a shared Mongoose connection, creating it on first use.
 * Call this at the start of every server function that touches the database.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.connection) return cache.connection;

  if (!cache.pendingConnection) {
    const { uri, databaseName, dnsServers } = getDatabaseConfig();
    // Some networks block the SRV lookup Atlas needs (querySrv ENOTFOUND); public DNS servers avoid that.
    if (dnsServers.length > 0) setServers(dnsServers);
    cache.pendingConnection = mongoose.connect(uri, {
      dbName: databaseName,
      // Queries must wait for a real connection rather than silently queueing in serverless runtimes.
      bufferCommands: false,
      serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
    });
  }

  try {
    cache.connection = await cache.pendingConnection;
  } catch (error) {
    // Allow the next request to retry instead of caching a failed attempt.
    cache.pendingConnection = null;
    throw error;
  }
  return cache.connection;
}
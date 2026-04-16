/**
 * eventsCacheService.js
 *
 * Thin wrapper around expo-sqlite that caches the events list locally.
 * Strategy: stale-while-revalidate.
 *   1. Read from SQLite immediately (fast, offline-capable).
 *   2. Fetch from network in the background.
 *   3. Write fresh data back to SQLite for next launch.
 *
 * Web builds use an in-memory fallback because the SQLite bridge can stall
 * before the first request completes in Expo web.
 */
import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'ticketly.db';
const TABLE = 'events_cache';
const isWeb = Platform.OS === 'web';

let _db = null;
let webCache = [];

async function getDb() {
  if (isWeb) return null;
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync(DB_NAME);
  await _db.execAsync(`
    CREATE TABLE IF NOT EXISTS ${TABLE} (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      cached_at INTEGER NOT NULL
    );
  `);
  return _db;
}

/**
 * Read all cached events.  Returns [] if the table is empty.
 */
export async function getCachedEvents() {
  if (isWeb) {
    return [...webCache];
  }

  const db = await getDb();
  const rows = await db.getAllAsync(`SELECT data FROM ${TABLE} ORDER BY cached_at DESC;`);
  return rows.map((row) => JSON.parse(row.data));
}

/**
 * Replace the entire cache with a fresh array of event objects.
 */
export async function setCachedEvents(events) {
  if (isWeb) {
    webCache = events.map((event) => ({ ...event }));
    return;
  }

  const db = await getDb();
  const now = Date.now();
  // Use a transaction for atomicity
  await db.withTransactionAsync(async () => {
    await db.runAsync(`DELETE FROM ${TABLE};`);
    for (const event of events) {
      await db.runAsync(
        `INSERT INTO ${TABLE} (id, data, cached_at) VALUES (?, ?, ?);`,
        [event.id, JSON.stringify(event), now]
      );
    }
  });
}

/**
 * Clear the entire cache (e.g. on logout).
 */
export async function clearEventsCache() {
  if (isWeb) {
    webCache = [];
    return;
  }

  const db = await getDb();
  await db.runAsync(`DELETE FROM ${TABLE};`);
}

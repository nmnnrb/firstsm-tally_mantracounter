import * as SQLite from 'expo-sqlite';

let connection;

async function database() {
  if (!connection) {
    connection = (async () => {
      const db = await SQLite.openDatabaseAsync('japa-daily.db');
      try {
        await db.execAsync('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY, data TEXT NOT NULL);');
        return db;
      } catch (error) {
        await db.closeAsync().catch(() => {});
        throw error;
      }
    })().catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

export async function readState() {
  const db = await database();
  const row = await db.getFirstAsync('SELECT data FROM app_state WHERE id = 1');
  return row ? JSON.parse(row.data) : null;
}

export async function writeState(state) {
  const db = await database();
  await db.runAsync('INSERT INTO app_state (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data', JSON.stringify(state));
}

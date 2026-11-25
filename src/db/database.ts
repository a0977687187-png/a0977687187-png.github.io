import { openDB, type IDBPDatabase } from "idb";
import { DB_NAME } from "./schema";
import { runMigrations } from "./migrations";

let dbPromise: Promise<IDBPDatabase> | null = null;

// IndexedDB 版本固定為 1：所有 store 一次建好，之後的資料結構演進交給
// settings.schemaVersion + runMigrations 處理，不再依賴 IDB 版本升級事件。
const IDB_VERSION = 1;

export function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, IDB_VERSION, {
      upgrade(db) {
        const ensureStore = (name: string, keyPath = "id") => {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath });
          }
        };
        ensureStore("children");
        ensureStore("tasks");
        ensureStore("deductionRules");
        ensureStore("monsters");
        ensureStore("heroes");
        ensureStore("skills");
        ensureStore("heroOwnership");
        ensureStore("skillUnlocks");
        ensureStore("prizes");
        ensureStore("questions");
        ensureStore("pointLedger");
        ensureStore("rewardCoupons");
        ensureStore("contentPacks", "packId");
        ensureStore("settings");
      },
    }).then(async (db) => {
      await runMigrations(db);
      return db;
    });
  }
  return dbPromise;
}

export async function getAll<T>(store: string): Promise<T[]> {
  const db = await getDb();
  return db.getAll(store);
}

export async function getById<T>(store: string, id: string): Promise<T | undefined> {
  const db = await getDb();
  return db.get(store, id);
}

export async function put<T>(store: string, value: T): Promise<void> {
  const db = await getDb();
  await db.put(store, value);
}

export async function remove(store: string, id: string): Promise<void> {
  const db = await getDb();
  await db.delete(store, id);
}

export async function clearStore(store: string): Promise<void> {
  const db = await getDb();
  await db.clear(store);
}

export async function exportAllData(): Promise<Record<string, unknown[]>> {
  const db = await getDb();
  const result: Record<string, unknown[]> = {};
  for (const name of db.objectStoreNames) {
    result[name] = await db.getAll(name);
  }
  return result;
}

export async function importAllData(data: Record<string, unknown[]>): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(Array.from(db.objectStoreNames), "readwrite");
  await Promise.all(
    Array.from(db.objectStoreNames).map(async (name) => {
      await tx.objectStore(name).clear();
      const rows = data[name] ?? [];
      for (const row of rows) {
        await tx.objectStore(name).put(row);
      }
    })
  );
  await tx.done;
}

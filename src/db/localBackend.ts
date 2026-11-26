// 本機模式（IndexedDB）：沒有設定 Firebase 環境變數時使用（例如給朋友的版本），
// 或同步版還沒輸入家庭代碼之前。資料完全留在這台裝置上，不會對外連線。
import { openDB, type IDBPDatabase } from "idb";
import { DB_NAME, IDB_VERSION, STORE_NAMES, keyPathOf } from "./schema";
import type { Tx } from "./txTypes";

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, IDB_VERSION, {
      // 不管手機上原本是家裡版（v2）、公司版（v1）還是全新安裝，都只補建缺少的資料表，
      // 已經存在的資料完全不動；欄位的轉換交給 migrations.ts。
      upgrade(db) {
        for (const name of STORE_NAMES) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: keyPathOf(name) });
          }
        }
      },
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

export async function putMany<T>(store: string, values: T[]): Promise<void> {
  if (values.length === 0) return;
  const db = await getDb();
  const tx = db.transaction(store, "readwrite");
  await Promise.all([...values.map((v) => tx.objectStore(store).put(v)), tx.done]);
}

export async function remove(store: string, id: string): Promise<void> {
  const db = await getDb();
  await db.delete(store, id);
}

export async function clearStore(store: string): Promise<void> {
  const db = await getDb();
  await db.clear(store);
}

/**
 * 交易：fn 裡的讀寫在同一個 IndexedDB 交易完成，全部成功或全部不算。
 * 注意 fn 裡只能 await tx 的讀取，不能 await 其他東西（例如網路），否則交易會提早結束。
 */
export async function transact<R>(stores: readonly string[], fn: (tx: Tx) => Promise<R>): Promise<R> {
  const db = await getDb();
  const idbTx = db.transaction([...stores], "readwrite");
  const pending: Promise<unknown>[] = [];
  const track = (p: Promise<unknown>) => {
    p.catch(() => {}); // 失敗時統一由下面處理，避免未接住的錯誤
    pending.push(p);
  };
  const tx: Tx = {
    get: (store, id) => idbTx.objectStore(store).get(id),
    getAll: (store) => idbTx.objectStore(store).getAll(),
    put: (store, value) => track(idbTx.objectStore(store).put(value)),
    remove: (store, id) => track(idbTx.objectStore(store).delete(id)),
  };
  try {
    const result = await fn(tx);
    await Promise.all([...pending, idbTx.done]);
    return result;
  } catch (err) {
    if (pending.length > 0) {
      try {
        idbTx.abort();
      } catch {
        // 交易已經結束就不用 abort
      }
    }
    await idbTx.done.catch(() => {});
    throw err;
  }
}

export async function exportAllData(): Promise<Record<string, unknown[]>> {
  const db = await getDb();
  const result: Record<string, unknown[]> = {};
  for (const name of STORE_NAMES) {
    result[name] = await db.getAll(name);
  }
  return result;
}

export async function resetAllData(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction([...STORE_NAMES], "readwrite");
  await Promise.all([...STORE_NAMES.map((name) => tx.objectStore(name).clear()), tx.done]);
}

export async function importAllData(data: Record<string, unknown[]>): Promise<void> {
  const db = await getDb();
  const tx = db.transaction([...STORE_NAMES], "readwrite");
  const writes: Promise<unknown>[] = [];
  for (const name of STORE_NAMES) {
    const store = tx.objectStore(name);
    writes.push(store.clear());
    for (const row of data[name] ?? []) writes.push(store.put(row));
  }
  await Promise.all([...writes, tx.done]);
}

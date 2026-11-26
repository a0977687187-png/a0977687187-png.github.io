// 同步模式（Firestore）：只有在建置時帶了 Firebase 環境變數才會用到這個檔案。
// 資料存在雲端 households/{家庭代碼}/{store}/{id}，同一組代碼的裝置看到同一份資料。
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, writeBatch } from "firebase/firestore";
import { STORE_NAMES, keyPathOf } from "./schema";
import { getFirestoreDb, getStoredHouseholdCode, ensureFirebaseAuthReady } from "./syncSession";
import type { Tx } from "./txTypes";

// Firestore 一個 batch 最多 500 筆寫入，留點餘裕
const BATCH_LIMIT = 400;

function requireHouseholdCode(): string {
  const code = getStoredHouseholdCode();
  if (!code) throw new Error("尚未設定家庭代碼，無法同步");
  return code;
}

async function ready(): Promise<string> {
  await ensureFirebaseAuthReady();
  return requireHouseholdCode();
}

function storeCollection(code: string, store: string) {
  return collection(getFirestoreDb(), "households", code, store);
}

function docIdOf(store: string, value: unknown): string {
  return String((value as Record<string, unknown>)[keyPathOf(store)]);
}

// Firestore 不接受 undefined 欄位值（整筆寫入會失敗），IndexedDB 可以。
// 寫入前一律遞迴剝掉 undefined，讀回來時少了該欄位，效果等同 undefined。
function stripUndefined(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripUndefined);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) out[k] = stripUndefined(v);
    }
    return out;
  }
  return value;
}

function toDocData(value: unknown): Record<string, unknown> {
  return stripUndefined(value) as Record<string, unknown>;
}

/** 這組家庭代碼在雲端有沒有資料（用 settings 判斷）：加入家庭時防打錯字、建立家庭時防撞號 */
export async function householdExists(code: string): Promise<boolean> {
  await ensureFirebaseAuthReady();
  const snap = await getDoc(doc(storeCollection(code, "settings"), "singleton"));
  return snap.exists();
}

export async function getAll<T>(store: string): Promise<T[]> {
  const code = await ready();
  const snap = await getDocs(storeCollection(code, store));
  return snap.docs.map((d) => d.data() as T);
}

export async function getById<T>(store: string, id: string): Promise<T | undefined> {
  const code = await ready();
  const snap = await getDoc(doc(storeCollection(code, store), id));
  return snap.exists() ? (snap.data() as T) : undefined;
}

export async function put<T>(store: string, value: T): Promise<void> {
  const code = await ready();
  await setDoc(doc(storeCollection(code, store), docIdOf(store, value)), toDocData(value));
}

interface PendingWrite {
  store: string;
  id: string;
  value: unknown | null; // null = 刪除
}

async function commitWrites(code: string, writes: PendingWrite[]): Promise<void> {
  for (let i = 0; i < writes.length; i += BATCH_LIMIT) {
    const batch = writeBatch(getFirestoreDb());
    for (const w of writes.slice(i, i + BATCH_LIMIT)) {
      const ref = doc(storeCollection(code, w.store), w.id);
      if (w.value === null) batch.delete(ref);
      else batch.set(ref, toDocData(w.value));
    }
    await batch.commit();
  }
}

export async function putMany<T>(store: string, values: T[]): Promise<void> {
  if (values.length === 0) return;
  const code = await ready();
  await commitWrites(
    code,
    values.map((value) => ({ store, id: docIdOf(store, value), value })),
  );
}

export async function remove(store: string, id: string): Promise<void> {
  const code = await ready();
  await deleteDoc(doc(storeCollection(code, store), id));
}

/**
 * 交易：先讀資料、把寫入暫存起來，fn 跑完才用一個 batch 一次寫進雲端，
 * 寫入全部成功或全部不算（不會出現點數扣了、怪獸卻沒扣血的半套狀態）。
 * fn 丟出錯誤時什麼都不寫。和本機版不同的是讀取沒有鎖定：
 * 兩支手機在同一秒對同一筆資料動作時，後寫的會蓋掉先寫的；家庭使用的情境下可以接受。
 */
export async function transact<R>(_stores: readonly string[], fn: (tx: Tx) => Promise<R>): Promise<R> {
  const code = await ready();
  const writes = new Map<string, PendingWrite>();
  const keyOf = (store: string, id: string) => `${store}/${id}`;
  const tx: Tx = {
    async get<T>(store: string, id: string) {
      const pending = writes.get(keyOf(store, id));
      if (pending) return (pending.value ?? undefined) as T | undefined;
      return getById<T>(store, id);
    },
    async getAll<T>(store: string) {
      const rows = new Map<string, unknown>();
      for (const row of await getAll<T>(store)) rows.set(docIdOf(store, row), row);
      for (const w of writes.values()) {
        if (w.store !== store) continue;
        if (w.value === null) rows.delete(w.id);
        else rows.set(w.id, w.value);
      }
      return [...rows.values()] as T[];
    },
    put(store, value) {
      const id = docIdOf(store, value);
      writes.set(keyOf(store, id), { store, id, value });
    },
    remove(store, id) {
      writes.set(keyOf(store, id), { store, id, value: null });
    },
  };
  const result = await fn(tx);
  await commitWrites(code, [...writes.values()]);
  return result;
}

async function deleteAllDocs(code: string, store: string): Promise<void> {
  const snap = await getDocs(storeCollection(code, store));
  await commitWrites(
    code,
    snap.docs.map((d) => ({ store, id: d.id, value: null })),
  );
}

export async function clearStore(store: string): Promise<void> {
  const code = await ready();
  await deleteAllDocs(code, store);
}

export async function exportAllData(): Promise<Record<string, unknown[]>> {
  const result: Record<string, unknown[]> = {};
  for (const name of STORE_NAMES) {
    result[name] = await getAll(name);
  }
  return result;
}

export async function resetAllData(): Promise<void> {
  const code = await ready();
  for (const name of STORE_NAMES) {
    await deleteAllDocs(code, name);
  }
}

export async function importAllData(data: Record<string, unknown[]>): Promise<void> {
  const code = await ready();
  for (const name of STORE_NAMES) {
    await deleteAllDocs(code, name);
    const rows = data[name] ?? [];
    await commitWrites(
      code,
      rows.map((row) => ({ store: name, id: docIdOf(name, row), value: row })),
    );
  }
}

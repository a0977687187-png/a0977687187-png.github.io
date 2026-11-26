// 資料層總開關：建置時有 Firebase 環境變數、而且這支手機輸入過家庭代碼 → 雲端同步；
// 否則用手機本機資料庫（給朋友的版本永遠是本機）。
// repository.ts 和所有畫面都只呼叫這裡的函式，不用管背後是哪一種。
import { SYNC_BUILD_ENABLED } from "./firebaseConfig";
import { getStoredHouseholdCode } from "./syncSession";
import * as localBackend from "./localBackend";
import * as firestoreBackend from "./firestoreBackend";
import { runMigrations } from "./migrations";
import type { Tx } from "./txTypes";

export type { Tx };

export function isSyncMode(): boolean {
  return SYNC_BUILD_ENABLED && getStoredHouseholdCode() !== null;
}

function backend() {
  return isSyncMode() ? firestoreBackend : localBackend;
}

export function getAll<T>(store: string): Promise<T[]> {
  return backend().getAll<T>(store);
}

export function getById<T>(store: string, id: string): Promise<T | undefined> {
  return backend().getById<T>(store, id);
}

export function put<T>(store: string, value: T): Promise<void> {
  return backend().put<T>(store, value);
}

/** 一次寫入很多筆（例如上千題題庫），同步版會整批送出，不會一筆一筆等網路 */
export function putMany<T>(store: string, values: T[]): Promise<void> {
  return backend().putMany<T>(store, values);
}

export function remove(store: string, id: string): Promise<void> {
  return backend().remove(store, id);
}

export function clearStore(store: string): Promise<void> {
  return backend().clearStore(store);
}

/** 讀寫要一起成功或一起不算的操作（扣點＋寫流水帳＋改資料），見 txTypes.ts */
export function transact<R>(stores: readonly string[], fn: (tx: Tx) => Promise<R>): Promise<R> {
  return backend().transact(stores, fn);
}

const dbApi = { getAll, getById, put, transact };

let initPromise: Promise<void> | null = null;

/** App 啟動時呼叫：跑資料遷移（舊版資料轉成新格式）並確保 settings 存在。重複呼叫只會跑一次。 */
export function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = runMigrations(dbApi).catch((err) => {
      initPromise = null; // 失敗了下次還能再試
      throw err;
    });
  }
  return initPromise;
}

export function exportAllData(): Promise<Record<string, unknown[]>> {
  return backend().exportAllData();
}

/** 匯入 JSON 備份（整份取代）。匯入後補跑遷移，舊版備份也會補上新欄位。 */
export async function importAllData(data: Record<string, unknown[]>): Promise<void> {
  await backend().importAllData(data);
  initPromise = null;
  await initDatabase();
}

// 清空所有資料（含孩子、任務、怪獸、英雄擁有紀錄、流水帳...等），用於家長模式的
// 「重置所有資料」危險操作。清空後重新整理，會建立全新的預設 settings 並回到初始設定精靈。
export async function resetAllData(): Promise<void> {
  await backend().resetAllData();
  initPromise = null;
}

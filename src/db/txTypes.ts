/**
 * 本機（IndexedDB）和雲端（Firestore）共用的交易介面。
 * repository.ts 裡「扣點＋寫流水帳＋改資料要一起成功」的操作都透過它進行。
 */
export interface Tx {
  get<T>(store: string, id: string): Promise<T | undefined>;
  getAll<T>(store: string): Promise<T[]>;
  /** 寫入在交易結束時一起生效；同一個交易裡之後的 get/getAll 會讀到這筆 */
  put<T>(store: string, value: T): void;
  remove(store: string, id: string): void;
}

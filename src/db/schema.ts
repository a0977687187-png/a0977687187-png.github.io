export const DB_NAME = "yuzu-quest-db";

// 資料欄位的版本（settings.schemaVersion），欄位有變動就加 1，並在 migrations.ts 補遷移。
// v2：英雄上下架（公司版）。v3：合併家裡版與公司版（英雄、招式編號對應等，見 migrations.ts）。
export const CURRENT_SCHEMA_VERSION = 3;

// 手機本機資料庫（IndexedDB）的版本，「新增資料表」才需要加 1。
// 家裡版用過 1、2（2 是加 quizAttempts），公司版停在 1；合併版從 3 開始，
// 這樣不管手機上原本是哪一版的資料庫，打開時都會自動補建缺少的資料表。
export const IDB_VERSION = 3;

export const STORE_NAMES = [
  "children",
  "tasks",
  "deductionRules",
  "monsters",
  "heroes",
  "skills",
  "heroOwnership",
  "skillUnlocks",
  "prizes",
  "questions",
  "pointLedger",
  "rewardCoupons",
  "contentPacks",
  "settings",
  "quizAttempts", // 測驗每一題的對錯（統計各科答對率）
  // 以下是規劃書新功能的資料表，先一起建好，之後加功能就不用再升級資料庫
  "moodEntries", // 每日心情打卡
  "diaryEntries", // 我的心事（私密內容加密後存放）
  "safetyAlerts", // 關心提醒（不存心事原文）
  "wishes", // 許願池
  "healthRecords", // 健康紀錄
] as const;

export type StoreName = (typeof STORE_NAMES)[number];

/** contentPacks 的主鍵是 packId，其他資料表都是 id */
export function keyPathOf(store: string): string {
  return store === "contentPacks" ? "packId" : "id";
}

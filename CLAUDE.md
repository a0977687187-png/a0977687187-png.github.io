# 柚子集點大冒險

給孩子用的集點 PWA：家長設任務、給點扣點，孩子用點數打怪獸、買英雄、換獎品。所有資料存在瀏覽器的 IndexedDB，沒有伺服器。

技術：Vite 8、React 19、TypeScript 6、react-router-dom 7、idb 8、vite-plugin-pwa。

## 先讀這些

- `柚子集點大冒險_開發說明書.md`：原始需求和里程碑。
- `docs/規劃書.md`：新功能規劃（心情、心事、許願池、健康），以及「開發現況」一節（進度表、待修與待測、回家接手步驟、M5–M11 開發順序）。
- `docs/UI設計參數.md`：顏色、字體、元件、版面、打擊感的數值；`docs/images/` 有實際畫面截圖（測試資料）和色票圖。
- `docs/` 是 2026-11-25 的快照。線上原稿之後可能更新，以線上為準（要登入同一個 claude.ai 帳號，可以用 Docs 工具讀寫）：
  - 規劃書：https://claude.ai/artifact/WcNCPdRPaoBwexteWyWnsJ
  - UI 設計參數：https://claude.ai/artifact/LKrQafqLvZYmv4Wztzqqnf

## 指令

- `npm install`：第一次先裝套件（Node 24）。
- `npm run dev`：開發伺服器 http://localhost:5173（`.claude/launch.json` 的 `dev`）。
- `npm run build`：`tsc -b` 型別檢查加打包，改完一定要跑。
- `npm run lint`：oxlint。
- 沒有自動化測試。驗證方式是 build 通過，再用瀏覽器在 375px 和 320px 寬實際操作，不能出現橫向捲動。

## 程式結構

- `src/db/`：`database.ts`（開資料庫、備份匯出入）、`migrations.ts`（`settings.schemaVersion` 遷移，目前是 2）、`repository.ts`（所有讀寫）、`schema.ts`。
- `src/content/`：內建內容。`seed.ts` 以 packId＋version 增量合併 core 內容包（目前 1.1.0：6 位英雄、12 招）；`heroesSeed.ts`、`monsterDesigns.ts`（8 種怪獸造型和戰鬥場景）、`heroes/`（英雄 SVG）。
- `src/features/`：`child/`（首頁、任務、我的紀錄）、`battle/`（戰鬥頁；`battleFx.ts` 打擊感、`sfx.ts` 音效）、`heroes/`（英雄商店）、`parent/`（家長模式 9 個分頁）、`setupWizard/`。
- `src/state/AppDataContext.tsx`：孩子、設定等全域狀態；啟動時合併內建內容包。
- `src/styles/`：`game.css`（孩子端）、`parent.css`（家長端）、`battle.css`、`heroes.css`。顏色變數在 `src/index.css`，共用按鈕等在 `src/App.css`。
- `src/components/`：`GameIcons.tsx`（自繪圖示）、`MonsterArt`、`CouponTicket`、`BigButton` 等共用元件。

## 進度（2026-11-25）

- 完成：M1 資料層與家長模式、M2 孩子模式、打怪獸遊戲風介面、M3 戰鬥系統（含怪獸管理、獎勵券、我的紀錄）、M4 英雄商店與招式。
- 還沒做：每日測驗、獎品兌換（孩子端是施工中頁 `src/features/child/stubs/ComingSoon.tsx`），以及規劃書的新功能。建議順序見 `docs/規劃書.md` 的「開發順序」，還沒定案，開工前先問使用者。
- 完整的待修與待測清單在 `docs/規劃書.md`「開發現況」。其中確定是 bug 的：
  - `src/features/parent/SettingsPage.tsx` 改 PIN 的輸入用 `replace(/D/g, "")`，應該是 `/\D/g`。
  - `importAllData` 匯入後沒有跑遷移，匯入舊版備份會缺新欄位。

## 做事規則

- 用繁體中文和使用者溝通。
- 圖示、角色、插畫都是原創 SVG，不要用現有遊戲或卡通的角色。
- 開場畫面和關於頁要顯示「製作人 張家祥」。
- 新畫面沿用現有元件 class 和 `src/index.css` 的顏色變數，照 `docs/UI設計參數.md` 做；陽光黃是唯一的主要行動色。
- 新增資料表（object store）要把 `database.ts` 的 IndexedDB 版本從 1 升到 2（註解寫固定為 1，要一起改）；欄位變動則提高 `CURRENT_SCHEMA_VERSION`，在 `migrations.ts` 補遷移。內建英雄、招式改動要提高 `seed.ts` 的 `CORE_PACK_VERSION`。
- 點數變動都要寫一筆 pointLedger，並和 `pointsCache` 的更新放在同一個交易裡（參考 `repository.ts` 的 `buyHero`）。
- 同一個 CSS 檔連續快速改兩次時，Vite 可能還在送舊版，再存一次就會更新。

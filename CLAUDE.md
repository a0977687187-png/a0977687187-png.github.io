# 柚子集點大冒險

給孩子用的集點 PWA：家長設任務、給點扣點，孩子用點數打怪獸、買英雄、做每日測驗、換獎品。資料有兩種存法：

- 同步版：存在 Firebase Firestore，全家的手機輸入同一組 6 碼家庭代碼，就共用同一份資料。
- 本機版：存在瀏覽器的 IndexedDB，不連任何伺服器。

技術：Vite 8、React 19、TypeScript 6、react-router-dom 7、idb 8、vite-plugin-pwa、firebase 12。firebase 固定在 12 版，升到 13 版曾裝出兩份核心，出現「Service firestore is not available」。

## 網址與程式碼

- 正式站（同步版，家祥一家從 2026 年 7 月開始實際在用，Firestore 裡有真實資料）：https://a0977687187-png.github.io/ ，來自 repo `a0977687187-png/a0977687187-png.github.io` 的 `gh-pages` 分支。原始碼在同一個 repo 的 `main`。
- 朋友版（本機版）：https://a0977687187-png.github.io/yuzu-local/ ，來自另一個 repo `yuzu-local`。目前還是 2026 年 7 月的版本，家祥沒說要更新就不動。
- 以 GitHub 為準：家裡和公司兩台電腦開工前都先 `git pull`，做完推回 `main`。2026-11-25 曾經因為兩邊各改一份而分岔，花了一整輪合併。

## 先讀這些

- `柚子集點大冒險_開發說明書.md`：原始需求和里程碑。
- `docs/規劃書.md`：新功能規劃（心情、許願池、心事、健康），已依合併時的決定更新；「開發現況」「開發順序」兩節是最新進度。
- `docs/UI設計參數.md`：顏色、字體、元件、版面、打擊感的數值；`docs/images/` 有畫面截圖和色票圖。
- 兩份文件的線上原稿還停在 2026-11-25（要登入同一個 claude.ai 帳號）：規劃書 https://claude.ai/artifact/WcNCPdRPaoBwexteWyWnsJ 、UI 設計參數 https://claude.ai/artifact/LKrQafqLvZYmv4Wztzqqnf 。規劃書和本機版不同時，以本機的 `docs/規劃書.md` 為準。

## 指令

- `npm install`：第一次先裝套件（Node 24）。
- `npm run dev`：開發伺服器（`.claude/launch.json` 的 `dev`）。
- `npm run build`：`tsc -b` 型別檢查加打包，改完一定要跑。
- `npm run lint`：oxlint。目前只剩幾個「Fast refresh」提醒，不影響使用。
- 沒有自動化測試。驗證方式是 build 通過，再用瀏覽器在 375px 和 320px 寬實際操作，不能出現橫向捲動。
- 同步版要有 `.env.local`（Firebase 設定，被 `*.local` 排除在 git 外，換電腦要另外複製）。沒有 `.env.local` 建出來的就是本機版。

## 部署

正式站：

1. 在 `main` 上、有 `.env.local` 的狀態下 `npm run build`。
2. `cp dist/index.html dist/404.html`（讓深層連結重新整理也打得開）。
3. 在 `dist` 裡開一個臨時 git repo，commit 後 force push 到 `a0977687187-png.github.io` 的 `gh-pages` 分支。
4. 網站沒有自動更新時，執行 `gh api repos/a0977687187-png/a0977687187-png.github.io/pages/builds -X POST`。

朋友版：先把 `.env.local` 移開，用 PowerShell 執行 vite build 並加上 `--base=/yuzu-local/ --outDir dist-local`（Git Bash 會把 `/yuzu-local/` 誤轉成 Windows 路徑），一樣推到 `yuzu-local` repo 的 `gh-pages`。

兩站共用網域，所以 manifest 用相對路徑、BrowserRouter 用 `basename={import.meta.env.BASE_URL}`、主站 service worker 用 `navigateFallbackDenylist` 排除 `/yuzu-local/`，三個都不能拿掉。

上線後，每支裝置第一次打開時跑的還是快取裡的舊版（service worker 在背景換新），關掉再打開才是新版。所以新版的資料轉換和內建內容，都要考慮「舊版程式讀到新資料」的情況。

## 程式結構

- `src/db/`
  - `database.ts`：總開關。建置時有 Firebase 設定（`SYNC_BUILD_ENABLED`），而且這台裝置存了家庭代碼，就走 `firestoreBackend.ts`（路徑 `households/{家庭代碼}/{資料表}/{id}`），否則走 `localBackend.ts`（IndexedDB）。repository 和畫面不用管是哪一種。
  - `schema.ts`：資料表清單、`IDB_VERSION`（3）、`CURRENT_SCHEMA_VERSION`（3）。心情、心事、關心提醒、願望、健康五個新資料表已經建好。
  - `migrations.ts`：兩種存法共用的資料遷移，啟動時和匯入備份後都會跑。第 3 版把家裡版的資料轉成合併版（英雄和招式換代號、獎勵券補上 `redeemed`、怪獸補上 `designId`）。
  - `repository.ts`：所有讀寫。`txTypes.ts`：交易介面。
  - `syncSession.ts`、`firebaseConfig.ts`：家庭代碼（localStorage `yuzu-household-code`）與匿名登入。
- `src/content/`：`seed.ts`（內建內容包 2.0.0：11 位英雄、22 招、1500 題；更新內容包時保留家長調過的價格、上下架和解鎖價）、`heroesSeed.ts`（含家裡版舊代號對應表）、`questionsSeed.ts`、`monsterDesigns.ts`、`heroes/`（英雄 SVG，`heroKit.tsx` 是共用的身體和姿勢）、`monsters/`（怪獸 SVG，`MonsterFace.tsx` 是共用的受傷、哭、擊倒表情）、`avatarRegistry.tsx`（角色代號對應畫法）。
- `src/features/`：`child/`（首頁、任務、我的紀錄、每日測驗、獎品、讀書時間）、`battle/`（戰鬥頁；`battleFx.ts` 打擊感、`sfx.ts` 音效）、`heroes/`（英雄商店）、`mood/`（每日心情，見下）、`parent/`（家長模式，見下）、`setupWizard/`、`sync/SyncGate.tsx`（同步版第一次開啟時建立或加入家庭）。
- 每日心情：`src/content/moods.ts`（6 種情緒的顏色和那 6 句話）、`features/mood/`（`MoodFlower` 花朵臉 SVG、`MoodCheckinCard` 首頁心情卡、`MoodChangeDialog` 換心情、`MoodGarden` 花園、`moodAlerts.ts` 連續低落規則和「我知道了」、`speech.ts` 唸讀、`moodPrefs.ts` 這支手機的跳過和看過說明、`moodData.ts` 家長端讀取快取）。資料在 `moodEntries`：每日打卡一天一筆，id 是「孩子 id_日期」，`changes` 記當天每次的選擇。
- 許願池：`src/content/wishCards.ts`（4 種願望、24 張圖卡、婉拒和鼓勵的常用句）、`features/wish/`（`WishArt` 圖卡和許願瓶 SVG、`MakeWishPage` 許願流程、`DrawingPad` 畫畫板、`WishPage` 許願瓶／回信／夢想牆、`WishReveal` 拆信、`WishNotices` 家長首頁提醒、`wishLogic.ts` 兌獎日到期和約定卡過期）、`features/parent/WishManager.tsx`（家長回應）。資料在 `wishes`；變成獎品、怪獸、約定卡時分別在 Prize、Monster、RewardCoupon 記 `wishId`；約定卡是 `RewardCoupon` 的 `kind: "promise"` 加 `promiseDate`（`monsterName` 寫「約定卡」，舊版程式讀到也看得懂）。
- 家長模式是 3×3 分組：快速給點、關心、兌獎、任務管理、冒險、孩子管理、統計報表、設定；「關心」「兌獎」「冒險」底下再分小頁（`ParentSection.tsx`）。「關心」目前有心情週曆、關心提醒（`CarePage.tsx`），心事信箱等做心事時加；「兌獎」有獎勵券、獎品、許願池；「健康」等功能做好才加。
- `src/state/`：`AppDataContext.tsx`（孩子、設定等全域狀態；啟動時跑遷移、合併內建內容包）、`ParentAuthContext.tsx`（家長 PIN）。
- `src/styles/`：`game.css`（孩子端）、`parent.css`（家長端）、`battle.css`、`heroes.css`、`mood.css`（每日心情）、`wish.css`（許願池；兩者都是孩子端和家長端放一起）。顏色變數在 `src/index.css`，共用按鈕等在 `src/App.css`。
- `src/components/`：`GameIcons.tsx`（自繪圖示）、`KidConfirm.tsx`（孩子端確認按鈕和點數算式）、`MonsterArt`、`HeroArt`、`CouponTicket` 等共用元件。
- PWA：`vite.config.ts`、`public/manifest.webmanifest`、`index.html`。圖示原稿在 `icon-src/`，重產圖示用 `npm install --no-save sharp && node icon-src/make-icons.mjs`。

## 進度（2026-12-04）

- 家裡版（同步、測驗、獎品、讀書時間、統計、PWA）和公司版（遊戲風介面、英雄與招式、獎勵券管理）合併後，2026-11-30 上線（家祥決定不先匯出備份）。家裡的手機重新打開後會自動轉換舊資料；還在等他核對點數、買過的英雄、怪獸、獎勵券都還在。
- 每日心情 2026-12-01 完成：首頁心情卡、頭像小花換心情、心情小花園、家長「關心」（心情週曆、連續低落提醒）。11/30 開工前問了 10 題細節，見下面。
- 許願池 2026-12-04 完成：首頁「我的小天地 → 許願池」、許願流程、許願瓶、拆信、夢想牆、家長「兌獎 → 許願池」回應、兌獎日提醒、約定卡過期提醒。12/1 開工前問了 9 題細節，見下面。
- 接下來照順序做，每做完一段就上線：我的心事 → 健康追蹤。我的心事做好後，首頁「我的小天地」要加進心事的入口。心事的關鍵字、危險圖卡、處理步驟和專線，以及健康的細節，做到時先出草稿給家祥看。心事做好後，寫心事時選的心情（`moodEntries` 的 source `diary`）也要算進週曆和連續低落提醒（目前只看每日打卡）。

## 2026-11-30 每日心情定案的 10 項

1. 6 個表情是 6 種花朵臉，選哪朵花園就長哪朵；顏色照 `docs/UI設計參數.md`。
2. 心情小花園是月曆花圃：一天一格，沒打卡是空土、不打叉，可以往前翻月份。
3. 種好花說一句對應心情的話（句子在 `src/content/moods.ts`），停 2～3 秒收起來。
4. 打完卡，頭像角落掛今天的小花，點它換；花園點今天那格也可以；以前的日子不能改。
5. 每個孩子第一次打卡前一頁說明（不會被罵、不會扣點、爸媽看得到），花園頁留一行小字。
6. 家長週曆一天一朵（最後選的），換過的日子有「換」記號，點開看時間。
7. 低落提醒在家長首頁最上方加「關心」紅點；按「我知道了」收起來，每支手機各自記；持續低落再多 3 次再提醒。
8. 沒打卡的日子跳過不看；最近 3 次打卡都低落、而且都在 7 天內才提醒；一天換過的用最後那朵算。
9. 不問原因。
10. 手機內建語音唸花名和那句話，跟著設定裡的「音效」開關。

## 2026-12-01 許願池定案的 9 項

1. 先選種類（想要的東西、想做的事、想跟爸媽一起、長大的夢想），再挑圖卡；可以再畫畫或打字，三種一起用。
2. 圖卡每種 6 張、共 24 張；寵物、平板時間這種常要婉拒的不放成圖卡。
3. 平常只有「兌獎」紅點；兌獎日當天開始首頁才提醒，回應完才收起來（沒設兌獎日就有願望就提醒）。
4. 變成獎品只能換一次（庫存 1），照兌獎日換，標「我的願望」。
5. 變成怪獸獎勵只能放排隊中的怪獸或新增一隻，正在挑戰的那隻不能選。
6. 約定卡一定要有日期（預設最近的週六）；過了日子沒做到，首頁提醒「做到了嗎？」，可以改日期。
7. 婉拒理由一定要寫，有常用句；替代方案選填；孩子看到「這次先不行」。
8. 回覆用信封，點開才看到；獎品、怪獸獎勵、約定卡有慶祝，婉拒安靜打開。
9. 夢想回一句鼓勵，貼到夢想牆，孩子可以拿下來。

另外自己定的：首頁「我的小天地」先只放許願池；孩子可以隨時收回等待中的願望（收回就刪掉）；畫畫板 8 色、粗細、橡皮擦、上一步、清空；「想跟爸媽一起」做不到也可以婉拒。

## 2026-11-25 合併時定案的 15 項

1. 以公司版為底，把家裡版的功能搬進來。
2. 家裡現有的資料全部保留，靠資料遷移自動轉換。
3. 家裡版多的 5 位英雄（小夜、胖達、愛麗絲、阿秋、凱爾）用新畫風重畫，各補第 2 招。
4. 獎勵券兌換後留著紀錄、蓋「已兌現」章，已兌換區預設收起來；孩子按兌換加家長 PIN，家長端也能直接標記。
5. 新資料全部同步；私密心事先用圖案密碼加密才上傳。
6. 順序：合併先上線 → 心情 → 許願池 → 心事 → 健康，每段做完就上線。
7. 家長模式 3×3：快速給點、關心（關心提醒、心情週曆、心事信箱）、兌獎（獎勵券、獎品、許願池）／任務管理、冒險（怪獸、英雄、招式預覽、題庫）、健康（睡眠、成長、生病用藥）／孩子管理、統計報表、設定（關於收在設定最下面）。
8. 讀書時間是孩子首頁冒險選單下面的一張長卡片。
9. 自訂英雄的招式名選填，留空就叫「神秘必殺技！」。
10. 7 隻怪獸用新畫風重畫，各有待機、受傷、哭、擊倒四種表情。
11. 心情卡跳過後縮成一行小提示，打過卡當天才收起來。
12. 心情小花園一天一朵花，當天可以改心情。
13. 許願可以用圖卡、畫畫、打字；家長可以改願望種類。
14. 願望變成怪獸獎勵時，由家長選放在哪隻怪獸，或新增一隻。
15. 以後以 GitHub 為準，兩台電腦都先拉最新、做完推回去。

另外自己定的：共同英雄的價格沿用家裡版（孩子看慣的）、App 圖示用公司版的柚子吉祥物。

## 做事規則

- 用繁體中文和家祥溝通，做事過程中的說明也一樣。他不寫程式，有多種做法時先問、一次問一題。
- 圖示、角色、插畫都是原創 SVG，不要用現有遊戲或卡通的角色。
- 開場畫面和關於頁要顯示「製作人 張家祥」。
- 新畫面沿用現有元件 class 和 `src/index.css` 的顏色變數，照 `docs/UI設計參數.md` 做；陽光黃是唯一的主要行動色。
- 新增資料表：在 `schema.ts` 的 `STORE_NAMES` 加上名字，並把 `IDB_VERSION` 加 1（家裡版用過 1、2，合併版是 3）。欄位變動：提高 `CURRENT_SCHEMA_VERSION`，在 `migrations.ts` 補遷移；遷移只能用 `MigrationApi`（本機和雲端都要能跑），而且重跑也不會出錯。內建英雄、招式、題目有改動，要提高 `seed.ts` 的 `CORE_PACK_VERSION`；這個版本號寫在 `contentPacks/core` 的 `contentVersion`，舊的 `version` 欄位不要改（家裡版舊程式看到它不是 1.6.0，就會把舊英雄補回來）。
- 點數變動都要寫一筆 pointLedger，並和 `pointsCache` 的更新放在同一個 `transact()` 裡（參考 `repository.ts` 的 `buyHero`）。`transact` 裡面只能 await `tx.get`、`tx.getAll`：本機版是真正的 IndexedDB 交易，await 別的東西交易會自己結束；雲端版是先讀、最後一次寫入。
- Firestore 不收 undefined，`firestoreBackend.ts` 寫入前會自動拿掉，不用另外處理。
- 孩子端需要家長在旁邊確認的動作（兌換獎品、兌換獎勵券）用 `verifyPin`，不要用 `tryUnlock`，後者會順便打開家長模式。
- 戰鬥動畫和存檔要同時進行（`BattlePage.tsx`），不要等雲端存完才播，不然同步版按下攻擊會卡一下。
- 加檔案進 git 時寫明路徑，不要用 `git add -A`。`.env.local`、`gemini-code-*.txt` 和其他私人檔案絕不能進 git（已列在 `.gitignore` 和 `.git/info/exclude`）。
- 家庭代碼等同密碼，不要寫進程式、文件或 commit。
- 清測試資料只用 id 比對，不要用名稱模糊比對。
- 同一個檔案連續快速改兩次時，Vite 可能還在送舊版，再存一次就會更新。

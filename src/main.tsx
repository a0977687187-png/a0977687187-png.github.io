import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// 字型隨 App 一起打包，離線也能顯示：jf 粉圓（Huninn）用於中文，Fredoka 用於數字。
import "@fontsource/huninn/400.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "./index.css";
import "./App.css";
import "./styles/game.css";
import "./styles/battle.css";
import "./styles/parent.css";
import "./styles/heroes.css";
import "./styles/mood.css";
import "./styles/wish.css";
import App from "./App.tsx";
import { AppDataProvider } from "./state/AppDataContext";
import { ParentAuthProvider } from "./state/ParentAuthContext";
import { SyncGate } from "./features/sync/SyncGate";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* basename 跟著建置時的 base 走：正式站是 "/"，給朋友的本機版放在 /yuzu-local/ 子路徑 */}
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      {/* 同步版要先有家庭代碼、登入雲端，才開始讀資料；本機版直接放行 */}
      <SyncGate>
        <AppDataProvider>
          <ParentAuthProvider>
            <App />
          </ParentAuthProvider>
        </AppDataProvider>
      </SyncGate>
    </BrowserRouter>
  </StrictMode>
);

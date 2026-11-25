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
import App from "./App.tsx";
import { AppDataProvider } from "./state/AppDataContext";
import { ParentAuthProvider } from "./state/ParentAuthContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AppDataProvider>
        <ParentAuthProvider>
          <App />
        </ParentAuthProvider>
      </AppDataProvider>
    </BrowserRouter>
  </StrictMode>
);

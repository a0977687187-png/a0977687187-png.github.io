import { Navigate, Route, Routes } from "react-router-dom";
import { useAppData } from "./state/AppDataContext";
import { APP_NAME, PRODUCER } from "./appInfo";
import { SetupWizard } from "./features/setupWizard/SetupWizard";
import { ChildHome } from "./features/child/ChildHome";
import { TaskListReadonly } from "./features/child/TaskListReadonly";
import { QuizPage } from "./features/child/QuizPage";
import { PrizesPage } from "./features/child/PrizesPage";
import { StudyTimerPage } from "./features/child/StudyTimerPage";
import { PinGate } from "./features/parent/PinGate";
import { ParentLayout } from "./features/parent/ParentLayout";
import { ParentHome } from "./features/parent/ParentHome";
import { TaskManager } from "./features/parent/TaskManager";
import { ChildManager } from "./features/parent/ChildManager";
import { SettingsPage } from "./features/parent/SettingsPage";
import { AboutPage } from "./features/parent/AboutPage";
import { BattlePreview } from "./features/parent/BattlePreview";
import { MonsterManager } from "./features/parent/MonsterManager";
import { CouponManager } from "./features/parent/CouponManager";
import { RecordsPage } from "./features/child/RecordsPage";
import { BattlePage } from "./features/battle/BattlePage";
import { HeroShopPage } from "./features/heroes/HeroShopPage";
import { HeroManager } from "./features/parent/HeroManager";
import { AvatarIcon } from "./content/avatarRegistry";

function SplashScreen() {
  return (
    <div className="app-shell splash">
      <div className="splash-stars" aria-hidden="true" />
      <div className="splash-mascot">
        <AvatarIcon id="mascot-yuzu" />
      </div>
      <h1 className="game-title splash-title">{APP_NAME}</h1>
      <div className="splash-loading" aria-label="載入中">
        <span />
        <span />
        <span />
      </div>
      <p className="splash-producer">製作人 {PRODUCER}</p>
    </div>
  );
}

function LoadErrorScreen({ message }: { message: string }) {
  return (
    <div className="app-shell splash">
      <div className="splash-mascot">
        <AvatarIcon id="mascot-yuzu" />
      </div>
      <p className="splash-error">{message}</p>
      <button className="primary-btn" onClick={() => window.location.reload()}>
        重新整理
      </button>
      <p className="splash-producer">製作人 {PRODUCER}</p>
    </div>
  );
}

function App() {
  const { loading, loadError, settings } = useAppData();

  if (loading) {
    return <SplashScreen />;
  }

  if (loadError) {
    return <LoadErrorScreen message={loadError} />;
  }

  if (settings && !settings.setupCompleted) {
    return (
      <div className="app-shell">
        <Routes>
          <Route path="*" element={<SetupWizard />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<ChildHome />} />
        <Route path="/child/tasks" element={<TaskListReadonly />} />
        <Route path="/child/battle" element={<BattlePage />} />
        <Route path="/child/records" element={<RecordsPage />} />
        <Route path="/child/quiz" element={<QuizPage />} />
        <Route path="/child/heroes" element={<HeroShopPage />} />
        <Route path="/child/prizes" element={<PrizesPage />} />
        <Route path="/child/study" element={<StudyTimerPage />} />

        <Route path="/parent" element={<PinGate />}>
          <Route element={<ParentLayout />}>
            <Route index element={<ParentHome />} />
            <Route path="tasks" element={<TaskManager />} />
            <Route path="monsters" element={<MonsterManager />} />
            <Route path="heroes" element={<HeroManager />} />
            <Route path="coupons" element={<CouponManager />} />
            <Route path="children" element={<ChildManager />} />
            <Route path="preview" element={<BattlePreview />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="about" element={<AboutPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;

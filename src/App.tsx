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
import { QuizManager } from "./features/parent/QuizManager";
import { PrizeManager } from "./features/parent/PrizeManager";
import { StatsPage } from "./features/parent/StatsPage";
import { CareAlertsPage, MoodCalendarPage } from "./features/parent/CarePage";
import { WishManager } from "./features/parent/WishManager";
import { WishPage } from "./features/wish/WishPage";
import { MakeWishPage } from "./features/wish/MakeWishPage";
import { ParentSection, type SectionTab } from "./features/parent/ParentSection";
import { AvatarIcon } from "./content/avatarRegistry";

// 家長模式分組裡的小分頁（2026-11-25 定案的 3×3 分頁）
const REWARD_TABS: SectionTab[] = [
  { to: "coupons", label: "獎勵券", badge: "coupons" },
  { to: "prizes", label: "獎品" },
  { to: "wishes", label: "許願池", badge: "wishes" },
];

const CARE_TABS: SectionTab[] = [
  { to: "moods", label: "心情週曆" },
  { to: "alerts", label: "關心提醒", badge: "care" },
];

const ADVENTURE_TABS: SectionTab[] = [
  { to: "monsters", label: "怪獸", badge: "noMonster" },
  { to: "heroes", label: "英雄" },
  { to: "preview", label: "招式預覽" },
  { to: "quiz", label: "題庫" },
];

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
        <Route path="/child/wishes" element={<WishPage />} />
        <Route path="/child/wishes/new" element={<MakeWishPage />} />

        <Route path="/parent" element={<PinGate />}>
          <Route element={<ParentLayout />}>
            <Route index element={<ParentHome />} />
            <Route path="care" element={<ParentSection label="關心" tabs={CARE_TABS} />}>
              <Route index element={<Navigate to="moods" replace />} />
              <Route path="moods" element={<MoodCalendarPage />} />
              <Route path="alerts" element={<CareAlertsPage />} />
            </Route>
            <Route path="tasks" element={<TaskManager />} />
            <Route path="rewards" element={<ParentSection label="兌獎" tabs={REWARD_TABS} />}>
              <Route index element={<Navigate to="coupons" replace />} />
              <Route path="coupons" element={<CouponManager />} />
              <Route path="prizes" element={<PrizeManager />} />
              <Route path="wishes" element={<WishManager />} />
            </Route>
            <Route path="adventure" element={<ParentSection label="冒險" tabs={ADVENTURE_TABS} />}>
              <Route index element={<Navigate to="monsters" replace />} />
              <Route path="monsters" element={<MonsterManager />} />
              <Route path="heroes" element={<HeroManager />} />
              <Route path="preview" element={<BattlePreview />} />
              <Route path="quiz" element={<QuizManager />} />
            </Route>
            <Route path="children" element={<ChildManager />} />
            <Route path="stats" element={<StatsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="settings/about" element={<AboutPage />} />
            {/* 公司版的舊網址，導到分組後的新位置 */}
            <Route path="coupons" element={<Navigate to="/parent/rewards/coupons" replace />} />
            <Route path="monsters" element={<Navigate to="/parent/adventure/monsters" replace />} />
            <Route path="heroes" element={<Navigate to="/parent/adventure/heroes" replace />} />
            <Route path="preview" element={<Navigate to="/parent/adventure/preview" replace />} />
            <Route path="about" element={<Navigate to="/parent/settings/about" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;

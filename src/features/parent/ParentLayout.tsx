import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useParentAuth } from "../../state/ParentAuthContext";
import { useAppData } from "../../state/AppDataContext";
import { listMonsters, listRewardCoupons, listWishes } from "../../db/repository";
import {
  ChartIcon,
  CoinIcon,
  DoorIcon,
  GiftIcon,
  HeartIcon,
  KidIcon,
  LockIcon,
  ScrollIcon,
  SettingsIcon,
  SwordsIcon,
} from "../../components/GameIcons";
import type { ParentBadges, ParentOutletContext } from "./parentOutlet";
import { loadAllMoodEntries } from "../mood/moodData";
import { findLowMoodAlerts, isAlertAcknowledged } from "../mood/moodAlerts";

type BadgeKey = "coupons" | "monsters" | "care";

// 3×3 分頁（2026-11-25 定案）：第一排常用、第二排管理、第三排孩子／統計／設定。
// 「關心」（第一排中間）和「健康」（第二排右邊）做好才加進來；相關的功能收在分組裡，點進去再分小頁。
const NAV_ITEMS: Array<{ to: string; label: string; icon: ReactNode; end?: boolean; badge?: BadgeKey }> = [
  { to: "/parent", label: "快速給點", icon: <CoinIcon />, end: true },
  { to: "/parent/care", label: "關心", icon: <HeartIcon />, badge: "care" },
  { to: "/parent/rewards", label: "兌獎", icon: <GiftIcon />, badge: "coupons" },
  { to: "/parent/tasks", label: "任務管理", icon: <ScrollIcon /> },
  { to: "/parent/adventure", label: "冒險", icon: <SwordsIcon />, badge: "monsters" },
  { to: "/parent/children", label: "孩子管理", icon: <KidIcon /> },
  { to: "/parent/stats", label: "統計報表", icon: <ChartIcon /> },
  { to: "/parent/settings", label: "設定", icon: <SettingsIcon /> },
];

type Badges = ParentBadges;

export function ParentLayout() {
  const { lock } = useParentAuth();
  const { selectedChildId, children } = useAppData();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [badges, setBadges] = useState<Badges>({ coupons: 0, noMonster: false, care: 0, wishes: 0 });

  const refreshBadges = useCallback(async () => {
    // 連續低落提醒、等待回應的願望跟目前選哪個孩子無關；心情資料 1 分鐘內讀過就不重讀
    const childIds = new Set(children.map((c) => c.id));
    const [moodEntries, allWishes] = await Promise.all([
      loadAllMoodEntries(60_000).catch(() => []),
      listWishes().catch(() => []),
    ]);
    const care = findLowMoodAlerts(children, moodEntries).filter((a) => !isAlertAcknowledged(a)).length;
    const wishes = allWishes.filter((w) => w.status === "等待中" && childIds.has(w.childId)).length;
    if (!selectedChildId) {
      setBadges({ coupons: 0, noMonster: false, care, wishes });
      return;
    }
    const [coupons, monsters] = await Promise.all([listRewardCoupons(selectedChildId), listMonsters(selectedChildId)]);
    setBadges({
      coupons: coupons.filter((c) => !c.redeemed).length,
      noMonster: !monsters.some((m) => m.status === "挑戰中"),
      care,
      wishes,
    });
  }, [selectedChildId, children]);

  // 換孩子或換分頁時重新計算；分頁內的變動由各頁呼叫 refreshBadges
  useEffect(() => {
    void refreshBadges();
  }, [refreshBadges, pathname]);

  const outletContext: ParentOutletContext = {
    refreshBadges: () => void refreshBadges(),
    badges,
  };

  function exitParentMode() {
    lock();
    navigate("/");
  }

  function badgeFor(key: BadgeKey | undefined): { text: string; label: string } | null {
    if (key === "coupons" && badges.coupons + badges.wishes > 0) {
      const total = badges.coupons + badges.wishes;
      const parts = [
        badges.coupons > 0 ? `${badges.coupons} 張待兌現` : "",
        badges.wishes > 0 ? `${badges.wishes} 個願望等回應` : "",
      ].filter(Boolean);
      return { text: String(total), label: parts.join("、") };
    }
    if (key === "monsters" && badges.noMonster) {
      return { text: "!", label: "場上沒有怪獸" };
    }
    if (key === "care" && badges.care > 0) {
      return { text: String(badges.care), label: `${badges.care} 個孩子可能需要多陪陪` };
    }
    return null;
  }

  return (
    <div className="parent-screen">
      <header className="parent-header">
        <div className="parent-header-row">
          <span className="badge-circle sm" style={{ "--tone": "#7c6cf2" } as CSSProperties} aria-hidden="true">
            <LockIcon />
          </span>
          <div className="parent-heading">
            <span className="parent-kicker">PARENT MODE</span>
            <h1 className="page-title">家長模式</h1>
          </div>
          <span className="spacer" />
          <button className="exit-btn" onClick={exitParentMode}>
            <DoorIcon />
            離開
          </button>
        </div>
        <nav className="parent-tabs" aria-label="家長功能">
          {NAV_ITEMS.map((item) => {
            const badge = badgeFor(item.badge);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? "parent-tab active" : "parent-tab")}
              >
                <span className="parent-tab-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="parent-tab-label">{item.label}</span>
                {badge && (
                  <>
                    <span className="tab-badge" aria-hidden="true">
                      {badge.text}
                    </span>
                    <span className="sr-only">（{badge.label}）</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </header>
      <main className="parent-body">
        <Outlet context={outletContext} />
      </main>
    </div>
  );
}

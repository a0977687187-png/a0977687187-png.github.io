import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useParentAuth } from "../../state/ParentAuthContext";
import { useAppData } from "../../state/AppDataContext";
import { listMonsters, listRewardCoupons } from "../../db/repository";
import {
  ChartIcon,
  CoinIcon,
  DoorIcon,
  GiftIcon,
  KidIcon,
  LockIcon,
  ScrollIcon,
  SettingsIcon,
  SwordsIcon,
} from "../../components/GameIcons";
import type { ParentBadges, ParentOutletContext } from "./parentOutlet";

type BadgeKey = "coupons" | "monsters";

// 3×3 分頁（2026-11-25 定案）：第一排常用、第二排管理、第三排孩子／統計／設定。
// 「關心」（第一排中間）和「健康」（第二排右邊）做好才加進來；相關的功能收在分組裡，點進去再分小頁。
const NAV_ITEMS: Array<{ to: string; label: string; icon: ReactNode; end?: boolean; badge?: BadgeKey }> = [
  { to: "/parent", label: "快速給點", icon: <CoinIcon />, end: true },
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
  const { selectedChildId } = useAppData();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [badges, setBadges] = useState<Badges>({ coupons: 0, noMonster: false });

  const refreshBadges = useCallback(async () => {
    if (!selectedChildId) {
      setBadges({ coupons: 0, noMonster: false });
      return;
    }
    const [coupons, monsters] = await Promise.all([listRewardCoupons(selectedChildId), listMonsters(selectedChildId)]);
    setBadges({
      coupons: coupons.filter((c) => !c.redeemed).length,
      noMonster: !monsters.some((m) => m.status === "挑戰中"),
    });
  }, [selectedChildId]);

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
    if (key === "coupons" && badges.coupons > 0) {
      return { text: String(badges.coupons), label: `${badges.coupons} 張待兌現` };
    }
    if (key === "monsters" && badges.noMonster) {
      return { text: "!", label: "場上沒有怪獸" };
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

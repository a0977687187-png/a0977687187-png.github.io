import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useParentAuth } from "../../state/ParentAuthContext";
import { useAppData } from "../../state/AppDataContext";
import { listMonsters, listRewardCoupons } from "../../db/repository";
import {
  CoinIcon,
  DoorIcon,
  KidIcon,
  LockIcon,
  MonsterIcon,
  ScrollIcon,
  SettingsIcon,
  ShieldIcon,
  StarIcon,
  SwordsIcon,
  TicketIcon,
} from "../../components/GameIcons";
import type { ParentOutletContext } from "./parentOutlet";

type BadgeKey = "coupons" | "monsters";

const NAV_ITEMS: Array<{ to: string; label: string; icon: ReactNode; end?: boolean; badge?: BadgeKey }> = [
  { to: "/parent", label: "快速給點", icon: <CoinIcon />, end: true },
  { to: "/parent/tasks", label: "任務管理", icon: <ScrollIcon /> },
  { to: "/parent/monsters", label: "怪獸管理", icon: <MonsterIcon />, badge: "monsters" },
  { to: "/parent/heroes", label: "英雄商店", icon: <ShieldIcon /> },
  { to: "/parent/coupons", label: "獎勵券", icon: <TicketIcon />, badge: "coupons" },
  { to: "/parent/children", label: "孩子管理", icon: <KidIcon /> },
  { to: "/parent/preview", label: "招式預覽", icon: <SwordsIcon /> },
  { to: "/parent/settings", label: "設定", icon: <SettingsIcon /> },
  { to: "/parent/about", label: "關於", icon: <StarIcon /> },
];

interface Badges {
  coupons: number; // 待兌現的獎勵券
  noMonster: boolean; // 場上沒有怪獸，孩子沒得打
}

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

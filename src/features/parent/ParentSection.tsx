// 家長模式的分組頁（兌獎、冒險…）：上面一排小分頁，下面是目前小分頁的內容。
import { NavLink, Outlet } from "react-router-dom";
import { useParentOutlet, type ParentBadges } from "./parentOutlet";

export interface SectionTab {
  to: string; // 相對於這個分組的路徑，例如 "coupons"
  label: string;
  badge?: keyof ParentBadges;
}

export function ParentSection({ label, tabs }: { label: string; tabs: SectionTab[] }) {
  const outlet = useParentOutlet();
  const { badges } = outlet;

  function badgeText(key: keyof ParentBadges | undefined): string | null {
    if (key === "coupons" && badges.coupons > 0) return String(badges.coupons);
    if (key === "noMonster" && badges.noMonster) return "!";
    if (key === "care" && badges.care > 0) return String(badges.care);
    if (key === "wishes" && badges.wishes > 0) return String(badges.wishes);
    return null;
  }

  return (
    <>
      <nav className="section-tabs" aria-label={label}>
        {tabs.map((t) => {
          const badge = badgeText(t.badge);
          return (
            <NavLink key={t.to} to={t.to} className={({ isActive }) => `section-tab${isActive ? " active" : ""}`}>
              {t.label}
              {badge && <span className="tab-badge inline">{badge}</span>}
            </NavLink>
          );
        })}
      </nav>
      <Outlet context={outlet} />
    </>
  );
}

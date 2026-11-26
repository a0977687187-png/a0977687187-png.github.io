import { CURRENT_SCHEMA_VERSION } from "./schema";
import type { Tx } from "./txTypes";
import { CORE_HEROES, LEGACY_HERO_ID_MAP, LEGACY_SKILL_ID_MAP } from "../content/heroesSeed";
import { MONSTER_DESIGNS } from "../content/monsterDesigns";
import type {
  Hero,
  HeroOwnership,
  Monster,
  PointLedgerEntry,
  RewardCoupon,
  Settings,
  SkillUnlock,
} from "../types";

/** 遷移只用到這幾個通用函式，所以本機資料庫和雲端（同步版）都能跑 */
export interface MigrationApi {
  getById<T>(store: string, id: string): Promise<T | undefined>;
  put<T>(store: string, value: T): Promise<void>;
  transact<R>(stores: readonly string[], fn: (tx: Tx) => Promise<R>): Promise<R>;
}

type Migration = (api: MigrationApi) => Promise<void>;

/** v1 的英雄資料還沒有 active（上下架）欄位 */
type HeroV1 = Omit<Hero, "active"> & { active?: boolean };

/** 家裡版 7 月的獎勵券沒有 redeemed（兌換後直接刪掉） */
type CouponV2 = Omit<RewardCoupon, "redeemed"> & { redeemed?: boolean };

// migrations[N] 負責把資料從版本 N 升級到 N+1，每一步都要能重複執行（跑兩次結果一樣），
// 因為兩支同步的手機可能同時打開、同時跑。
const migrations: Record<number, Migration> = {
  // v0 → v1：初版建立，沒有要轉換的東西
  0: async () => {},

  // v1 → v2：英雄商店（公司版 M4）新增「上下架」，已經存在的英雄一律視為上架中
  1: async (api) => {
    await api.transact(["heroes"], async (tx) => {
      for (const hero of await tx.getAll<HeroV1>("heroes")) {
        if (hero.active === undefined) tx.put("heroes", { ...hero, active: true });
      }
    });
  },

  // v2 → v3：合併家裡版與公司版（2026-11-25）。
  // 家裡版（線上同步版）的資料：4 位英雄、3 招 id 改成公司版的、獎勵券補上 redeemed、
  // 怪獸補上 designId。公司版的資料在這一步什麼都不會改。
  2: async (api) => {
    const stores = ["heroes", "skills", "heroOwnership", "skillUnlocks", "rewardCoupons", "monsters", "pointLedger"];
    await api.transact(stores, async (tx) => {
      // 英雄：家裡版舊 id 換成公司版的。價格和上下架沿用這個家庭原本的設定（孩子可能正在存錢買）。
      for (const [oldId, newId] of Object.entries(LEGACY_HERO_ID_MAP)) {
        const old = await tx.get<HeroV1>("heroes", oldId);
        if (!old) continue;
        const base = (await tx.get<Hero>("heroes", newId)) ?? CORE_HEROES.find((h) => h.id === newId);
        if (base) tx.put("heroes", { ...base, price: old.price, active: old.active ?? true });
        tx.remove("heroes", oldId);
      }

      // 招式：舊 id 的資料刪掉，新 id 的招式由內建內容包（seed.ts）補上
      for (const oldId of Object.keys(LEGACY_SKILL_ID_MAP)) {
        if (await tx.get("skills", oldId)) tx.remove("skills", oldId);
      }

      const mapHero = (id: string) => LEGACY_HERO_ID_MAP[id] ?? id;
      const mapSkill = (id: string) => LEGACY_SKILL_ID_MAP[id] ?? id;

      for (const o of await tx.getAll<HeroOwnership>("heroOwnership")) {
        const next = { ...o, heroId: mapHero(o.heroId), activeSkillId: mapSkill(o.activeSkillId) };
        if (next.heroId !== o.heroId || next.activeSkillId !== o.activeSkillId) tx.put("heroOwnership", next);
      }

      for (const u of await tx.getAll<SkillUnlock>("skillUnlocks")) {
        const skillId = mapSkill(u.skillId);
        if (skillId !== u.skillId) tx.put("skillUnlocks", { ...u, skillId });
      }

      // 點數紀錄裡買英雄的 refId 一起改，統計才對得上
      for (const e of await tx.getAll<PointLedgerEntry>("pointLedger")) {
        if (e.refType !== "purchase" || !e.refId) continue;
        const refId = mapSkill(mapHero(e.refId));
        if (refId !== e.refId) tx.put("pointLedger", { ...e, refId });
      }

      // 獎勵券：家裡版兌換後會直接刪掉，所以留下來的都是還沒兌換的
      for (const c of await tx.getAll<CouponV2>("rewardCoupons")) {
        if (c.redeemed === undefined) tx.put("rewardCoupons", { ...c, redeemed: false });
      }

      // 怪獸：家裡版用 avatar（monster-xxx）記造型，補上公司版的 designId（決定戰鬥場景）；
      // 公司版用臨時造型的怪獸，換成正式插畫
      for (const m of await tx.getAll<Monster>("monsters")) {
        const design = m.designId
          ? MONSTER_DESIGNS.find((d) => d.designId === m.designId)
          : MONSTER_DESIGNS.find((d) => `monster-${d.designId}` === m.avatar);
        if (!design) continue;
        const next: Monster = {
          ...m,
          designId: design.designId,
          avatar: m.avatar === "monster-placeholder" ? design.avatar : m.avatar,
        };
        if (next.designId !== m.designId || next.avatar !== m.avatar) tx.put("monsters", next);
      }
    });
  },
};

const SETTINGS_KEY = "singleton";

function defaultSettings(): Settings {
  return {
    id: SETTINGS_KEY,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    parentPin: "",
    securityQuestion: null,
    soundEnabled: true,
    redemptionWeekday: null,
    setupCompleted: false,
  };
}

/**
 * 把資料升級到最新版本，並確保 settings 存在。
 * 同步版的新家庭是一個全空的雲端資料庫，這裡會建立預設 settings（初始設定精靈才會出現）。
 */
export async function runMigrations(api: MigrationApi): Promise<void> {
  const existing = await api.getById<Settings>("settings", SETTINGS_KEY);
  let version = existing?.schemaVersion ?? 0;
  if (existing && version >= CURRENT_SCHEMA_VERSION) return; // 已經是最新，不用寫任何東西

  while (version < CURRENT_SCHEMA_VERSION) {
    await migrations[version]?.(api);
    version += 1;
  }

  // 重新讀一次：遷移期間另一支手機可能剛好改了設定
  const latest = (await api.getById<Settings>("settings", SETTINGS_KEY)) ?? existing ?? defaultSettings();
  await api.put("settings", { ...latest, schemaVersion: CURRENT_SCHEMA_VERSION });
}

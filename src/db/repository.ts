import { getAll, getById, put, remove, getDb } from "./database";
import {
  CORE_HEROES,
  CORE_SKILLS,
  CUSTOM_HERO_NAME_MAX,
  CUSTOM_PACK_ID,
  CUSTOM_SKILL_NAME_MAX,
  STARTER_HERO_ID,
} from "../content/heroesSeed";
import type {
  Child,
  ContentPack,
  Task,
  DeductionRule,
  Monster,
  Hero,
  HeroOwnership,
  Skill,
  SkillUnlock,
  PointLedgerEntry,
  LedgerRefType,
  Prize,
  Question,
  RewardCoupon,
  Settings,
} from "../types";

function uid(): string {
  return crypto.randomUUID();
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------- Settings ----------
export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const settings = await db.get("settings", "singleton");
  return settings as Settings;
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const next = { ...current, ...patch };
  await put("settings", next);
  return next;
}

// ---------- Children ----------
export async function listChildren(): Promise<Child[]> {
  return getAll<Child>("children");
}

export async function getChild(id: string): Promise<Child | undefined> {
  return getById<Child>("children", id);
}

export async function createChild(data: Omit<Child, "id" | "pointsCache" | "createdAt">): Promise<Child> {
  const child: Child = { ...data, id: uid(), pointsCache: 0, createdAt: nowIso() };
  await put("children", child);
  return child;
}

export async function updateChild(id: string, patch: Partial<Child>): Promise<Child | undefined> {
  const existing = await getChild(id);
  if (!existing) return undefined;
  const next = { ...existing, ...patch };
  await put("children", next);
  return next;
}

export async function deleteChild(id: string): Promise<void> {
  await remove("children", id);
}

// ---------- Tasks ----------
export async function listTasks(childId?: string): Promise<Task[]> {
  const all = await getAll<Task>("tasks");
  return childId ? all.filter((t) => t.childId === childId) : all;
}

export async function createTask(data: Omit<Task, "id" | "createdAt">): Promise<Task> {
  const task: Task = { ...data, id: uid(), createdAt: nowIso() };
  await put("tasks", task);
  return task;
}

export async function updateTask(id: string, patch: Partial<Task>): Promise<Task | undefined> {
  const existing = await getById<Task>("tasks", id);
  if (!existing) return undefined;
  const next = { ...existing, ...patch };
  await put("tasks", next);
  return next;
}

export async function deleteTask(id: string): Promise<void> {
  await remove("tasks", id);
}

// ---------- Deduction rules ----------
export async function listDeductionRules(childId?: string): Promise<DeductionRule[]> {
  const all = await getAll<DeductionRule>("deductionRules");
  return childId ? all.filter((r) => r.childId === childId) : all;
}

export async function createDeductionRule(
  data: Omit<DeductionRule, "id" | "createdAt">
): Promise<DeductionRule> {
  const rule: DeductionRule = { ...data, id: uid(), createdAt: nowIso() };
  await put("deductionRules", rule);
  return rule;
}

export async function updateDeductionRule(
  id: string,
  patch: Partial<DeductionRule>
): Promise<DeductionRule | undefined> {
  const existing = await getById<DeductionRule>("deductionRules", id);
  if (!existing) return undefined;
  const next = { ...existing, ...patch };
  await put("deductionRules", next);
  return next;
}

export async function deleteDeductionRule(id: string): Promise<void> {
  await remove("deductionRules", id);
}

// ---------- Point ledger (single source of truth for points) ----------
export async function listLedger(childId?: string): Promise<PointLedgerEntry[]> {
  const all = await getAll<PointLedgerEntry>("pointLedger");
  const filtered = childId ? all.filter((e) => e.childId === childId) : all;
  return filtered.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

async function applyLedgerEntry(
  childId: string,
  delta: number,
  reason: string,
  refType: LedgerRefType,
  refId?: string
): Promise<{ entry: PointLedgerEntry; child: Child }> {
  const child = await getChild(childId);
  if (!child) throw new Error("Child not found: " + childId);

  const nextPoints = Math.max(0, child.pointsCache + delta);
  const actualDelta = nextPoints - child.pointsCache;

  const entry: PointLedgerEntry = {
    id: uid(),
    childId,
    delta: actualDelta,
    reason,
    refType,
    refId,
    timestamp: nowIso(),
  };
  await put("pointLedger", entry);

  const updatedChild = { ...child, pointsCache: nextPoints };
  await put("children", updatedChild);

  return { entry, child: updatedChild };
}

export async function givePointsForTask(
  childId: string,
  task: Task,
  multiplier = 1,
  reasonOverride?: string
): Promise<{ entry: PointLedgerEntry; child: Child; awarded: boolean }> {
  if (task.reinforceMode === "間歇") {
    const awarded = Math.random() < task.intermittentRate;
    if (!awarded) {
      return {
        child: (await getChild(childId))!,
        awarded: false,
        entry: {
          id: uid(),
          childId,
          delta: 0,
          reason: reasonOverride ?? task.title,
          refType: "task",
          refId: task.id,
          timestamp: nowIso(),
        },
      };
    }
  }
  const points = Math.round(task.points * multiplier);
  const result = await applyLedgerEntry(
    childId,
    points,
    reasonOverride ?? task.title,
    "task",
    task.id
  );
  return { ...result, awarded: true };
}

export async function applyDeduction(
  childId: string,
  rule: DeductionRule
): Promise<{ entry: PointLedgerEntry; child: Child }> {
  return applyLedgerEntry(childId, -Math.abs(rule.points), rule.title, "deduction", rule.id);
}

export async function adjustPoints(
  childId: string,
  delta: number,
  reason: string
): Promise<{ entry: PointLedgerEntry; child: Child }> {
  return applyLedgerEntry(childId, delta, reason, "adjust");
}

// ---------- Monsters ----------
export async function listMonsters(childId?: string): Promise<Monster[]> {
  const all = await getAll<Monster>("monsters");
  return childId ? all.filter((m) => m.childId === childId) : all;
}

export async function createMonster(
  data: Omit<Monster, "id" | "createdAt" | "currentHp">
): Promise<Monster> {
  const monster: Monster = { ...data, id: uid(), currentHp: data.maxHp, createdAt: nowIso() };
  await put("monsters", monster);
  return monster;
}

export async function updateMonster(id: string, patch: Partial<Monster>): Promise<Monster | undefined> {
  const existing = await getById<Monster>("monsters", id);
  if (!existing) return undefined;
  const next = { ...existing, ...patch };
  await put("monsters", next);
  return next;
}

export async function deleteMonster(id: string): Promise<void> {
  await remove("monsters", id);
}

/** 關卡排隊順序：queueOrder 小的先上場；舊資料沒有 queueOrder 時依建立時間。 */
export function compareQueue(a: Monster, b: Monster): number {
  const ao = a.queueOrder ?? Number.MAX_SAFE_INTEGER;
  const bo = b.queueOrder ?? Number.MAX_SAFE_INTEGER;
  return ao - bo || a.createdAt.localeCompare(b.createdAt);
}

/** 家長新增／編輯怪獸時填的欄位 */
export type MonsterDraft = Pick<Monster, "name" | "avatar" | "maxHp" | "costPerAttack" | "reward"> & {
  designId?: string;
};

function cleanDraft(draft: MonsterDraft): MonsterDraft {
  return {
    name: draft.name.trim() || "神秘怪獸",
    avatar: draft.avatar,
    designId: draft.designId,
    maxHp: Math.max(1, Math.round(draft.maxHp) || 1),
    costPerAttack: Math.max(1, Math.round(draft.costPerAttack) || 1),
    reward: draft.reward.trim() || "神秘小獎勵",
  };
}

/** 新增怪獸：場上沒有怪獸就直接上場，否則排到關卡最後面。 */
export async function addMonster(childId: string, draft: MonsterDraft): Promise<Monster> {
  const db = await getDb();
  const tx = db.transaction("monsters", "readwrite");
  const store = tx.objectStore("monsters");
  const mine = ((await store.getAll()) as Monster[]).filter((m) => m.childId === childId);
  const hasActive = mine.some((m) => m.status === "挑戰中");
  const lastOrder = mine.filter((m) => m.status === "排隊中").reduce((max, m) => Math.max(max, m.queueOrder ?? 0), 0);
  const clean = cleanDraft(draft);
  const monster: Monster = {
    ...clean,
    id: uid(),
    childId,
    currentHp: clean.maxHp,
    status: hasActive ? "排隊中" : "挑戰中",
    ...(hasActive ? { queueOrder: lastOrder + 1 } : {}),
    createdAt: nowIso(),
  };
  await Promise.all([store.put(monster), tx.done]);
  return monster;
}

/**
 * 編輯怪獸。已經打掉的血量會保留：血量上限調整後，剩餘血量跟著平移，
 * 但至少留 1 滴——擊倒一定要由孩子親手打出來，不會因為家長改數字就直接倒下。
 */
export async function editMonster(id: string, draft: MonsterDraft): Promise<Monster> {
  const existing = await getById<Monster>("monsters", id);
  if (!existing) throw new Error("找不到這隻怪獸");
  if (existing.status === "已擊倒") throw new Error("已經擊倒的怪獸不能修改");
  const clean = cleanDraft(draft);
  const damageTaken = Math.max(0, existing.maxHp - existing.currentHp);
  const next: Monster = { ...existing, ...clean, currentHp: Math.max(1, clean.maxHp - damageTaken) };
  await put("monsters", next);
  return next;
}

/**
 * 派怪獸上場。場上原本的怪獸（如果有）退回關卡第一個，血量保留，下次上場接著打。
 * 整個交換在同一個交易裡完成，不會出現兩隻怪獸同時在場上。
 */
export async function startMonster(
  childId: string,
  monsterId: string
): Promise<{ started: Monster; benched: Monster | null }> {
  const db = await getDb();
  const tx = db.transaction("monsters", "readwrite");
  const store = tx.objectStore("monsters");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const mine = ((await store.getAll()) as Monster[]).filter((m) => m.childId === childId);
  const target = mine.find((m) => m.id === monsterId);
  if (!target) return fail("找不到這隻怪獸");
  if (target.status !== "排隊中") return fail("這隻怪獸不在關卡排隊中");

  const current = mine.find((m) => m.status === "挑戰中") ?? null;
  const rest = mine.filter((m) => m.status === "排隊中" && m.id !== target.id).sort(compareQueue);
  const queue = current ? [current, ...rest] : rest;
  const writes: Monster[] = queue.map((m) => ({ ...m, status: "排隊中" }));
  writes.forEach((m, i) => (m.queueOrder = i + 1));
  const started: Monster = { ...target, status: "挑戰中" };
  delete started.queueOrder;
  await Promise.all([...[started, ...writes].map((m) => store.put(m)), tx.done]);
  return { started, benched: current ? writes[0] : null };
}

/** 關卡排隊往前（-1）或往後（+1）移一格，順便把順序整理成 1、2、3… */
export async function moveQueuedMonster(childId: string, monsterId: string, direction: -1 | 1): Promise<void> {
  const db = await getDb();
  const tx = db.transaction("monsters", "readwrite");
  const store = tx.objectStore("monsters");
  const queue = ((await store.getAll()) as Monster[])
    .filter((m) => m.childId === childId && m.status === "排隊中")
    .sort(compareQueue);
  const from = queue.findIndex((m) => m.id === monsterId);
  const to = from + direction;
  if (from >= 0 && to >= 0 && to < queue.length) {
    [queue[from], queue[to]] = [queue[to], queue[from]];
  }
  await Promise.all([...queue.map((m, i) => store.put({ ...m, queueOrder: i + 1 })), tx.done]);
}

/**
 * 孩子最近每天大約拿到幾點，給「打倒怪獸要幾天」試算用。
 * 取近 14 天的加點總和 ÷ 天數（孩子建立不滿 14 天就用實際天數）；還沒有紀錄時，用啟用中任務的點數合計估算。
 */
export async function estimateDailyPoints(childId: string): Promise<number> {
  const [child, ledger, tasks] = await Promise.all([getChild(childId), listLedger(childId), listTasks(childId)]);
  const DAY = 86_400_000;
  const now = Date.now();
  const windowStart = now - 14 * DAY;
  const createdAt = child ? new Date(child.createdAt).getTime() : windowStart;
  const days = Math.min(14, Math.max(1, Math.ceil((now - Math.max(windowStart, createdAt)) / DAY)));
  const earned = ledger
    .filter((e) => e.delta > 0 && new Date(e.timestamp).getTime() >= windowStart)
    .reduce((sum, e) => sum + e.delta, 0);
  if (earned > 0) return Math.max(1, Math.round(earned / days));
  const taskTotal = tasks.filter((t) => t.active).reduce((sum, t) => sum + t.points, 0);
  return Math.max(1, taskTotal || 10);
}

// ---------- Battle ----------
export interface AttackResult {
  child: Child;
  monster: Monster;
  damage: number;
  defeated: boolean;
  coupon: RewardCoupon | null;
}

/**
 * 攻擊一次：扣點、寫流水帳、扣怪獸血量；血量歸零時標記擊倒並發一張獎勵券。
 * 全部在同一個交易裡完成，不會出現「點數扣了但怪獸沒扣血」的半套狀態。
 */
export async function attackMonster(childId: string, monsterId: string, damage = 1): Promise<AttackResult> {
  const db = await getDb();
  const tx = db.transaction(["children", "monsters", "pointLedger", "rewardCoupons"], "readwrite");
  // 驗證失敗時不寫任何東西，等交易自然結束再丟錯誤（避免 abort 造成未處理的 rejection）
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };

  const child = (await tx.objectStore("children").get(childId)) as Child | undefined;
  if (!child) return fail("找不到孩子的資料");
  const monster = (await tx.objectStore("monsters").get(monsterId)) as Monster | undefined;
  if (!monster || monster.childId !== childId) return fail("找不到這隻怪獸");
  if (monster.status !== "挑戰中" || monster.currentHp <= 0) return fail("這隻怪獸已經被打倒了");
  if (child.pointsCache < monster.costPerAttack) return fail("點數不夠");

  const timestamp = nowIso();
  const nextHp = Math.max(0, monster.currentHp - Math.max(1, Math.round(damage)));
  const defeated = nextHp === 0;
  const updatedChild: Child = { ...child, pointsCache: child.pointsCache - monster.costPerAttack };
  const updatedMonster: Monster = defeated
    ? { ...monster, currentHp: 0, status: "已擊倒", defeatedAt: timestamp }
    : { ...monster, currentHp: nextHp };
  const entry: PointLedgerEntry = {
    id: uid(),
    childId,
    delta: -monster.costPerAttack,
    reason: `攻擊【${monster.name}】`,
    refType: "attack",
    refId: monster.id,
    timestamp,
  };
  const coupon: RewardCoupon | null = defeated
    ? {
        id: uid(),
        childId,
        monsterId: monster.id,
        monsterName: monster.name,
        reward: monster.reward,
        redeemed: false,
        createdAt: timestamp,
      }
    : null;

  await Promise.all([
    tx.objectStore("children").put(updatedChild),
    tx.objectStore("monsters").put(updatedMonster),
    tx.objectStore("pointLedger").put(entry),
    ...(coupon ? [tx.objectStore("rewardCoupons").put(coupon)] : []),
    tx.done,
  ]);
  return { child: updatedChild, monster: updatedMonster, damage: monster.currentHp - nextHp, defeated, coupon };
}

// ---------- Heroes / Skills（說明書 3.4 英雄商店） ----------
export interface BattleLoadout {
  hero: Hero;
  skill: Skill;
}

export async function listHeroes(): Promise<Hero[]> {
  return getAll<Hero>("heroes");
}

export async function listSkills(): Promise<Skill[]> {
  return getAll<Skill>("skills");
}

const CORE_HERO_ORDER = CORE_HEROES.map((h) => h.id);

/** 商店與家長頁共用的英雄順序：內建英雄照 seed 的順序，其他（自訂、內容包）依建立時間排在後面 */
export function sortHeroes(heroes: Hero[]): Hero[] {
  const rank = (h: Hero) => {
    const i = CORE_HERO_ORDER.indexOf(h.id);
    return i >= 0 ? i : CORE_HERO_ORDER.length;
  };
  return [...heroes].sort(
    (a, b) => rank(a) - rank(b) || (a.createdAt ?? "").localeCompare(b.createdAt ?? "") || a.id.localeCompare(b.id),
  );
}

/** 英雄身上的招式（照 skillIds 的順序；資料找不到的略過） */
export function skillsOfHero(hero: Hero, skills: Skill[]): Skill[] {
  return hero.skillIds.map((id) => skills.find((s) => s.id === id)).filter((s): s is Skill => s !== undefined);
}

/** 孩子能不能用這招：招牌招式一定能用；解鎖點數 0 是隨英雄附贈；其他要解鎖過 */
export function isSkillAvailable(hero: Hero, skill: Skill, unlockedSkillIds: ReadonlySet<string>): boolean {
  return skill.id === hero.defaultSkillId || skill.unlockCost <= 0 || unlockedSkillIds.has(skill.id);
}

/** 商店有沒有在賣：英雄上架中，而且所屬的內容包沒有被停用 */
export function isHeroOnSale(hero: Hero, packs: ContentPack[]): boolean {
  return hero.active !== false && packs.find((p) => p.packId === hero.packId)?.active !== false;
}

function defaultSkillOf(hero: Hero, skills: Skill[]): Skill {
  return (
    skills.find((s) => s.id === hero.defaultSkillId) ??
    CORE_SKILLS.find((s) => s.id === hero.defaultSkillId) ??
    CORE_SKILLS[0]
  );
}

/**
 * 從資料算出出戰的英雄與招式。還沒有出戰紀錄時用初始英雄；
 * 選的招式不能用（沒解鎖、資料不見了）時改用招牌招式，戰鬥頁永遠有招可出。
 */
export function resolveLoadout(
  heroes: Hero[],
  skills: Skill[],
  owned: HeroOwnership[],
  unlockedSkillIds: ReadonlySet<string>,
): BattleLoadout {
  const deployed = owned.find((o) => o.isDeployed && heroes.some((h) => h.id === o.heroId));
  const hero =
    heroes.find((h) => h.id === deployed?.heroId) ??
    heroes.find((h) => h.id === STARTER_HERO_ID) ??
    heroes[0] ??
    CORE_HEROES[0];
  const preferredId = owned.find((o) => o.heroId === hero.id)?.activeSkillId;
  const preferred = skills.find((s) => s.id === preferredId);
  const usable = preferred && hero.skillIds.includes(preferred.id) && isSkillAvailable(hero, preferred, unlockedSkillIds);
  return { hero, skill: usable ? preferred : defaultSkillOf(hero, skills) };
}

/** 目前出戰的英雄與招式（戰鬥頁用）。還沒買過英雄時，用免費的初始英雄（說明書 3.4）。 */
export async function getBattleLoadout(childId: string): Promise<BattleLoadout> {
  const [heroes, skills, owned, unlocks] = await Promise.all([
    listHeroes(),
    listSkills(),
    getAll<HeroOwnership>("heroOwnership"),
    getAll<SkillUnlock>("skillUnlocks"),
  ]);
  return resolveLoadout(
    heroes,
    skills,
    owned.filter((o) => o.childId === childId),
    new Set(unlocks.filter((u) => u.childId === childId).map((u) => u.skillId)),
  );
}

function starterOwnership(childId: string, hero: Hero, isDeployed: boolean, acquiredAt: string): HeroOwnership {
  return { id: uid(), childId, heroId: hero.id, activeSkillId: hero.defaultSkillId, isDeployed, acquiredAt };
}

export interface HeroShopData {
  child: Child;
  heroes: Hero[]; // 已排序，含下架的英雄（孩子已經擁有的照樣顯示）
  skills: Skill[];
  packs: ContentPack[];
  owned: HeroOwnership[]; // 這個孩子擁有的英雄，一定包含初始英雄
  unlockedSkillIds: string[];
  loadout: BattleLoadout;
}

/** 孩子端英雄商店的資料。每個孩子預設擁有初始英雄：還沒有紀錄就順手補一筆。 */
export async function getHeroShop(childId: string): Promise<HeroShopData> {
  const db = await getDb();
  const tx = db.transaction(["children", "heroes", "skills", "heroOwnership", "skillUnlocks", "contentPacks"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const child = (await tx.objectStore("children").get(childId)) as Child | undefined;
  if (!child) return fail("找不到孩子的資料");
  const [heroes, skills, allOwned, allUnlocks, packs] = (await Promise.all([
    tx.objectStore("heroes").getAll(),
    tx.objectStore("skills").getAll(),
    tx.objectStore("heroOwnership").getAll(),
    tx.objectStore("skillUnlocks").getAll(),
    tx.objectStore("contentPacks").getAll(),
  ])) as [Hero[], Skill[], HeroOwnership[], SkillUnlock[], ContentPack[]];
  const owned = allOwned.filter((o) => o.childId === childId);
  const starter = heroes.find((h) => h.id === STARTER_HERO_ID);
  if (starter && !owned.some((o) => o.heroId === starter.id)) {
    const record = starterOwnership(childId, starter, !owned.some((o) => o.isDeployed), child.createdAt);
    await tx.objectStore("heroOwnership").put(record);
    owned.push(record);
  }
  await tx.done;
  const unlockedSkillIds = allUnlocks.filter((u) => u.childId === childId).map((u) => u.skillId);
  return {
    child,
    heroes: sortHeroes(heroes),
    skills,
    packs,
    owned,
    unlockedSkillIds,
    loadout: resolveLoadout(heroes, skills, owned, new Set(unlockedSkillIds)),
  };
}

export interface HeroPurchaseResult {
  child: Child;
  hero: Hero;
  ownership: HeroOwnership;
}

/**
 * 用點數買英雄：扣點、寫流水帳（purchase）、寫入擁有紀錄，全部在同一個交易裡完成，
 * 不會出現「點數扣了但英雄沒拿到」的半套狀態。買到的英雄先收進收藏，由孩子決定要不要派出戰。
 */
export async function buyHero(childId: string, heroId: string): Promise<HeroPurchaseResult> {
  const db = await getDb();
  const tx = db.transaction(["children", "heroes", "heroOwnership", "pointLedger", "contentPacks"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const child = (await tx.objectStore("children").get(childId)) as Child | undefined;
  if (!child) return fail("找不到孩子的資料");
  const hero = (await tx.objectStore("heroes").get(heroId)) as Hero | undefined;
  if (!hero) return fail("找不到這位英雄");
  const owned = ((await tx.objectStore("heroOwnership").getAll()) as HeroOwnership[]).filter((o) => o.childId === childId);
  if (hero.id === STARTER_HERO_ID || owned.some((o) => o.heroId === hero.id)) return fail("已經有這位英雄了");
  const packs = (await tx.objectStore("contentPacks").getAll()) as ContentPack[];
  if (!isHeroOnSale(hero, packs)) return fail("這位英雄已經下架了");
  const price = Math.max(0, Math.round(hero.price));
  if (child.pointsCache < price) return fail("點數不夠");

  const timestamp = nowIso();
  const ownership: HeroOwnership = {
    id: uid(),
    childId,
    heroId: hero.id,
    activeSkillId: hero.defaultSkillId,
    isDeployed: false,
    acquiredAt: timestamp,
  };
  const updatedChild: Child = { ...child, pointsCache: child.pointsCache - price };
  const writes: Promise<unknown>[] = [tx.objectStore("heroOwnership").put(ownership)];
  if (price > 0) {
    const entry: PointLedgerEntry = {
      id: uid(),
      childId,
      delta: -price,
      reason: `購買英雄【${hero.name}】`,
      refType: "purchase",
      refId: hero.id,
      timestamp,
    };
    writes.push(tx.objectStore("children").put(updatedChild), tx.objectStore("pointLedger").put(entry));
  }
  await Promise.all([...writes, tx.done]);
  return { child: updatedChild, hero, ownership };
}

/** 派英雄出戰（同一時間只有一位）。初始英雄就算還沒有擁有紀錄也能派。 */
export async function deployHero(childId: string, heroId: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["children", "heroes", "heroOwnership"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const hero = (await tx.objectStore("heroes").get(heroId)) as Hero | undefined;
  if (!hero) return fail("找不到這位英雄");
  const store = tx.objectStore("heroOwnership");
  const mine = ((await store.getAll()) as HeroOwnership[]).filter((o) => o.childId === childId);
  const existing = mine.find((o) => o.heroId === heroId);
  if (!existing && heroId !== STARTER_HERO_ID) return fail("還沒有這位英雄");
  const child = existing ? undefined : ((await tx.objectStore("children").get(childId)) as Child | undefined);
  const target = existing ?? starterOwnership(childId, hero, true, child?.createdAt ?? nowIso());
  const writes = mine.filter((o) => o.isDeployed && o.id !== target.id).map((o) => store.put({ ...o, isDeployed: false }));
  await Promise.all([...writes, store.put({ ...target, isDeployed: true }), tx.done]);
}

export interface SkillUnlockResult {
  child: Child;
  hero: Hero;
  skill: Skill;
  unlock: SkillUnlock;
}

/** 用點數解鎖招式：扣點、寫流水帳（purchase）、寫入解鎖紀錄，同一個交易完成。 */
export async function unlockSkill(childId: string, heroId: string, skillId: string): Promise<SkillUnlockResult> {
  const db = await getDb();
  const tx = db.transaction(["children", "heroes", "skills", "heroOwnership", "skillUnlocks", "pointLedger"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const child = (await tx.objectStore("children").get(childId)) as Child | undefined;
  if (!child) return fail("找不到孩子的資料");
  const hero = (await tx.objectStore("heroes").get(heroId)) as Hero | undefined;
  if (!hero) return fail("找不到這位英雄");
  const skill = (await tx.objectStore("skills").get(skillId)) as Skill | undefined;
  if (!skill || !hero.skillIds.includes(skill.id)) return fail("這位英雄不會這招");
  const owned = ((await tx.objectStore("heroOwnership").getAll()) as HeroOwnership[]).some(
    (o) => o.childId === childId && o.heroId === hero.id,
  );
  if (!owned && hero.id !== STARTER_HERO_ID) return fail("還沒有這位英雄");
  const unlocks = ((await tx.objectStore("skillUnlocks").getAll()) as SkillUnlock[]).filter((u) => u.childId === childId);
  if (isSkillAvailable(hero, skill, new Set(unlocks.map((u) => u.skillId)))) return fail("已經學會這招了");
  const cost = Math.max(0, Math.round(skill.unlockCost));
  if (child.pointsCache < cost) return fail("點數不夠");

  const timestamp = nowIso();
  const unlock: SkillUnlock = { id: uid(), childId, skillId: skill.id, unlockedAt: timestamp };
  const updatedChild: Child = { ...child, pointsCache: child.pointsCache - cost };
  const entry: PointLedgerEntry = {
    id: uid(),
    childId,
    delta: -cost,
    reason: `解鎖招式【${skill.name}】`,
    refType: "purchase",
    refId: skill.id,
    timestamp,
  };
  await Promise.all([
    tx.objectStore("skillUnlocks").put(unlock),
    tx.objectStore("children").put(updatedChild),
    tx.objectStore("pointLedger").put(entry),
    tx.done,
  ]);
  return { child: updatedChild, hero, skill, unlock };
}

/**
 * 換上出戰招式。隨英雄附贈的招式用過一次就記成「已學會」，
 * 之後家長就算調高解鎖點數，孩子學會的招式也不會被收回。
 */
export async function equipSkill(childId: string, heroId: string, skillId: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["children", "heroes", "skills", "heroOwnership", "skillUnlocks"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const hero = (await tx.objectStore("heroes").get(heroId)) as Hero | undefined;
  if (!hero) return fail("找不到這位英雄");
  const skill = (await tx.objectStore("skills").get(skillId)) as Skill | undefined;
  if (!skill || !hero.skillIds.includes(skill.id)) return fail("這位英雄不會這招");
  const ownStore = tx.objectStore("heroOwnership");
  const mine = ((await ownStore.getAll()) as HeroOwnership[]).filter((o) => o.childId === childId);
  const existing = mine.find((o) => o.heroId === hero.id);
  if (!existing && hero.id !== STARTER_HERO_ID) return fail("還沒有這位英雄");
  const unlockStore = tx.objectStore("skillUnlocks");
  const unlocked = new Set(
    ((await unlockStore.getAll()) as SkillUnlock[]).filter((u) => u.childId === childId).map((u) => u.skillId),
  );
  if (!isSkillAvailable(hero, skill, unlocked)) return fail("還沒學會這招");

  const timestamp = nowIso();
  const child = existing ? undefined : ((await tx.objectStore("children").get(childId)) as Child | undefined);
  const ownership = existing ?? starterOwnership(childId, hero, !mine.some((o) => o.isDeployed), child?.createdAt ?? timestamp);
  const writes: Promise<unknown>[] = [ownStore.put({ ...ownership, activeSkillId: skill.id })];
  if (skill.id !== hero.defaultSkillId && !unlocked.has(skill.id)) {
    writes.push(unlockStore.put({ id: uid(), childId, skillId: skill.id, unlockedAt: timestamp } satisfies SkillUnlock));
  }
  await Promise.all([...writes, tx.done]);
}

// ---------- 家長：英雄商店管理 ----------
export const MAX_SHOP_PRICE = 999;

function clampPrice(n: number): number {
  return Math.min(MAX_SHOP_PRICE, Math.max(0, Math.round(n) || 0));
}

export interface HeroCatalog {
  heroes: Hero[]; // 已排序
  skills: Skill[];
  ownership: HeroOwnership[]; // 所有孩子的擁有紀錄
}

export async function getHeroCatalog(): Promise<HeroCatalog> {
  const [heroes, skills, ownership] = await Promise.all([listHeroes(), listSkills(), getAll<HeroOwnership>("heroOwnership")]);
  return { heroes: sortHeroes(heroes), skills, ownership };
}

/** 調整英雄價格與招式解鎖點數。初始英雄固定免費；招牌招式固定隨英雄附贈。 */
export async function saveHeroPricing(heroId: string, price: number, skillCosts: Record<string, number>): Promise<Hero> {
  const db = await getDb();
  const tx = db.transaction(["heroes", "skills"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const hero = (await tx.objectStore("heroes").get(heroId)) as Hero | undefined;
  if (!hero) return fail("找不到這位英雄");
  const next: Hero = { ...hero, price: hero.id === STARTER_HERO_ID ? 0 : clampPrice(price) };
  const skillStore = tx.objectStore("skills");
  const skills = (await skillStore.getAll()) as Skill[];
  const writes: Promise<unknown>[] = [tx.objectStore("heroes").put(next)];
  for (const skill of skills) {
    const cost = skillCosts[skill.id];
    if (cost === undefined || !hero.skillIds.includes(skill.id) || skill.id === hero.defaultSkillId) continue;
    writes.push(skillStore.put({ ...skill, unlockCost: clampPrice(cost) }));
  }
  await Promise.all([...writes, tx.done]);
  return next;
}

/** 上架／下架。下架只是商店不再販售，已經買到的孩子照常使用。初始英雄不能下架。 */
export async function setHeroActive(heroId: string, active: boolean): Promise<Hero> {
  if (heroId === STARTER_HERO_ID && !active) throw new Error("初始英雄是每個孩子一開始就有的，不能下架");
  const hero = await getById<Hero>("heroes", heroId);
  if (!hero) throw new Error("找不到這位英雄");
  const next: Hero = { ...hero, active };
  await put("heroes", next);
  return next;
}

/** 家長自訂英雄（上傳圖片＋命名＋招式名，說明書 3.4） */
export interface CustomHeroDraft {
  name: string;
  avatar: string; // 上傳圖片的 data URL
  price: number;
  skillName: string;
  effectColor: string;
  animationType: Skill["animationType"];
  particleShape: Skill["particleShape"];
}

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** 新增（heroId 為 null）或修改自訂英雄與它的招式 */
export async function saveCustomHero(heroId: string | null, draft: CustomHeroDraft): Promise<Hero> {
  if (!draft.avatar.startsWith("data:image/")) throw new Error("請先上傳英雄的圖片");
  const name = draft.name.trim().slice(0, CUSTOM_HERO_NAME_MAX) || "神秘英雄";
  const skillName = draft.skillName.trim().slice(0, CUSTOM_SKILL_NAME_MAX) || "神秘必殺技！";
  // 特效色會寫進戰鬥特效的 SVG，只接受 #rrggbb
  const effectColor = HEX_COLOR.test(draft.effectColor) ? draft.effectColor : "#f7c948";
  const db = await getDb();
  const tx = db.transaction(["heroes", "skills"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const heroStore = tx.objectStore("heroes");
  const skillStore = tx.objectStore("skills");
  const effects = { name: skillName, effectColor, animationType: draft.animationType, particleShape: draft.particleShape };

  if (heroId === null) {
    const skill: Skill = { id: `skill-custom-${uid()}`, ...effects, unlockCost: 0, packId: CUSTOM_PACK_ID };
    const hero: Hero = {
      id: `hero-custom-${uid()}`,
      name,
      avatar: draft.avatar,
      price: clampPrice(draft.price),
      skillIds: [skill.id],
      defaultSkillId: skill.id,
      packId: CUSTOM_PACK_ID,
      active: true,
      createdAt: nowIso(),
    };
    await Promise.all([skillStore.put(skill), heroStore.put(hero), tx.done]);
    return hero;
  }

  const existing = (await heroStore.get(heroId)) as Hero | undefined;
  if (!existing || existing.packId !== CUSTOM_PACK_ID) return fail("只有自訂英雄可以修改造型和招式");
  const hero: Hero = { ...existing, name, avatar: draft.avatar, price: clampPrice(draft.price) };
  const oldSkill = (await skillStore.get(existing.defaultSkillId)) as Skill | undefined;
  const skill: Skill = oldSkill
    ? { ...oldSkill, ...effects }
    : { id: existing.defaultSkillId, ...effects, unlockCost: 0, packId: CUSTOM_PACK_ID };
  await Promise.all([skillStore.put(skill), heroStore.put(hero), tx.done]);
  return hero;
}

/** 刪除自訂英雄。已經有孩子買走的不能刪（改成下架就好），避免孩子的收藏突然不見。 */
export async function deleteCustomHero(heroId: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["heroes", "skills", "heroOwnership"], "readwrite");
  const fail = async (message: string): Promise<never> => {
    await tx.done;
    throw new Error(message);
  };
  const hero = (await tx.objectStore("heroes").get(heroId)) as Hero | undefined;
  if (!hero || hero.packId !== CUSTOM_PACK_ID) return fail("只有自訂英雄可以刪除");
  const owners = ((await tx.objectStore("heroOwnership").getAll()) as HeroOwnership[]).filter((o) => o.heroId === heroId);
  if (owners.length > 0) return fail("已經有孩子擁有這位英雄，不能刪除，可以改成下架");
  const skillStore = tx.objectStore("skills");
  const skills = ((await skillStore.getAll()) as Skill[]).filter(
    (s) => s.packId === CUSTOM_PACK_ID && hero.skillIds.includes(s.id),
  );
  await Promise.all([...skills.map((s) => skillStore.delete(s.id)), tx.objectStore("heroes").delete(heroId), tx.done]);
}

// ---------- Prizes ----------
export async function listPrizes(childId?: string): Promise<Prize[]> {
  const all = await getAll<Prize>("prizes");
  return childId ? all.filter((p) => p.childId === childId) : all;
}

export async function createPrize(data: Omit<Prize, "id">): Promise<Prize> {
  const prize: Prize = { ...data, id: uid() };
  await put("prizes", prize);
  return prize;
}

// ---------- Questions ----------
export async function listQuestions(): Promise<Question[]> {
  return getAll<Question>("questions");
}

// ---------- Reward coupons ----------
export async function listRewardCoupons(childId?: string): Promise<RewardCoupon[]> {
  const all = await getAll<RewardCoupon>("rewardCoupons");
  return childId ? all.filter((c) => c.childId === childId) : all;
}

export async function createRewardCoupon(data: Omit<RewardCoupon, "id" | "createdAt">): Promise<RewardCoupon> {
  const coupon: RewardCoupon = { ...data, id: uid(), createdAt: nowIso() };
  await put("rewardCoupons", coupon);
  return coupon;
}

/** 家長兌現獎勵券（說明書 3.3.1）。打怪獎勵券不受兌獎日限制。 */
export async function redeemCoupon(id: string): Promise<RewardCoupon> {
  const coupon = await getById<RewardCoupon>("rewardCoupons", id);
  if (!coupon) throw new Error("找不到這張獎勵券");
  if (coupon.redeemed) return coupon;
  const next: RewardCoupon = { ...coupon, redeemed: true, redeemedAt: nowIso() };
  await put("rewardCoupons", next);
  return next;
}

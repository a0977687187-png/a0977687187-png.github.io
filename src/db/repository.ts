import { getAll, getById, put, remove, transact, type Tx } from "./database";
import {
  CORE_HEROES,
  CORE_SKILLS,
  CUSTOM_HERO_NAME_MAX,
  CUSTOM_PACK_ID,
  CUSTOM_SKILL_DEFAULT_NAME,
  CUSTOM_SKILL_NAME_MAX,
  STARTER_HERO_ID,
} from "../content/heroesSeed";
import { dayKey, localDateKey } from "../utils/dates";
import { MAX_PENDING_WISHES, WISH_TEXT_MAX } from "../content/wishCards";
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
  MoodEntry,
  MoodKind,
  Prize,
  Wish,
  WishKind,
  Question,
  QuizAttempt,
  QuizSubject,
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
  const settings = await getById<Settings>("settings", "singleton");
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
  // 流水帳和孩子的點數快取一起寫，不會出現「紀錄有了、點數沒變」的半套狀態
  return transact(["children", "pointLedger"], async (tx) => {
    const child = await tx.get<Child>("children", childId);
    if (!child) throw new Error("找不到孩子的資料");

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
    const updatedChild = { ...child, pointsCache: nextPoints };
    tx.put("pointLedger", entry);
    tx.put("children", updatedChild);
    return { entry, child: updatedChild };
  });
}

export interface GivePointsResult {
  entry: PointLedgerEntry;
  child: Child;
  awarded: boolean;
  /** 今天這個任務已經達到「每日最多次數」，這次沒有給點 */
  limitReached?: boolean;
}

function isToday(iso: string): boolean {
  return dayKey(iso) === dayKey(nowIso());
}

export async function givePointsForTask(
  childId: string,
  task: Task,
  multiplier = 1,
  reasonOverride?: string
): Promise<GivePointsResult> {
  // 每日最多可得次數（說明書 3.2.1 dailyLimit）：數今天這個任務已經給過幾次點
  const dailyLimit = Number(task.dailyLimit);
  if (Number.isFinite(dailyLimit) && dailyLimit >= 1) {
    const todayCount = (await listLedger(childId)).filter(
      (e) => e.refType === "task" && e.refId === task.id && isToday(e.timestamp),
    ).length;
    if (todayCount >= dailyLimit) {
      return {
        child: (await getChild(childId))!,
        awarded: false,
        limitReached: true,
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

// ---------- 讀書時間計時（家裡版 2026-07 的功能） ----------
export const STUDY_DEFAULTS = { minutes: 15, points: 5, dailyLimit: 2 };

export interface StudyStatus {
  minutes: number;
  points: number;
  dailyLimit: number;
  completedToday: number;
  canStudy: boolean;
}

export async function getStudyStatus(childId: string): Promise<StudyStatus> {
  const [settings, ledger] = await Promise.all([getSettings(), listLedger(childId)]);
  const minutes = settings.studyMinutes ?? STUDY_DEFAULTS.minutes;
  const points = settings.studyPoints ?? STUDY_DEFAULTS.points;
  const dailyLimit = settings.studyDailyLimit ?? STUDY_DEFAULTS.dailyLimit;
  const completedToday = ledger.filter((e) => e.refType === "study" && isToday(e.timestamp)).length;
  return { minutes, points, dailyLimit, completedToday, canStudy: completedToday < dailyLimit };
}

export interface StudyCompleteResult {
  awarded: boolean;
  awardedPoints: number;
  child?: Child;
}

/** 讀書時間達成：入點前再確認一次今天的上限（計時開始後家長可能改過設定、或已經在別支手機讀完） */
export async function completeStudySession(childId: string, minutes: number): Promise<StudyCompleteResult> {
  const status = await getStudyStatus(childId);
  if (!status.canStudy) return { awarded: false, awardedPoints: 0 };
  const result = await applyLedgerEntry(childId, status.points, `完成讀書時間 ${minutes} 分鐘`, "study");
  return { awarded: true, awardedPoints: result.entry.delta, child: result.child };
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

/** 新怪獸的資料：場上沒有怪獸就直接上場，否則排到關卡最後面。mine＝這個孩子現有的怪獸。 */
function buildNewMonster(childId: string, mine: Monster[], draft: MonsterDraft): Monster {
  const hasActive = mine.some((m) => m.status === "挑戰中");
  const lastOrder = mine.filter((m) => m.status === "排隊中").reduce((max, m) => Math.max(max, m.queueOrder ?? 0), 0);
  const clean = cleanDraft(draft);
  return {
    ...clean,
    id: uid(),
    childId,
    currentHp: clean.maxHp,
    status: hasActive ? "排隊中" : "挑戰中",
    ...(hasActive ? { queueOrder: lastOrder + 1 } : {}),
    createdAt: nowIso(),
  };
}

/** 新增怪獸：場上沒有怪獸就直接上場，否則排到關卡最後面。 */
export async function addMonster(childId: string, draft: MonsterDraft): Promise<Monster> {
  return transact(["monsters"], async (tx) => {
    const mine = (await tx.getAll<Monster>("monsters")).filter((m) => m.childId === childId);
    const monster = buildNewMonster(childId, mine, draft);
    tx.put("monsters", monster);
    return monster;
  });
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
  return transact(["monsters"], async (tx) => {
    const mine = (await tx.getAll<Monster>("monsters")).filter((m) => m.childId === childId);
    const target = mine.find((m) => m.id === monsterId);
    if (!target) throw new Error("找不到這隻怪獸");
    if (target.status !== "排隊中") throw new Error("這隻怪獸不在關卡排隊中");

    const current = mine.find((m) => m.status === "挑戰中") ?? null;
    const rest = mine.filter((m) => m.status === "排隊中" && m.id !== target.id).sort(compareQueue);
    const queue = current ? [current, ...rest] : rest;
    const writes: Monster[] = queue.map((m) => ({ ...m, status: "排隊中" }));
    writes.forEach((m, i) => (m.queueOrder = i + 1));
    const started: Monster = { ...target, status: "挑戰中" };
    delete started.queueOrder;
    for (const m of [started, ...writes]) tx.put("monsters", m);
    return { started, benched: current ? writes[0] : null };
  });
}

/** 關卡排隊往前（-1）或往後（+1）移一格，順便把順序整理成 1、2、3… */
export async function moveQueuedMonster(childId: string, monsterId: string, direction: -1 | 1): Promise<void> {
  await transact(["monsters"], async (tx) => {
    const queue = (await tx.getAll<Monster>("monsters"))
      .filter((m) => m.childId === childId && m.status === "排隊中")
      .sort(compareQueue);
    const from = queue.findIndex((m) => m.id === monsterId);
    const to = from + direction;
    if (from >= 0 && to >= 0 && to < queue.length) {
      [queue[from], queue[to]] = [queue[to], queue[from]];
    }
    queue.forEach((m, i) => tx.put("monsters", { ...m, queueOrder: i + 1 }));
  });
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
  return transact(["children", "monsters", "pointLedger", "rewardCoupons"], async (tx) => {
  // 驗證失敗時直接丟錯誤，交易裡的東西都不會寫進去
  const child = await tx.get<Child>("children", childId);
  if (!child) throw new Error("找不到孩子的資料");
  const monster = await tx.get<Monster>("monsters", monsterId);
  if (!monster || monster.childId !== childId) throw new Error("找不到這隻怪獸");
  if (monster.status !== "挑戰中" || monster.currentHp <= 0) throw new Error("這隻怪獸已經被打倒了");
  if (child.pointsCache < monster.costPerAttack) throw new Error("點數不夠");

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
        ...(monster.wishId ? { wishId: monster.wishId } : {}),
      }
    : null;

  tx.put("children", updatedChild);
  tx.put("monsters", updatedMonster);
  tx.put("pointLedger", entry);
  if (coupon) tx.put("rewardCoupons", coupon);
  return { child: updatedChild, monster: updatedMonster, damage: monster.currentHp - nextHp, defeated, coupon };
  });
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
  const stores = ["children", "heroes", "skills", "heroOwnership", "skillUnlocks", "contentPacks"];
  const { child, heroes, skills, owned, allUnlocks, packs } = await transact(stores, async (tx) => {
    const child = await tx.get<Child>("children", childId);
    if (!child) throw new Error("找不到孩子的資料");
    const [heroes, skills, allOwned, allUnlocks, packs] = await Promise.all([
      tx.getAll<Hero>("heroes"),
      tx.getAll<Skill>("skills"),
      tx.getAll<HeroOwnership>("heroOwnership"),
      tx.getAll<SkillUnlock>("skillUnlocks"),
      tx.getAll<ContentPack>("contentPacks"),
    ]);
    const owned = allOwned.filter((o) => o.childId === childId);
    const starter = heroes.find((h) => h.id === STARTER_HERO_ID);
    if (starter && !owned.some((o) => o.heroId === starter.id)) {
      const record = starterOwnership(childId, starter, !owned.some((o) => o.isDeployed), child.createdAt);
      tx.put("heroOwnership", record);
      owned.push(record);
    }
    return { child, heroes, skills, owned, allUnlocks, packs };
  });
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
  return transact(["children", "heroes", "heroOwnership", "pointLedger", "contentPacks"], async (tx) => {
    const child = await tx.get<Child>("children", childId);
    if (!child) throw new Error("找不到孩子的資料");
    const hero = await tx.get<Hero>("heroes", heroId);
    if (!hero) throw new Error("找不到這位英雄");
    const owned = (await tx.getAll<HeroOwnership>("heroOwnership")).filter((o) => o.childId === childId);
    if (hero.id === STARTER_HERO_ID || owned.some((o) => o.heroId === hero.id)) throw new Error("已經有這位英雄了");
    const packs = await tx.getAll<ContentPack>("contentPacks");
    if (!isHeroOnSale(hero, packs)) throw new Error("這位英雄已經下架了");
    const price = Math.max(0, Math.round(hero.price));
    if (child.pointsCache < price) throw new Error("點數不夠");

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
    tx.put("heroOwnership", ownership);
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
      tx.put("children", updatedChild);
      tx.put("pointLedger", entry);
    }
    return { child: updatedChild, hero, ownership };
  });
}

/** 派英雄出戰（同一時間只有一位）。初始英雄就算還沒有擁有紀錄也能派。 */
export async function deployHero(childId: string, heroId: string): Promise<void> {
  await transact(["children", "heroes", "heroOwnership"], async (tx) => {
    const hero = await tx.get<Hero>("heroes", heroId);
    if (!hero) throw new Error("找不到這位英雄");
    const mine = (await tx.getAll<HeroOwnership>("heroOwnership")).filter((o) => o.childId === childId);
    const existing = mine.find((o) => o.heroId === heroId);
    if (!existing && heroId !== STARTER_HERO_ID) throw new Error("還沒有這位英雄");
    const child = existing ? undefined : await tx.get<Child>("children", childId);
    const target = existing ?? starterOwnership(childId, hero, true, child?.createdAt ?? nowIso());
    for (const o of mine) {
      if (o.isDeployed && o.id !== target.id) tx.put("heroOwnership", { ...o, isDeployed: false });
    }
    tx.put("heroOwnership", { ...target, isDeployed: true });
  });
}

export interface SkillUnlockResult {
  child: Child;
  hero: Hero;
  skill: Skill;
  unlock: SkillUnlock;
}

/** 用點數解鎖招式：扣點、寫流水帳（purchase）、寫入解鎖紀錄，同一個交易完成。 */
export async function unlockSkill(childId: string, heroId: string, skillId: string): Promise<SkillUnlockResult> {
  const stores = ["children", "heroes", "skills", "heroOwnership", "skillUnlocks", "pointLedger"];
  return transact(stores, async (tx) => {
    const child = await tx.get<Child>("children", childId);
    if (!child) throw new Error("找不到孩子的資料");
    const hero = await tx.get<Hero>("heroes", heroId);
    if (!hero) throw new Error("找不到這位英雄");
    const skill = await tx.get<Skill>("skills", skillId);
    if (!skill || !hero.skillIds.includes(skill.id)) throw new Error("這位英雄不會這招");
    const owned = (await tx.getAll<HeroOwnership>("heroOwnership")).some(
      (o) => o.childId === childId && o.heroId === hero.id,
    );
    if (!owned && hero.id !== STARTER_HERO_ID) throw new Error("還沒有這位英雄");
    const unlocks = (await tx.getAll<SkillUnlock>("skillUnlocks")).filter((u) => u.childId === childId);
    if (isSkillAvailable(hero, skill, new Set(unlocks.map((u) => u.skillId)))) throw new Error("已經學會這招了");
    const cost = Math.max(0, Math.round(skill.unlockCost));
    if (child.pointsCache < cost) throw new Error("點數不夠");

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
    tx.put("skillUnlocks", unlock);
    tx.put("children", updatedChild);
    tx.put("pointLedger", entry);
    return { child: updatedChild, hero, skill, unlock };
  });
}

/**
 * 換上出戰招式。隨英雄附贈的招式用過一次就記成「已學會」，
 * 之後家長就算調高解鎖點數，孩子學會的招式也不會被收回。
 */
export async function equipSkill(childId: string, heroId: string, skillId: string): Promise<void> {
  await transact(["children", "heroes", "skills", "heroOwnership", "skillUnlocks"], async (tx) => {
    const hero = await tx.get<Hero>("heroes", heroId);
    if (!hero) throw new Error("找不到這位英雄");
    const skill = await tx.get<Skill>("skills", skillId);
    if (!skill || !hero.skillIds.includes(skill.id)) throw new Error("這位英雄不會這招");
    const mine = (await tx.getAll<HeroOwnership>("heroOwnership")).filter((o) => o.childId === childId);
    const existing = mine.find((o) => o.heroId === hero.id);
    if (!existing && hero.id !== STARTER_HERO_ID) throw new Error("還沒有這位英雄");
    const unlocked = new Set(
      (await tx.getAll<SkillUnlock>("skillUnlocks")).filter((u) => u.childId === childId).map((u) => u.skillId),
    );
    if (!isSkillAvailable(hero, skill, unlocked)) throw new Error("還沒學會這招");

    const timestamp = nowIso();
    const child = existing ? undefined : await tx.get<Child>("children", childId);
    const ownership =
      existing ?? starterOwnership(childId, hero, !mine.some((o) => o.isDeployed), child?.createdAt ?? timestamp);
    tx.put("heroOwnership", { ...ownership, activeSkillId: skill.id });
    if (skill.id !== hero.defaultSkillId && !unlocked.has(skill.id)) {
      tx.put("skillUnlocks", { id: uid(), childId, skillId: skill.id, unlockedAt: timestamp } satisfies SkillUnlock);
    }
  });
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
  return transact(["heroes", "skills"], async (tx) => {
    const hero = await tx.get<Hero>("heroes", heroId);
    if (!hero) throw new Error("找不到這位英雄");
    const next: Hero = { ...hero, price: hero.id === STARTER_HERO_ID ? 0 : clampPrice(price) };
    tx.put("heroes", next);
    for (const skill of await tx.getAll<Skill>("skills")) {
      const cost = skillCosts[skill.id];
      if (cost === undefined || !hero.skillIds.includes(skill.id) || skill.id === hero.defaultSkillId) continue;
      tx.put("skills", { ...skill, unlockCost: clampPrice(cost) });
    }
    return next;
  });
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
  const skillName = draft.skillName.trim().slice(0, CUSTOM_SKILL_NAME_MAX) || CUSTOM_SKILL_DEFAULT_NAME;
  // 特效色會寫進戰鬥特效的 SVG，只接受 #rrggbb
  const effectColor = HEX_COLOR.test(draft.effectColor) ? draft.effectColor : "#f7c948";
  const effects = { name: skillName, effectColor, animationType: draft.animationType, particleShape: draft.particleShape };

  return transact(["heroes", "skills"], async (tx) => {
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
      tx.put("skills", skill);
      tx.put("heroes", hero);
      return hero;
    }

    const existing = await tx.get<Hero>("heroes", heroId);
    if (!existing || existing.packId !== CUSTOM_PACK_ID) throw new Error("只有自訂英雄可以修改造型和招式");
    const hero: Hero = { ...existing, name, avatar: draft.avatar, price: clampPrice(draft.price) };
    const oldSkill = await tx.get<Skill>("skills", existing.defaultSkillId);
    const skill: Skill = oldSkill
      ? { ...oldSkill, ...effects }
      : { id: existing.defaultSkillId, ...effects, unlockCost: 0, packId: CUSTOM_PACK_ID };
    tx.put("skills", skill);
    tx.put("heroes", hero);
    return hero;
  });
}

/** 刪除自訂英雄。已經有孩子買走的不能刪（改成下架就好），避免孩子的收藏突然不見。 */
export async function deleteCustomHero(heroId: string): Promise<void> {
  await transact(["heroes", "skills", "heroOwnership"], async (tx) => {
    const hero = await tx.get<Hero>("heroes", heroId);
    if (!hero || hero.packId !== CUSTOM_PACK_ID) throw new Error("只有自訂英雄可以刪除");
    const owners = (await tx.getAll<HeroOwnership>("heroOwnership")).filter((o) => o.heroId === heroId);
    if (owners.length > 0) throw new Error("已經有孩子擁有這位英雄，不能刪除，可以改成下架");
    const skills = (await tx.getAll<Skill>("skills")).filter(
      (s) => s.packId === CUSTOM_PACK_ID && hero.skillIds.includes(s.id),
    );
    for (const s of skills) tx.remove("skills", s.id);
    tx.remove("heroes", heroId);
  });
}

// ---------- Prizes（說明書 3.6 獎品兌換） ----------
export async function listPrizes(childId?: string): Promise<Prize[]> {
  const all = await getAll<Prize>("prizes");
  return childId ? all.filter((p) => p.childId === childId) : all;
}

export async function createPrize(data: Omit<Prize, "id">): Promise<Prize> {
  const prize: Prize = { ...data, id: uid() };
  await put("prizes", prize);
  return prize;
}

export async function updatePrize(id: string, patch: Partial<Prize>): Promise<Prize | undefined> {
  const existing = await getById<Prize>("prizes", id);
  if (!existing) return undefined;
  const next = { ...existing, ...patch };
  await put("prizes", next);
  return next;
}

export async function deletePrize(id: string): Promise<void> {
  await remove("prizes", id);
}

/**
 * 兌換獎品（家長輸入 PIN 確認後才呼叫）：扣點、寫流水帳、有庫存就減一，同一個交易完成。
 * 點數不夠、沒庫存、已下架時丟出錯誤，什麼都不會寫。
 */
export async function redeemPrize(childId: string, prizeId: string): Promise<{ child: Child; prize: Prize }> {
  return transact(["children", "prizes", "pointLedger"], async (tx) => {
    const child = await tx.get<Child>("children", childId);
    if (!child) throw new Error("找不到孩子的資料");
    const prize = await tx.get<Prize>("prizes", prizeId);
    if (!prize || prize.childId !== childId || !prize.active) throw new Error("這個獎品已經下架了");
    if (prize.stock !== undefined && prize.stock <= 0) throw new Error("這個獎品已經換完了");
    const cost = Math.max(0, Math.round(prize.cost));
    if (child.pointsCache < cost) throw new Error("點數不夠");

    const updatedChild: Child = { ...child, pointsCache: child.pointsCache - cost };
    const updatedPrize: Prize = prize.stock !== undefined ? { ...prize, stock: prize.stock - 1 } : prize;
    tx.put("children", updatedChild);
    tx.put("prizes", updatedPrize);
    tx.put("pointLedger", {
      id: uid(),
      childId,
      delta: -cost,
      reason: `兌換獎品【${prize.name}】`,
      refType: "redeem",
      refId: prize.id,
      timestamp: nowIso(),
    } satisfies PointLedgerEntry);
    return { child: updatedChild, prize: updatedPrize };
  });
}

// ---------- Questions（說明書 3.5 每日測驗） ----------
export async function listQuestions(): Promise<Question[]> {
  return getAll<Question>("questions");
}

export async function createQuestion(data: Omit<Question, "id">): Promise<Question> {
  const question: Question = { ...data, id: uid() };
  await put("questions", question);
  return question;
}

export async function updateQuestion(id: string, patch: Partial<Question>): Promise<Question | undefined> {
  const existing = await getById<Question>("questions", id);
  if (!existing) return undefined;
  const next = { ...existing, ...patch };
  await put("questions", next);
  return next;
}

export async function deleteQuestion(id: string): Promise<void> {
  await remove("questions", id);
}

// 測驗的「今天」沿用家裡版的格式（Date.toDateString），同步資料裡已經存了這種格式
function quizDayStr(): string {
  return new Date().toDateString();
}

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QUIZ_QUESTIONS_PER_ROUND = 5;

export interface QuizStatus {
  roundsUsedToday: number;
  roundsAllowed: number;
  canPlay: boolean;
}

export async function getQuizStatus(childId: string): Promise<QuizStatus> {
  const [child, settings] = await Promise.all([getChild(childId), getSettings()]);
  const roundsAllowed = settings.quizRoundsPerDay ?? 1;
  const roundsUsedToday = child?.quizDaily?.date === quizDayStr() ? child.quizDaily.rounds : 0;
  return { roundsUsedToday, roundsAllowed, canPlay: roundsUsedToday < roundsAllowed };
}

/** 抽一回合的題目：依孩子的年齡層與家長勾選的科目，當天出過的題目不重複。 */
export async function startQuizRound(childId: string): Promise<Question[]> {
  const child = await getChild(childId);
  if (!child) return [];
  const usedToday = child.quizDaily?.date === quizDayStr() ? child.quizDaily.usedQuestionIds : [];
  const pool = (await listQuestions()).filter(
    (q) =>
      q.active &&
      q.ageGroup === child.ageGroup &&
      (!child.quizSubjects || child.quizSubjects.length === 0 || child.quizSubjects.includes(q.subject)) &&
      !usedToday.includes(q.id),
  );
  return shuffle(pool).slice(0, QUIZ_QUESTIONS_PER_ROUND);
}

export interface QuizResult {
  child: Child;
  awardedPoints: number;
}

/** 這一回合答對幾題能拿幾點（規則由家長在題庫管理設定） */
export function quizReward(settings: Settings, correctCount: number): number {
  const fullScorePoints = settings.quizFullScorePoints ?? 5;
  const perCorrectPoints = settings.quizPerCorrectPoints ?? 1;
  const fullScoreOnly = settings.quizFullScoreOnly ?? false;
  if (correctCount >= QUIZ_QUESTIONS_PER_ROUND) return fullScorePoints;
  if (!fullScoreOnly && correctCount >= 3) return correctCount * perCorrectPoints;
  return 0;
}

/** 交卷：記下今天用過的題目與回合數，有拿到點就入帳，全部在同一個交易裡完成。 */
export async function submitQuizResult(childId: string, questionIds: string[], correctCount: number): Promise<QuizResult> {
  const settings = await getSettings();
  return transact(["children", "pointLedger"], async (tx) => {
    const child = await tx.get<Child>("children", childId);
    if (!child) throw new Error("找不到孩子的資料");
    const today = quizDayStr();
    const sameDay = child.quizDaily?.date === today;
    const awardedPoints = quizReward(settings, correctCount);
    const updatedChild: Child = {
      ...child,
      pointsCache: child.pointsCache + awardedPoints,
      quizDaily: {
        date: today,
        usedQuestionIds: [...(sameDay ? child.quizDaily!.usedQuestionIds : []), ...questionIds],
        rounds: (sameDay ? child.quizDaily!.rounds : 0) + 1,
      },
    };
    tx.put("children", updatedChild);
    if (awardedPoints > 0) {
      tx.put("pointLedger", {
        id: uid(),
        childId,
        delta: awardedPoints,
        reason: `每日測驗答對 ${correctCount} 題`,
        refType: "quiz",
        timestamp: nowIso(),
      } satisfies PointLedgerEntry);
    }
    return { child: updatedChild, awardedPoints };
  });
}

export async function setChildQuizSubjects(childId: string, subjects: QuizSubject[]): Promise<void> {
  await updateChild(childId, { quizSubjects: subjects });
}

// ---------- 測驗作答紀錄（統計報表：各科答對率） ----------
export async function logQuizAttempt(childId: string, subject: QuizSubject, correct: boolean): Promise<void> {
  const attempt: QuizAttempt = { id: uid(), childId, subject, correct, timestamp: nowIso() };
  await put("quizAttempts", attempt);
}

export async function listQuizAttempts(childId?: string): Promise<QuizAttempt[]> {
  const all = await getAll<QuizAttempt>("quizAttempts");
  return childId ? all.filter((a) => a.childId === childId) : all;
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

// ---------- 每日心情（規劃書：不給點、不扣點，只用來畫花園、週曆和提醒家長） ----------

/** 每日打卡一天一筆：同一天改心情就改這一筆 */
function moodCheckinId(childId: string, date: string): string {
  return `${childId}_${date}`;
}

export async function listMoodEntries(childId?: string): Promise<MoodEntry[]> {
  const all = await getAll<MoodEntry>("moodEntries");
  return childId ? all.filter((e) => e.childId === childId) : all;
}

/** 今天的打卡（還沒打卡就是 null）；首頁只讀這一筆，不用整個資料表 */
export async function getTodayMood(childId: string): Promise<MoodEntry | null> {
  return (await getById<MoodEntry>("moodEntries", moodCheckinId(childId, localDateKey()))) ?? null;
}

/** 種下（或換掉）今天的花。同一朵再點一次不會多記一筆「換過」。 */
export async function saveTodayMood(childId: string, mood: MoodKind): Promise<MoodEntry> {
  const date = localDateKey();
  const id = moodCheckinId(childId, date);
  return transact(["moodEntries"], async (tx) => {
    const existing = await tx.get<MoodEntry>("moodEntries", id);
    const at = nowIso();
    let next: MoodEntry;
    if (existing) {
      const changes = existing.changes ?? [];
      const last = changes[changes.length - 1];
      next = {
        ...existing,
        mood,
        updatedAt: at,
        changes: last?.mood === mood ? changes : [...changes, { mood, at }],
      };
    } else {
      next = { id, childId, date, mood, source: "checkin", changes: [{ mood, at }], createdAt: at, updatedAt: at };
    }
    tx.put("moodEntries", next);
    return next;
  });
}

// ---------- 許願池（規劃書＋2026-12-01 定案）：願望一律給爸媽看，回應後接上獎品、怪獸、約定卡 ----------

export async function listWishes(childId?: string): Promise<Wish[]> {
  const all = await getAll<Wish>("wishes");
  return childId ? all.filter((w) => w.childId === childId) : all;
}

export interface WishDraft {
  kind: WishKind;
  cardId?: string;
  text?: string;
  drawing?: string;
}

/** 許一個願：圖卡、畫畫、打字至少要有一樣；許願瓶最多裝 3 個等待中的願望。 */
export async function createWish(childId: string, draft: WishDraft): Promise<Wish> {
  const text = draft.text?.trim().slice(0, WISH_TEXT_MAX) || undefined;
  if (!draft.cardId && !text && !draft.drawing) throw new Error("先選一張圖卡、畫畫或打字，告訴爸爸媽媽你的願望");
  return transact(["wishes"], async (tx) => {
    const pending = (await tx.getAll<Wish>("wishes")).filter((w) => w.childId === childId && w.status === "等待中");
    if (pending.length >= MAX_PENDING_WISHES) throw new Error("許願瓶滿了，等爸爸媽媽回信，或先收回一個願望");
    const wish: Wish = {
      id: uid(),
      childId,
      kind: draft.kind,
      cardId: draft.cardId,
      text,
      drawing: draft.drawing,
      status: "等待中",
      createdAt: nowIso(),
    };
    tx.put("wishes", wish);
    return wish;
  });
}

/** 孩子收回還在等待中的願望；爸媽回應過的就不能收回了。收回的願望直接刪掉。 */
export async function withdrawWish(wishId: string): Promise<void> {
  await transact(["wishes"], async (tx) => {
    const wish = await tx.get<Wish>("wishes", wishId);
    if (!wish) return;
    if (wish.status !== "等待中") throw new Error("爸爸媽媽已經回信了，不能收回囉");
    tx.remove("wishes", wishId);
  });
}

/** 孩子拆開回信 */
export async function markWishSeen(wishId: string): Promise<Wish | undefined> {
  const wish = await getById<Wish>("wishes", wishId);
  if (!wish || wish.seenAt || wish.status === "等待中") return wish;
  const next: Wish = { ...wish, seenAt: nowIso() };
  await put("wishes", next);
  return next;
}

/** 夢想牆：孩子改變心意可以把夢想拿下來 */
export async function setDreamOnWall(wishId: string, onWall: boolean): Promise<void> {
  const wish = await getById<Wish>("wishes", wishId);
  if (!wish) return;
  await put("wishes", { ...wish, onWall });
}

/** 家長在回應前改願望種類（孩子選的種類，家長可以改） */
export async function changeWishKind(wishId: string, kind: WishKind): Promise<Wish> {
  return transact(["wishes"], async (tx) => {
    const wish = await pendingWish(tx, wishId);
    const next: Wish = { ...wish, kind };
    tx.put("wishes", next);
    return next;
  });
}

async function pendingWish(tx: Tx, wishId: string): Promise<Wish> {
  const wish = await tx.get<Wish>("wishes", wishId);
  if (!wish) throw new Error("找不到這個願望，可能已經被孩子收回了");
  if (wish.status !== "等待中") throw new Error("這個願望已經回應過了");
  return wish;
}

/** 變成獎品：只能換一次（庫存 1 個），照兌獎日換，獎品卡上標「我的願望」。 */
export async function respondWishPrize(wishId: string, name: string, cost: number): Promise<{ wish: Wish; prize: Prize }> {
  return transact(["wishes", "prizes"], async (tx) => {
    const wish = await pendingWish(tx, wishId);
    const prize: Prize = {
      id: uid(),
      childId: wish.childId,
      name: name.trim() || "我的願望",
      cost: Math.max(1, Math.round(cost) || 1),
      stock: 1,
      active: true,
      wishId,
    };
    const next: Wish = { ...wish, status: "獎品", prizeId: prize.id, respondedAt: nowIso() };
    tx.put("prizes", prize);
    tx.put("wishes", next);
    return { wish: next, prize };
  });
}

/** 變成排隊中那隻怪獸的獎勵（正在挑戰的那隻不能換，孩子已經在為牠的獎勵努力）。 */
export async function respondWishQueuedMonster(
  wishId: string,
  monsterId: string,
  reward: string
): Promise<{ wish: Wish; monster: Monster }> {
  return transact(["wishes", "monsters"], async (tx) => {
    const wish = await pendingWish(tx, wishId);
    const monster = await tx.get<Monster>("monsters", monsterId);
    if (!monster || monster.childId !== wish.childId) throw new Error("找不到這隻怪獸");
    if (monster.status !== "排隊中") throw new Error("只能放在排隊中的怪獸身上");
    const updated: Monster = { ...monster, reward: reward.trim() || monster.reward, wishId };
    const next: Wish = { ...wish, status: "怪獸獎勵", monsterId, respondedAt: nowIso() };
    tx.put("monsters", updated);
    tx.put("wishes", next);
    return { wish: next, monster: updated };
  });
}

/** 新增一隻怪獸帶著這個願望：場上沒有怪獸就直接上場，否則排到最後。 */
export async function respondWishNewMonster(wishId: string, draft: MonsterDraft): Promise<{ wish: Wish; monster: Monster }> {
  return transact(["wishes", "monsters"], async (tx) => {
    const wish = await pendingWish(tx, wishId);
    const mine = (await tx.getAll<Monster>("monsters")).filter((m) => m.childId === wish.childId);
    const monster: Monster = { ...buildNewMonster(wish.childId, mine, draft), wishId };
    const next: Wish = { ...wish, status: "怪獸獎勵", monsterId: monster.id, respondedAt: nowIso() };
    tx.put("monsters", monster);
    tx.put("wishes", next);
    return { wish: next, monster };
  });
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** 「想跟爸媽一起」：約好哪一天，孩子拿到一張約定卡（放在獎勵券匣）。 */
export async function respondWishPromise(
  wishId: string,
  activity: string,
  date: string
): Promise<{ wish: Wish; coupon: RewardCoupon }> {
  if (!DATE_KEY.test(date)) throw new Error("請選約好的日期");
  return transact(["wishes", "rewardCoupons"], async (tx) => {
    const wish = await pendingWish(tx, wishId);
    const coupon: RewardCoupon = {
      id: uid(),
      childId: wish.childId,
      monsterId: "",
      monsterName: "約定卡",
      reward: activity.trim() || "一起做一件事",
      redeemed: false,
      createdAt: nowIso(),
      kind: "promise",
      promiseDate: date,
      wishId,
    };
    const next: Wish = { ...wish, status: "約定", couponId: coupon.id, respondedAt: nowIso() };
    tx.put("rewardCoupons", coupon);
    tx.put("wishes", next);
    return { wish: next, coupon };
  });
}

/** 這次先不行：理由一定要寫，替代方案選填。 */
export async function respondWishDecline(wishId: string, reason: string, alternative?: string): Promise<Wish> {
  const why = reason.trim();
  if (!why) throw new Error("請寫一句理由，孩子才知道為什麼");
  return transact(["wishes"], async (tx) => {
    const wish = await pendingWish(tx, wishId);
    const next: Wish = {
      ...wish,
      status: "婉拒",
      reply: why,
      alternative: alternative?.trim() || undefined,
      respondedAt: nowIso(),
    };
    tx.put("wishes", next);
    return next;
  });
}

/** 長大的夢想：回一句鼓勵，貼到孩子的夢想牆上。 */
export async function respondWishDream(wishId: string, message: string): Promise<Wish> {
  const words = message.trim();
  if (!words) throw new Error("請寫一句鼓勵的話");
  return transact(["wishes"], async (tx) => {
    const wish = await pendingWish(tx, wishId);
    const next: Wish = { ...wish, status: "鼓勵", reply: words, onWall: true, respondedAt: nowIso() };
    tx.put("wishes", next);
    return next;
  });
}

/** 約定卡改日期（臨時不行時） */
export async function updatePromiseDate(couponId: string, date: string): Promise<RewardCoupon> {
  if (!DATE_KEY.test(date)) throw new Error("請選新的日期");
  const coupon = await getById<RewardCoupon>("rewardCoupons", couponId);
  if (!coupon || coupon.kind !== "promise") throw new Error("找不到這張約定卡");
  if (coupon.redeemed) throw new Error("這張約定卡已經做到了");
  const next: RewardCoupon = { ...coupon, promiseDate: date };
  await put("rewardCoupons", next);
  return next;
}

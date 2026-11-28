import { getAll, getById, put, putMany } from "../db/database";
import { CORE_HEROES, CORE_SKILLS } from "./heroesSeed";
import { CORE_QUESTIONS } from "./questionsSeed";
import type { ContentPack, Hero, Question, Skill } from "../types";

const CORE_PACK_ID = "core";
// 1.0.0：M1 初版（只有阿光）；1.1.0：公司版 M4 補齊 6 位英雄與 12 招；家裡版用到 1.6.0（題庫）。
// 2.0.0：合併版——11 位英雄、22 招、1500 題題庫。內建內容有改動就提高版本號。
//
// 版本號記在 contentVersion，不寫進舊的 version 欄位：家裡版的舊程式一打開，只要 version 不是
// 「1.6.0」，就會把它認得的舊英雄、舊招式補回資料庫。合併版上線後，每支手機第一次打開時跑的
// 還是快取裡的舊程式，version 維持原值，舊程式才不會把轉換好的資料弄亂。
const CORE_PACK_VERSION = "2.0.0";

/** 內建招式「長什麼樣子」的欄位：家長不能改，內容包升級時以內建為準 */
function sameSkillLook(a: Skill, b: Skill): boolean {
  return (
    a.name === b.name &&
    a.effectColor === b.effectColor &&
    a.animationType === b.animationType &&
    a.particleShape === b.particleShape
  );
}

/**
 * 灌入／升級內建 core 內容包，依說明書 8.2「以 packId＋version 增量合併」：
 * - 版本相同就什麼都不做（每次打開 App 只多讀一筆資料）。
 * - 缺少的英雄、招式、題目補上。
 * - 已經存在的保留家長的設定（英雄價格、上下架、招式解鎖點數、題目停用），
 *   只更新家長改不到的部分：英雄名字／造型／介紹、新加入的招式，以及招式的名稱與特效。
 * - 不碰玩家資料（擁有的英雄、解鎖的招式、點數）。
 * 先寫內容、最後才寫版本號，中途斷線的話下次打開會再補一次。
 */
export async function ensureCoreContentSeeded(): Promise<void> {
  const existingPack = await getById<ContentPack>("contentPacks", CORE_PACK_ID);
  if (existingPack?.contentVersion === CORE_PACK_VERSION) return;

  const [skills, heroes, questions] = await Promise.all([
    getAll<Skill>("skills"),
    getAll<Hero>("heroes"),
    getAll<Question>("questions"),
  ]);

  const skillById = new Map(skills.map((s) => [s.id, s]));
  const skillWrites: Skill[] = [];
  for (const core of CORE_SKILLS) {
    const existing = skillById.get(core.id);
    if (!existing) skillWrites.push(core);
    else if (!sameSkillLook(existing, core)) {
      // 保留解鎖點數（家長可調），其餘照內建；順便丟掉家裡版的 burstText 舊欄位
      const { burstText: _drop, ...rest } = existing as Skill & { burstText?: string };
      skillWrites.push({ ...rest, ...core, unlockCost: existing.unlockCost });
    }
  }
  await putMany("skills", skillWrites);

  const heroById = new Map(heroes.map((h) => [h.id, h]));
  const heroWrites: Hero[] = [];
  for (const core of CORE_HEROES) {
    const existing = heroById.get(core.id);
    if (!existing) {
      heroWrites.push(core);
      continue;
    }
    const missing = core.skillIds.filter((id) => !existing.skillIds.includes(id));
    const changed =
      missing.length > 0 ||
      existing.name !== core.name ||
      existing.avatar !== core.avatar ||
      existing.intro !== core.intro ||
      existing.defaultSkillId !== core.defaultSkillId;
    if (changed) {
      heroWrites.push({
        ...existing,
        name: core.name,
        avatar: core.avatar,
        intro: core.intro,
        defaultSkillId: core.defaultSkillId,
        skillIds: [...existing.skillIds, ...missing],
      });
    }
  }
  await putMany("heroes", heroWrites);

  const questionIds = new Set(questions.map((q) => q.id));
  await putMany(
    "questions",
    CORE_QUESTIONS.filter((q) => !questionIds.has(q.id)),
  );

  const pack: ContentPack = {
    packId: CORE_PACK_ID,
    name: "初版內建內容",
    version: existingPack?.version ?? CORE_PACK_VERSION,
    contentVersion: CORE_PACK_VERSION,
    installedAt: existingPack?.installedAt ?? new Date().toISOString(),
    active: existingPack?.active ?? true,
  };
  await put("contentPacks", pack);
}

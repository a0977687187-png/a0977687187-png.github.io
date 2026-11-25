import { getDb } from "../db/database";
import { CORE_HEROES, CORE_SKILLS } from "./heroesSeed";
import type { ContentPack, Hero, Skill } from "../types";

const CORE_PACK_ID = "core";
// 1.0.0：M1 初版（只有阿光）；1.1.0：M4 補齊 6 位英雄與 12 個招式
const CORE_PACK_VERSION = "1.1.0";

/**
 * 灌入／升級內建 core 內容包，依說明書 8.2「以 packId＋version 增量合併」：
 * - 版本相同就什麼都不做。
 * - 只新增缺少的英雄與招式；已經存在的資料保留家長的設定（價格、上下架、解鎖點數），
 *   唯一會補的是英雄新加入的招式 id。
 * - 不碰玩家資料（擁有的英雄、解鎖的招式、點數）。
 * 之後 M6 會擴充成通用的內容包匯入函式。
 */
export async function ensureCoreContentSeeded(): Promise<void> {
  const db = await getDb();
  const existingPack = (await db.get("contentPacks", CORE_PACK_ID)) as ContentPack | undefined;
  if (existingPack?.version === CORE_PACK_VERSION) return;

  const tx = db.transaction(["heroes", "skills", "contentPacks"], "readwrite");
  const heroStore = tx.objectStore("heroes");
  const skillStore = tx.objectStore("skills");

  for (const skill of CORE_SKILLS) {
    const existing = (await skillStore.get(skill.id)) as Skill | undefined;
    if (!existing) await skillStore.put(skill);
  }

  for (const hero of CORE_HEROES) {
    const existing = (await heroStore.get(hero.id)) as Hero | undefined;
    if (!existing) {
      await heroStore.put(hero);
      continue;
    }
    const missing = hero.skillIds.filter((id) => !existing.skillIds.includes(id));
    if (missing.length > 0 || existing.intro === undefined) {
      await heroStore.put({
        ...existing,
        skillIds: [...existing.skillIds, ...missing],
        intro: existing.intro ?? hero.intro,
      });
    }
  }

  const pack: ContentPack = {
    packId: CORE_PACK_ID,
    name: "初版內建內容",
    version: CORE_PACK_VERSION,
    installedAt: existingPack?.installedAt ?? new Date().toISOString(),
    active: existingPack?.active ?? true,
  };
  await tx.objectStore("contentPacks").put(pack);
  await tx.done;
}

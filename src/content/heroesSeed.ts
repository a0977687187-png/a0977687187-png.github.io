import type { Hero, Skill } from "../types";

// 初版內建（core 內容包）的英雄與招式，說明書第 5 節。
// 每位英雄有一招「招牌招式」隨英雄附贈（unlockCost 0），另外一招要用點數解鎖。
// 招式 = 動畫模板 × 特效色 × 粒子形狀：新增招式只要在這裡加一筆資料，不需要改戰鬥動畫程式（說明書 3.4、8.1）。
// 英雄插畫在 avatarRegistry 以 avatar id 註冊；價格與解鎖點數是預設值，家長可以在「英雄商店」分頁修改。

/** 每個孩子一開始就擁有的初始英雄（說明書 3.4） */
export const STARTER_HERO_ID = "hero-aguang";

/** 家長自訂英雄與招式的 packId */
export const CUSTOM_PACK_ID = "custom";

/** 自訂英雄名字的長度上限 */
export const CUSTOM_HERO_NAME_MAX = 10;
/** 自訂招式名的長度上限：戰鬥字卡是 27px 一行，8 個字在 320px 的手機上還放得下 */
export const CUSTOM_SKILL_NAME_MAX = 8;

export const CORE_SKILLS: Skill[] = [
  // 小勇者阿光
  { id: "skill-genki-slash", name: "元氣斬！", effectColor: "#f7c948", animationType: "slash", particleShape: "star", unlockCost: 0, packId: "core" },
  { id: "skill-pan-whirl", name: "平底鍋大迴旋！", effectColor: "#ff9f1c", animationType: "spin", particleShape: "star", unlockCost: 15, packId: "core" },
  // 布丁忍者
  { id: "skill-caramel-shuriken", name: "焦糖手裡劍！", effectColor: "#ff8a2a", animationType: "throw", particleShape: "star", unlockCost: 0, packId: "core" },
  { id: "skill-pudding-wobble", name: "搖搖布丁斬！", effectColor: "#ffc94a", animationType: "slash", particleShape: "bubble", unlockCost: 20, packId: "core" },
  // 星星魔法師
  { id: "skill-wish-meteor", name: "流星許願擊！", effectColor: "#8b6cf2", animationType: "magic", particleShape: "star", unlockCost: 0, packId: "core" },
  { id: "skill-rainbow-ray", name: "彩虹星光砲！", effectColor: "#ff6fb5", animationType: "beam", particleShape: "heart", unlockCost: 20, packId: "core" },
  // 機器狗汪答
  { id: "skill-rocket-fist", name: "火箭飛拳！", effectColor: "#4f9bf0", animationType: "punch", particleShape: "bolt", unlockCost: 0, packId: "core" },
  { id: "skill-bone-boomerang", name: "骨頭迴力鏢！", effectColor: "#2fc4e8", animationType: "throw", particleShape: "bolt", unlockCost: 25, packId: "core" },
  // 恐龍寶貝噴噴
  { id: "skill-bubble-breath", name: "泡泡龍息！", effectColor: "#33c08f", animationType: "beam", particleShape: "bubble", unlockCost: 0, packId: "core" },
  { id: "skill-tail-whirl", name: "恐龍尾巴甩！", effectColor: "#8ccf3c", animationType: "spin", particleShape: "flame", unlockCost: 25, packId: "core" },
  // 貓咪超人喵俠
  { id: "skill-paw-rush", name: "肉球連打！", effectColor: "#ef4a4f", animationType: "spin", particleShape: "heart", unlockCost: 0, packId: "core" },
  { id: "skill-meow-claw", name: "喵喵閃電爪！", effectColor: "#ff5d8f", animationType: "slash", particleShape: "bolt", unlockCost: 30, packId: "core" },
];

export const CORE_HEROES: Hero[] = [
  {
    id: STARTER_HERO_ID,
    name: "小勇者阿光",
    avatar: "hero-aguang",
    price: 0,
    skillIds: ["skill-genki-slash", "skill-pan-whirl"],
    defaultSkillId: "skill-genki-slash",
    packId: "core",
    active: true,
    intro: "戴著平底鍋頭盔、揮舞木劍的小勇者。",
  },
  {
    id: "hero-pudding-ninja",
    name: "布丁忍者",
    avatar: "hero-pudding-ninja",
    price: 30,
    skillIds: ["skill-caramel-shuriken", "skill-pudding-wobble"],
    defaultSkillId: "skill-caramel-shuriken",
    packId: "core",
    active: true,
    intro: "戴著布丁頭巾的忍者貓，身手Ｑ彈又敏捷。",
  },
  {
    id: "hero-star-mage",
    name: "星星魔法師",
    avatar: "hero-star-mage",
    price: 40,
    skillIds: ["skill-wish-meteor", "skill-rainbow-ray"],
    defaultSkillId: "skill-wish-meteor",
    packId: "core",
    active: true,
    intro: "揮一揮星星法杖，就能召喚許願流星。",
  },
  {
    id: "hero-robo-wanda",
    name: "機器狗汪答",
    avatar: "hero-robo-wanda",
    price: 50,
    skillIds: ["skill-rocket-fist", "skill-bone-boomerang"],
    defaultSkillId: "skill-rocket-fist",
    packId: "core",
    active: true,
    intro: "圓滾滾的藍色機器狗，鐵拳像火箭一樣快。",
  },
  {
    id: "hero-dino-penpen",
    name: "恐龍寶貝噴噴",
    avatar: "hero-dino-penpen",
    price: 60,
    skillIds: ["skill-bubble-breath", "skill-tail-whirl"],
    defaultSkillId: "skill-bubble-breath",
    packId: "core",
    active: true,
    intro: "背著書包上學的小暴龍，會噴出泡泡龍息。",
  },
  {
    id: "hero-cat-meowxia",
    name: "貓咪超人喵俠",
    avatar: "hero-cat-meowxia",
    price: 80,
    skillIds: ["skill-paw-rush", "skill-meow-claw"],
    defaultSkillId: "skill-paw-rush",
    packId: "core",
    active: true,
    intro: "披著紅色小披風的橘貓超人，正義的肉球出擊！",
  },
];

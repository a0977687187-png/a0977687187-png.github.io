import type { Skill } from "../types";

// 家長「招式預覽」用的示範招式：6 種動畫模板各一招，各自搭配不同的特效色與粒子。
// 只用來試播，不寫進資料庫；正式招式仍由內容包（heroesSeed / 之後的英雄包）提供。
export const PREVIEW_SKILLS: Skill[] = [
  { id: "preview-slash", name: "元氣斬！", effectColor: "#f7c948", animationType: "slash", particleShape: "star", unlockCost: 0, packId: "preview" },
  { id: "preview-punch", name: "火箭飛拳！", effectColor: "#4f9bf0", animationType: "punch", particleShape: "bolt", unlockCost: 0, packId: "preview" },
  { id: "preview-beam", name: "泡泡龍息！", effectColor: "#33c08f", animationType: "beam", particleShape: "bubble", unlockCost: 0, packId: "preview" },
  { id: "preview-spin", name: "肉球連打！", effectColor: "#ef4a4f", animationType: "spin", particleShape: "heart", unlockCost: 0, packId: "preview" },
  { id: "preview-magic", name: "流星許願擊！", effectColor: "#8b6cf2", animationType: "magic", particleShape: "flame", unlockCost: 0, packId: "preview" },
  { id: "preview-throw", name: "焦糖手裡劍！", effectColor: "#ff8a2a", animationType: "throw", particleShape: "star", unlockCost: 0, packId: "preview" },
];

export const ANIMATION_LABELS: Record<Skill["animationType"], string> = {
  slash: "斬擊",
  punch: "重拳",
  beam: "光束",
  spin: "旋風連打",
  magic: "魔法陣",
  throw: "投擲",
};

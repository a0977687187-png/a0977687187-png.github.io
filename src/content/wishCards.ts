// 許願池的內容（2026-12-01 跟家祥定案）：4 種願望、每種 6 張圖卡、家長回應的常用句。
// 圖卡的插圖在 src/features/wish/WishArt.tsx（原創 SVG，用 id 對應）。
import type { WishKind } from "../types";

export interface WishKindInfo {
  kind: WishKind;
  /** 孩子端第一步的說明 */
  hint: string;
  tone: string;
}

export const WISH_KINDS: readonly WishKindInfo[] = [
  { kind: "想要的東西", hint: "玩具、書、好吃的…", tone: "#ffb72b" },
  { kind: "想做的事", hint: "去公園、去動物園…", tone: "#33c08f" },
  { kind: "想跟爸媽一起", hint: "一起做點心、講故事…", tone: "#ff7a9c" },
  { kind: "長大的夢想", hint: "長大想當什麼？", tone: "#7c6cf2" },
];

export function wishKindInfo(kind: WishKind): WishKindInfo {
  return WISH_KINDS.find((k) => k.kind === kind) ?? WISH_KINDS[0];
}

export interface WishCard {
  id: string;
  kind: WishKind;
  label: string;
}

export const WISH_CARDS: readonly WishCard[] = [
  { id: "toy", kind: "想要的東西", label: "玩具" },
  { id: "book", kind: "想要的東西", label: "故事書" },
  { id: "stationery", kind: "想要的東西", label: "畫筆貼紙" },
  { id: "snack", kind: "想要的東西", label: "零食點心" },
  { id: "clothes", kind: "想要的東西", label: "新衣服鞋子" },
  { id: "ball", kind: "想要的東西", label: "球和運動用品" },
  { id: "park", kind: "想做的事", label: "去公園" },
  { id: "zoo", kind: "想做的事", label: "去動物園" },
  { id: "amusement", kind: "想做的事", label: "去遊樂園" },
  { id: "restaurant", kind: "想做的事", label: "去餐廳吃好吃的" },
  { id: "cinema", kind: "想做的事", label: "去電影院" },
  { id: "beach", kind: "想做的事", label: "去海邊玩水" },
  { id: "bake", kind: "想跟爸媽一起", label: "一起做點心" },
  { id: "boardgame", kind: "想跟爸媽一起", label: "一起玩桌遊" },
  { id: "bike", kind: "想跟爸媽一起", label: "一起騎腳踏車" },
  { id: "story", kind: "想跟爸媽一起", label: "睡前講故事" },
  { id: "drawing", kind: "想跟爸媽一起", label: "一起畫畫" },
  { id: "play", kind: "想跟爸媽一起", label: "陪我玩一下" },
  { id: "doctor", kind: "長大的夢想", label: "醫生" },
  { id: "teacher", kind: "長大的夢想", label: "老師" },
  { id: "firefighter", kind: "長大的夢想", label: "消防員" },
  { id: "astronaut", kind: "長大的夢想", label: "太空人" },
  { id: "athlete", kind: "長大的夢想", label: "運動員" },
  { id: "painter", kind: "長大的夢想", label: "畫家" },
];

export function wishCard(id: string | undefined): WishCard | undefined {
  return id ? WISH_CARDS.find((c) => c.id === id) : undefined;
}

/** 許願瓶最多裝幾個等待中的願望 */
export const MAX_PENDING_WISHES = 3;
/** 打字最多幾個字 */
export const WISH_TEXT_MAX = 40;

/** 婉拒的常用句（點了還可以改） */
export const DECLINE_PHRASES = ["這個太貴了", "現在年紀還太小", "對身體不好", "家裡已經有類似的了"];

/** 回夢想的常用句 */
export const DREAM_PHRASES = ["你一定可以的！", "爸爸媽媽會一直支持你", "好棒的夢想，我們一起找資料吧", "先從現在多練習開始吧"];

import type { BattleTheme } from "./battleThemes";

export interface MonsterDesign {
  designId: string;
  name: string;
  avatar: string; // avatarRegistry id
  symbolizes: string;
  packId: string;
  battleTheme: BattleTheme; // 戰鬥場景：草原／城市／火山
}

// 說明書第 5 節怪獸清單。目前僅「懶惰泥怪」有完整插畫，其餘先用共用佔位造型，
// 待 M3 補齊各自的 SVG 並在 avatarRegistry 註冊對應 id 即可，無需改動此清單以外的程式。
export const MONSTER_DESIGNS: MonsterDesign[] = [
  { designId: "mud-lazy", name: "懶惰泥怪", avatar: "monster-mud-lazy", symbolizes: "拖拖拉拉、賴床", packId: "core", battleTheme: "meadow" },
  { designId: "germ-trouble", name: "搗蛋菌菌怪", avatar: "monster-placeholder", symbolizes: "不洗手、不刷牙", packId: "core", battleTheme: "city" },
  { designId: "roar-rex", name: "大吼霸王龍", avatar: "monster-placeholder", symbolizes: "亂發脾氣、大吼大叫", packId: "core", battleTheme: "volcano" },
  { designId: "picky-fairy", name: "挑食妖精", avatar: "monster-placeholder", symbolizes: "挑食", packId: "core", battleTheme: "meadow" },
  { designId: "3c-octopus", name: "3C 章魚", avatar: "monster-placeholder", symbolizes: "3C 成癮", packId: "core", battleTheme: "city" },
  { designId: "messy-king", name: "亂丟大王", avatar: "monster-placeholder", symbolizes: "不收玩具、房間亂", packId: "core", battleTheme: "volcano" },
  { designId: "talkback-parrot", name: "頂嘴鸚鵡王", avatar: "monster-placeholder", symbolizes: "頂嘴、不禮貌", packId: "core", battleTheme: "meadow" },
  { designId: "night-bat", name: "夜貓蝙蝠", avatar: "monster-placeholder", symbolizes: "不肯睡覺", packId: "core", battleTheme: "city" },
];

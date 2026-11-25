import { AvatarIcon, avatarRegistry, type AvatarMood } from "../content/avatarRegistry";

/**
 * 怪獸圖像（首頁、戰鬥、圖鑑、券匣、家長怪獸管理共用）。
 * 內建插畫會依表情切換；家長上傳的照片（data URL）原樣顯示；不認得的 id 用共用佔位造型。
 */
export function MonsterArt({ avatar, mood = "idle" }: { avatar: string; mood?: AvatarMood }) {
  if (avatar.startsWith("data:image")) {
    return <img className="monster-photo" src={avatar} alt="" draggable={false} />;
  }
  return <AvatarIcon id={avatarRegistry[avatar] ? avatar : "monster-placeholder"} mood={mood} />;
}

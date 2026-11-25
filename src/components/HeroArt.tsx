import { AvatarIcon, avatarRegistry, type AvatarMood } from "../content/avatarRegistry";

/**
 * 英雄圖像（戰鬥、英雄商店、家長英雄管理共用）。
 * 內建插畫會依姿勢切換（待機／攻擊／勝利）；家長上傳的自訂英雄圖片（data URL）原樣顯示；
 * 不認得的 id 用共用佔位造型。
 */
export function HeroArt({ avatar, mood = "idle" }: { avatar: string; mood?: AvatarMood }) {
  if (avatar.startsWith("data:image")) {
    return <img className="hero-photo" src={avatar} alt="" draggable={false} />;
  }
  return <AvatarIcon id={avatarRegistry[avatar] ? avatar : "hero-placeholder"} mood={mood} />;
}

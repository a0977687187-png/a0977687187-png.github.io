import type { Skill } from "../types";
import { starPath } from "./GameIcons";
import { BOOM_PATH, LEAF_PATH } from "../features/battle/battleFx";

const INK = "#1b2d57";

/**
 * 招式的粒子形狀（star／heart／bubble／bolt／flame），用在「習得新招式！」與招式清單。
 * 形狀和戰鬥特效（battleFx）一致；這裡用 React 畫，顏色走屬性不拼字串。
 */
export function SkillParticle({ shape, color }: { shape: Skill["particleShape"]; color: string }) {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true" focusable="false">
      {shape === "star" && (
        <path d={starPath(12, 12.8, 11, 5)} fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      )}
      {shape === "heart" && (
        <path
          d="M12 21C5 16 2.5 12.2 2.5 8.6 2.5 5.6 4.9 3.3 7.8 3.3c1.8 0 3.3 1 4.2 2.5.9-1.5 2.4-2.5 4.2-2.5 2.9 0 5.3 2.3 5.3 5.3 0 3.6-2.5 7.4-9.5 12.4z"
          fill={color}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {shape === "bubble" && (
        <>
          <circle cx="12" cy="12" r="9.5" fill={color} fillOpacity=".8" stroke={INK} strokeWidth="2" />
          <circle cx="8.5" cy="8.5" r="2.6" fill="#fff" opacity=".9" />
        </>
      )}
      {shape === "bolt" && (
        <path d="M13.5 1.8 4.5 13.5h6l-1.8 8.7 9.3-12h-6.2z" fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      )}
      {shape === "flame" && (
        <>
          <path
            d="M12 2.2c1.2 4 6.8 6.3 6.8 12.1A6.8 6.8 0 0 1 5.2 14.3c0-3.3 2.2-4.8 2.9-7.6 1.4 1.3 1.9 2.8 1.9 4.2C11.8 9 13 6.2 12 2.2z"
            fill={color}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M12 13.5c1.4 1.4 2.6 2.4 2.6 4.2a2.6 2.6 0 0 1-5.2 0c0-1.5.9-2.4 2.6-4.2z" fill="#fff6c2" />
        </>
      )}
      {shape === "leaf" && (
        <>
          <path d={LEAF_PATH} fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M5.2 18.8 15.6 8.4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {shape === "note" && (
        <>
          <path d="M9.4 17.6V6.6l9.8-2.4v11.2" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.4 6.6l9.8-2.4v3.2l-9.8 2.4z" fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="6.6" cy="17.8" rx="3.3" ry="2.6" fill={color} stroke={INK} strokeWidth="2" />
          <ellipse cx="16.4" cy="15.4" rx="3.3" ry="2.6" fill={color} stroke={INK} strokeWidth="2" />
        </>
      )}
      {shape === "boom" && (
        <>
          <path d={BOOM_PATH} fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="4" fill="#fff6c2" />
        </>
      )}
    </svg>
  );
}

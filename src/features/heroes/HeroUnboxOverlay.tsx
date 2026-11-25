// 「新英雄登場！」開箱動畫（說明書 3.4）：禮物盒搖一搖 → 砰地打開 → 英雄從白色剪影變成彩色跳出來。
// 點一下可以直接跳到打開；系統設定「減少動態效果」時直接顯示結果。
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Hero, Skill } from "../../types";
import { HeroArt } from "../../components/HeroArt";
import { Confetti } from "../../components/Confetti";
import { SwordsIcon } from "../../components/GameIcons";
import { sfx, vibrate } from "../battle/sfx";
import { prefersReducedMotion } from "./motion";

type Phase = "box" | "reveal";

const SHAKE_MS = 1150;

function GiftBox() {
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="60" cy="112" rx="40" ry="6" fill="rgba(0,0,0,.25)" />
      {/* 盒身 */}
      <rect x="18" y="52" width="84" height="56" rx="8" fill="#7c6cf2" stroke="#1b2d57" strokeWidth="4" />
      <rect x="52" y="52" width="16" height="56" fill="#ffc93a" stroke="#1b2d57" strokeWidth="3.5" />
      <path d="M26 62v36" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".35" />
      <text x="85" y="92" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="26" fill="#fff" stroke="#1b2d57" strokeWidth="3" paintOrder="stroke">
        ?
      </text>
      {/* 盒蓋與蝴蝶結 */}
      <g className="gift-lid">
        <path d="M58 34c-10-16-28-16-28-4 0 8 14 8 28 4z" fill="#ffc93a" stroke="#1b2d57" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M62 34c10-16 28-16 28-4 0 8-14 8-28 4z" fill="#ffc93a" stroke="#1b2d57" strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="12" y="34" width="96" height="22" rx="7" fill="#9483f7" stroke="#1b2d57" strokeWidth="4" />
        <rect x="50" y="34" width="20" height="22" fill="#ffc93a" stroke="#1b2d57" strokeWidth="3.5" />
      </g>
    </svg>
  );
}

interface HeroUnboxOverlayProps {
  hero: Hero;
  skill: Skill | undefined; // 招牌招式
  busy: boolean;
  onDeploy: () => void;
  onClose: () => void;
}

export function HeroUnboxOverlay({ hero, skill, busy, onDeploy, onClose }: HeroUnboxOverlayProps) {
  const [phase, setPhase] = useState<Phase>(() => (prefersReducedMotion() ? "reveal" : "box"));
  const deployRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (phase !== "box") return;
    sfx.charge();
    const again = window.setTimeout(() => sfx.charge(), 480);
    const open = window.setTimeout(() => setPhase("reveal"), SHAKE_MS);
    return () => {
      window.clearTimeout(again);
      window.clearTimeout(open);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "reveal") return;
    sfx.hit(true);
    const fanfare = window.setTimeout(() => sfx.fanfare(), 200);
    vibrate([40, 30, 90]);
    deployRef.current?.focus();
    return () => window.clearTimeout(fanfare);
  }, [phase]);

  return (
    <div
      className={`unbox-overlay is-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label={`新英雄登場！${hero.name}`}
      onClick={phase === "box" ? () => setPhase("reveal") : undefined}
    >
      {phase === "reveal" && (
        <>
          <div className="celebration-rays" aria-hidden="true" />
          <Confetti />
        </>
      )}
      <div className="unbox-card">
        {phase === "reveal" ? (
          <div className="victory-ribbon unbox-ribbon">新英雄登場！</div>
        ) : (
          <p className="unbox-teaser">神秘英雄要登場了…</p>
        )}
        <div className="unbox-stage" aria-hidden="true">
          {phase === "box" ? (
            <div className="unbox-box">
              <GiftBox />
            </div>
          ) : (
            <>
              <div className="unbox-flash" />
              <div className="unbox-hero">
                <HeroArt avatar={hero.avatar} mood="win" />
              </div>
            </>
          )}
        </div>
        {phase === "box" ? (
          <p className="unbox-hint">點一下打開</p>
        ) : (
          <>
            <h2 className="game-title unbox-name">{hero.name}</h2>
            {skill && (
              <div className="unbox-skill" style={{ "--skill": skill.effectColor } as CSSProperties}>
                <span className="skill-swatch" aria-hidden="true" />
                招牌招式：{skill.name}
              </div>
            )}
            <button ref={deployRef} className="primary-btn unbox-btn" onClick={onDeploy} disabled={busy}>
              <SwordsIcon />
              {busy ? "準備中…" : "馬上出戰！"}
            </button>
            <button className="victory-link" onClick={onClose} disabled={busy}>
              先收藏起來
            </button>
          </>
        )}
      </div>
    </div>
  );
}

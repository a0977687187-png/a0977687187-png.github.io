// 戰鬥動畫引擎：用 Web Animations API 直接操作 DOM，避免 React 重繪造成卡頓（說明書 6.2：動畫用 transform/opacity）。
//
// 招式 = 動畫模板（animationType）× 特效色（effectColor）× 粒子形狀（particleShape）。
// 新增招式只要新增一筆 Skill 資料；新增模板才需要在 TEMPLATES 加一個函式（說明書 3.4、8.1）。
//
// 打擊感的來源（每一擊都會發生）：
//   預備動作 → 衝刺殘影與速度線 → 命中瞬間「頓幀」凍結 → 怪獸閃白 → 爆裂星芒＋衝擊環＋粒子＋火花
//   → 擬聲字與傷害數字 → 怪獸被擊退、壓扁回彈 → 畫面震動 → 血條先掉、殘影血條隨後追上。
import type { Skill } from "../../types";
import { starPath } from "../../components/GameIcons";
import { sfx, vibrate } from "./sfx";

export type ParticleShape = Skill["particleShape"];
export type AnimationType = Skill["animationType"];
export type HeroPose = "idle" | "attack" | "win";
export type MonsterOverride = "hurt" | "ko" | null;

export interface StageEls {
  camera: HTMLElement;
  fx: HTMLElement;
  flash: HTMLElement;
  skillCard: HTMLElement;
  hud: HTMLElement;
  heroWrap: HTMLElement;
  heroBody: HTMLElement;
  monsterWrap: HTMLElement;
  monsterBody: HTMLElement;
}

export interface AttackPlan {
  skill: Pick<Skill, "name" | "effectColor" | "animationType" | "particleShape">;
  damage: number;
  finalBlow: boolean;
  onImpact: () => void;
  setHeroPose: (pose: HeroPose) => void;
  setMonsterMood: (mood: MonsterOverride) => void;
}

interface Point {
  x: number;
  y: number;
}

interface Box extends Point {
  w: number;
  h: number;
  cx: number;
  cy: number;
}

interface FxEnv {
  layer: HTMLElement;
  camera: HTMLElement;
  flash: HTMLElement;
  reduced: boolean;
}

interface StrikeOptions {
  mini?: boolean;
  heavyKnock?: boolean;
}

interface Tpl {
  els: StageEls;
  fx: FxEnv;
  color: string;
  shape: ParticleShape;
  hero: Box;
  monster: Box;
  dashX: number;
  hit: Point;
  hand: Point;
  pose: (pose: HeroPose) => void;
  strike: (options?: StrikeOptions) => Promise<void>;
}

type Template = (t: Tpl) => Promise<void>;

const INK = "#1b2d57";

// 每種模板的擬聲字
const HIT_WORDS: Record<AnimationType, string> = {
  slash: "唰！",
  punch: "砰！",
  beam: "轟！",
  spin: "啪啪啪！",
  magic: "叮鈴！",
  throw: "咚！",
};

export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
const rand = (min: number, max: number): number => min + Math.random() * (max - min);
const ignore = (): void => undefined;
const done = (a: Animation): Promise<void> => a.finished.then(ignore, ignore);

function boxIn(container: HTMLElement, el: Element): Box {
  const c = container.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const x = r.left - c.left;
  const y = r.top - c.top;
  return { x, y, w: r.width, h: r.height, cx: x + r.width / 2, cy: y + r.height / 2 };
}

/** 動到目標影格並停住（省略起始影格＝從目前樣子接著動） */
function animTo(el: HTMLElement, frame: Keyframe, duration: number, easing = "ease-out"): Promise<void> {
  return done(el.animate([frame], { duration, easing, fill: "forwards" }));
}

function spawn(fx: FxEnv, className: string, p: Point, html?: string): HTMLDivElement {
  const el = document.createElement("div");
  el.className = className;
  el.style.left = `${p.x}px`;
  el.style.top = `${p.y}px`;
  if (html) el.innerHTML = html;
  fx.layer.appendChild(el);
  return el;
}

function playAndRemove(el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): void {
  const a = el.animate(frames, { fill: "both", ...options });
  a.finished.then(
    () => el.remove(),
    () => el.remove(),
  );
}

// ---------- 粒子形狀（24×24） ----------
function shapeMarkup(shape: ParticleShape, color: string): string {
  switch (shape) {
    case "star":
      return `<path d="${starPath(12, 12.8, 11, 5)}" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    case "heart":
      return `<path d="M12 21C5 16 2.5 12.2 2.5 8.6 2.5 5.6 4.9 3.3 7.8 3.3c1.8 0 3.3 1 4.2 2.5.9-1.5 2.4-2.5 4.2-2.5 2.9 0 5.3 2.3 5.3 5.3 0 3.6-2.5 7.4-9.5 12.4z" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    case "bubble":
      return `<circle cx="12" cy="12" r="9.5" fill="${color}" fill-opacity=".55" stroke="${INK}" stroke-width="2"/><circle cx="8.5" cy="8.5" r="2.6" fill="#fff" opacity=".9"/>`;
    case "bolt":
      return `<path d="M13.5 1.8 4.5 13.5h6l-1.8 8.7 9.3-12h-6.2z" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    case "flame":
      return `<path d="M12 2.2c1.2 4 6.8 6.3 6.8 12.1A6.8 6.8 0 0 1 5.2 14.3c0-3.3 2.2-4.8 2.9-7.6 1.4 1.3 1.9 2.8 1.9 4.2C11.8 9 13 6.2 12 2.2z" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M12 13.5c1.4 1.4 2.6 2.4 2.6 4.2a2.6 2.6 0 0 1-5.2 0c0-1.5.9-2.4 2.6-4.2z" fill="#fff6c2"/>`;
    // 以下三種是家裡版英雄（胖達、愛麗絲、阿秋）帶進來的，畫法和 SkillParticle.tsx 一致
    case "leaf":
      return `<path d="${LEAF_PATH}" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M5.2 18.8 15.6 8.4" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
    case "note":
      return `<path d="M9.4 17.6V6.6l9.8-2.4v11.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.4 6.6l9.8-2.4v3.2l-9.8 2.4z" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="6.6" cy="17.8" rx="3.3" ry="2.6" fill="${color}" stroke="${INK}" stroke-width="2"/><ellipse cx="16.4" cy="15.4" rx="3.3" ry="2.6" fill="${color}" stroke="${INK}" stroke-width="2"/>`;
    case "boom":
      return `<path d="${BOOM_PATH}" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="4" fill="#fff6c2"/>`;
  }
}

/** 葉子粒子的外形 */
export const LEAF_PATH = "M4.5 19.5C3.6 11.2 9.2 4.4 19.8 4.2c.4 10.4-6.2 16.2-15.3 15.3z";
/** 爆炸粒子：8 角鋸齒星芒 */
export const BOOM_PATH =
  "M12 1.8L13.99 7.2L19.21 4.79L16.8 10.01L22.2 12L16.8 13.99L19.21 19.21L13.99 16.8L12 22.2L10.01 16.8L4.79 19.21L7.2 13.99L1.8 12L7.2 10.01L4.79 4.79L10.01 7.2Z";

function particleSvg(shape: ParticleShape, color: string, size: number): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${shapeMarkup(shape, color)}</svg>`;
}

// 命中時的鋸齒爆裂星芒
const BURST_PATH = (() => {
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? (i % 4 === 0 ? 48 : 40) : 21;
    const a = (Math.PI / n) * i - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
})();

// ---------- 共用特效 ----------
function particleBurst(fx: FxEnv, p: Point, shape: ParticleShape, color: string, count: number, spread = 1): void {
  const n = fx.reduced ? Math.ceil(count / 2) : count;
  const offset = rand(0, Math.PI * 2);
  for (let i = 0; i < n; i++) {
    const size = Math.round(rand(14, 26) * (0.75 + spread * 0.25));
    const el = spawn(fx, "fx-particle", p, particleSvg(shape, color, size));
    const angle = offset + (i / n) * Math.PI * 2 + rand(-0.25, 0.25);
    const dist = rand(48, 108) * spread;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist * 0.85 - 18;
    const turn = rand(-320, 320);
    playAndRemove(
      el,
      [
        { transform: "translate(-50%, -50%) translate(0px, 0px) rotate(0deg) scale(0.3)", opacity: 1 },
        {
          transform: `translate(-50%, -50%) translate(${dx * 0.78}px, ${dy * 0.78}px) rotate(${turn * 0.6}deg) scale(1.1)`,
          opacity: 1,
          offset: 0.42,
        },
        { transform: `translate(-50%, -50%) translate(${dx}px, ${dy + 46}px) rotate(${turn}deg) scale(0.35)`, opacity: 0 },
      ],
      { duration: rand(560, 840), easing: "cubic-bezier(.12,.75,.35,1)" },
    );
  }
}

function sparks(fx: FxEnv, p: Point, count: number): void {
  for (let i = 0; i < count; i++) {
    const el = spawn(fx, "fx-spark", p);
    const angle = rand(0, 360);
    const dist = rand(44, 86);
    playAndRemove(
      el,
      [
        { transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(12px) scaleX(0.2)`, opacity: 1 },
        { transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(${dist}px) scaleX(1)`, opacity: 1, offset: 0.5 },
        { transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(${dist + 22}px) scaleX(0.1)`, opacity: 0 },
      ],
      { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
  }
}

function impactBurst(fx: FxEnv, p: Point, color: string, scale: number): void {
  const size = Math.round(118 * scale);
  const burst = spawn(
    fx,
    "fx-burst",
    p,
    `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><path d="${BURST_PATH}" fill="#fff" stroke="${color}" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="50" r="13" fill="${color}" opacity=".55"/></svg>`,
  );
  const rot = rand(0, 40);
  playAndRemove(
    burst,
    [
      { transform: `translate(-50%, -50%) rotate(${rot}deg) scale(0.2)`, opacity: 1 },
      { transform: `translate(-50%, -50%) rotate(${rot + 10}deg) scale(1.1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(-50%, -50%) rotate(${rot + 16}deg) scale(1.3)`, opacity: 0 },
    ],
    { duration: 240, easing: "ease-out" },
  );
  const ring = spawn(fx, "fx-ring", p);
  ring.style.borderColor = color;
  playAndRemove(
    ring,
    [
      { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0.95 },
      { transform: `translate(-50%, -50%) scale(${1.7 * scale})`, opacity: 0 },
    ],
    { duration: 380, easing: "cubic-bezier(.2,.8,.3,1)" },
  );
}

function shockwave(fx: FxEnv, p: Point, color: string): void {
  [0, 80].forEach((delay, i) => {
    const ring = spawn(fx, "fx-ring", p);
    ring.style.borderColor = i === 0 ? "#fff" : color;
    playAndRemove(
      ring,
      [
        { transform: "translate(-50%, -50%) scale(0.3)", opacity: 1 },
        { transform: "translate(-50%, -50%) scale(2.2)", opacity: 0 },
      ],
      { duration: 440, delay, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
  });
}

function converge(fx: FxEnv, p: Point, color: string, radius = 48): void {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rand(-0.2, 0.2);
    const dx = Math.cos(a) * radius;
    const dy = Math.sin(a) * radius;
    const dot = spawn(fx, "fx-dot", { x: p.x + dx, y: p.y + dy });
    dot.style.background = color;
    playAndRemove(
      dot,
      [
        { transform: "translate(-50%, -50%) translate(0px, 0px) scale(1.2)", opacity: 0 },
        { transform: "translate(-50%, -50%) translate(0px, 0px) scale(1.2)", opacity: 1, offset: 0.25 },
        { transform: `translate(-50%, -50%) translate(${-dx}px, ${-dy}px) scale(0.3)`, opacity: 0.2 },
      ],
      { duration: 300, delay: i * 12, easing: "ease-in" },
    );
  }
}

function chargeAura(fx: FxEnv, p: Point, color: string): void {
  const ring = spawn(fx, "fx-ring thin", p);
  ring.style.borderColor = color;
  playAndRemove(
    ring,
    [
      { transform: "translate(-50%, -50%) scale(1.7)", opacity: 0 },
      { transform: "translate(-50%, -50%) scale(1.05)", opacity: 0.9, offset: 0.6 },
      { transform: "translate(-50%, -50%) scale(0.55)", opacity: 0 },
    ],
    { duration: 280, easing: "ease-in" },
  );
  converge(fx, p, color, 56);
}

function speedLines(fx: FxEnv, top: number, bottom: number, x: number): void {
  if (fx.reduced) return;
  for (let i = 0; i < 7; i++) {
    const el = spawn(fx, "fx-speedline", { x: x + rand(-30, 30), y: rand(top, bottom) });
    el.style.width = `${Math.round(rand(40, 90))}px`;
    playAndRemove(
      el,
      [
        { transform: "translateX(0px) scaleX(1)", opacity: 0 },
        { transform: "translateX(-20px) scaleX(1)", opacity: 0.9, offset: 0.25 },
        { transform: "translateX(-110px) scaleX(0.3)", opacity: 0 },
      ],
      { duration: rand(200, 280), delay: rand(0, 60), easing: "ease-out" },
    );
  }
}

function afterimage(fx: FxEnv, source: HTMLElement): void {
  const b = boxIn(fx.layer, source);
  const ghost = spawn(fx, "fx-ghost", b);
  ghost.style.width = `${b.w}px`;
  ghost.style.height = `${b.h}px`;
  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute("style");
  ghost.appendChild(clone);
  playAndRemove(ghost, [{ opacity: 0.5 }, { opacity: 0 }], { duration: 230, easing: "ease-out" });
}

function damageNumber(fx: FxEnv, p: Point, text: string): void {
  const el = spawn(fx, "fx-damage", { x: p.x + rand(-10, 10), y: p.y });
  el.textContent = text;
  playAndRemove(
    el,
    [
      { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0 },
      { transform: "translate(-50%, -80%) scale(1.6)", opacity: 1, offset: 0.16 },
      { transform: "translate(-50%, -90%) scale(1)", opacity: 1, offset: 0.3 },
      { transform: "translate(-50%, -150%) scale(1)", opacity: 1, offset: 0.75 },
      { transform: "translate(-50%, -190%) scale(0.9)", opacity: 0 },
    ],
    { duration: 1050, easing: "ease-out" },
  );
}

function hitWord(fx: FxEnv, p: Point, text: string, color: string): void {
  const el = spawn(fx, "fx-word", p);
  el.textContent = text;
  el.style.color = color;
  const rot = rand(-14, -6);
  playAndRemove(
    el,
    [
      { transform: `translate(-50%, -50%) rotate(${rot}deg) scale(2.4)`, opacity: 0 },
      { transform: `translate(-50%, -50%) rotate(${rot}deg) scale(0.9)`, opacity: 1, offset: 0.14 },
      { transform: `translate(-50%, -50%) rotate(${rot}deg) scale(1.05)`, opacity: 1, offset: 0.22 },
      { transform: `translate(-50%, -60%) rotate(${rot}deg) scale(1)`, opacity: 1, offset: 0.7 },
      { transform: `translate(-50%, -75%) rotate(${rot}deg) scale(0.95)`, opacity: 0 },
    ],
    { duration: 780, easing: "ease-out" },
  );
}

function screenFlash(fx: FxEnv, strength: number, color = "#fff"): void {
  if (fx.reduced) return;
  fx.flash.style.background = color;
  fx.flash.animate([{ opacity: strength }, { opacity: 0 }], { duration: 150, easing: "ease-out" });
}

/** 怪獸整隻變成白色剪影再恢復：格鬥遊戲最典型的「被打中」訊號。
 *  全程維持純白、結束瞬間恢復，不做漸變（漸變會出現灰濛濛的過渡影格）。 */
function whiteFlash(el: HTMLElement, duration: number): void {
  el.animate([{ filter: "brightness(0) invert(1)" }, { filter: "brightness(0) invert(1)" }], { duration });
}

function shake(fx: FxEnv, amp: number, duration: number): void {
  if (fx.reduced) return;
  const frames: Keyframe[] = [];
  const steps = 9;
  for (let i = 0; i < steps; i++) {
    const k = 1 - i / steps;
    const dir = i % 2 === 0 ? 1 : -1;
    frames.push({
      transform: `translate(${(dir * amp * k * rand(0.7, 1)).toFixed(1)}px, ${(rand(-1, 1) * amp * k * 0.6).toFixed(1)}px)`,
    });
  }
  frames.push({ transform: "translate(0px, 0px)" });
  fx.camera.animate(frames, { duration, easing: "linear" });
}

function jolt(el: HTMLElement): void {
  el.animate(
    [
      { transform: "translateX(0px)" },
      { transform: "translateX(-6px)" },
      { transform: "translateX(5px)" },
      { transform: "translateX(-2px)" },
      { transform: "translateX(0px)" },
    ],
    { duration: 280, easing: "ease-out" },
  );
}

function slashArc(fx: FxEnv, p: Point, color: string): void {
  const el = spawn(
    fx,
    "fx-slash",
    p,
    `<svg viewBox="0 0 200 200" width="210" height="210" aria-hidden="true">
      <path d="M26 156Q66 44 180 30" fill="none" stroke="${color}" stroke-width="28" stroke-linecap="round"/>
      <path d="M30 152Q70 48 176 34" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
    </svg>`,
  );
  el.querySelectorAll("path").forEach((path) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len} ${len}`;
    path.animate([{ strokeDashoffset: `${len}px` }, { strokeDashoffset: "0px" }], {
      duration: 110,
      easing: "ease-out",
      fill: "forwards",
    });
  });
  playAndRemove(
    el,
    [
      { transform: "translate(-50%, -50%) rotate(10deg) scale(0.9)", opacity: 1 },
      { transform: "translate(-50%, -50%) rotate(0deg) scale(1)", opacity: 1, offset: 0.45 },
      { transform: "translate(-50%, -50%) rotate(-4deg) scale(1.08)", opacity: 0 },
    ],
    { duration: 360, easing: "ease-out" },
  );
}

function magicCircleMarkup(color: string): string {
  return `<svg viewBox="0 0 200 200" width="190" height="190" aria-hidden="true">
    <circle cx="100" cy="100" r="92" fill="none" stroke="${color}" stroke-width="7"/>
    <circle cx="100" cy="100" r="78" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/>
    <path d="${starPath(100, 103, 70, 28)}" fill="${color}" fill-opacity=".25" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="100" cy="100" r="22" fill="#fff" fill-opacity=".7"/>
  </svg>`;
}

function risingSparkles(fx: FxEnv, ground: Point, width: number, color: string, shape: ParticleShape): void {
  const n = fx.reduced ? 5 : 10;
  for (let i = 0; i < n; i++) {
    const el = spawn(
      fx,
      "fx-particle",
      { x: ground.x + rand(-width / 2, width / 2), y: ground.y },
      particleSvg(shape, color, Math.round(rand(12, 20))),
    );
    playAndRemove(
      el,
      [
        { transform: "translate(-50%, -50%) translateY(0px) scale(0.4)", opacity: 0 },
        { transform: "translate(-50%, -50%) translateY(-30px) scale(1)", opacity: 1, offset: 0.3 },
        { transform: `translate(-50%, -50%) translateY(${-rand(90, 140)}px) scale(0.5)`, opacity: 0 },
      ],
      { duration: rand(520, 760), delay: rand(0, 220), easing: "ease-out" },
    );
  }
}

function trailDot(fx: FxEnv, p: Point, color: string): void {
  const dot = spawn(fx, "fx-dot", p);
  dot.style.background = color;
  playAndRemove(
    dot,
    [
      { transform: "translate(-50%, -50%) scale(1)", opacity: 0.8 },
      { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0 },
    ],
    { duration: 260 },
  );
}

function dust(fx: FxEnv, p: Point): void {
  for (let i = 0; i < 8; i++) {
    const dir = i < 4 ? -1 : 1;
    const el = spawn(fx, "fx-dust", { x: p.x + dir * rand(10, 30), y: p.y - rand(0, 10) });
    const size = `${Math.round(rand(18, 34))}px`;
    el.style.width = size;
    el.style.height = size;
    playAndRemove(
      el,
      [
        { transform: "translate(-50%, -50%) translate(0px, 0px) scale(0.4)", opacity: 0.9 },
        { transform: `translate(-50%, -50%) translate(${dir * rand(40, 80)}px, ${-rand(10, 34)}px) scale(1.3)`, opacity: 0 },
      ],
      { duration: rand(500, 750), easing: "cubic-bezier(.2,.8,.3,1)" },
    );
  }
}

function koText(fx: FxEnv, p: Point): void {
  const el = spawn(fx, "fx-ko", p);
  el.textContent = "K.O.!";
  el.animate(
    [
      { transform: "translate(-50%, -50%) rotate(-8deg) scale(3)", opacity: 0 },
      { transform: "translate(-50%, -50%) rotate(-8deg) scale(0.9)", opacity: 1, offset: 0.55 },
      { transform: "translate(-50%, -50%) rotate(-8deg) scale(1)", opacity: 1 },
    ],
    { duration: 280, easing: "ease-out", fill: "forwards" },
  );
}

function dizzyStars(fx: FxEnv, p: Point): void {
  spawn(
    fx,
    "fx-dizzy",
    p,
    [0, 1, 2]
      .map((i) => `<span style="animation-delay:${(-i * 0.37).toFixed(2)}s">${particleSvg("star", "#ffd84a", 22)}</span>`)
      .join(""),
  );
}

// 招式字卡蓋在血條上滑進來，命中瞬間飛走：不擋住角色、擬聲字和投射物，血條扣血時也已經露出來
function showSkillCard(card: HTMLElement, name: string, color: string): void {
  card.getAnimations().forEach((a) => a.cancel());
  const label = card.querySelector<HTMLElement>("[data-skill-name]");
  if (label) label.textContent = name;
  card.style.setProperty("--skill", color);
  card.animate(
    [
      { transform: "translateX(-50%) translateX(-160%) skewX(-12deg) scale(1)", opacity: 0 },
      { transform: "translateX(-50%) translateX(8%) skewX(-12deg) scale(1.06)", opacity: 1, offset: 0.6 },
      { transform: "translateX(-50%) translateX(0%) skewX(-12deg) scale(1)", opacity: 1 },
    ],
    { duration: 240, easing: "ease-out", fill: "forwards" },
  );
}

function hideSkillCard(card: HTMLElement): void {
  const exit = card.animate(
    [{ transform: "translateX(-50%) translateX(70%) translateY(-8px) skewX(-12deg) scale(0.9)", opacity: 0 }],
    { duration: 150, easing: "ease-in", fill: "forwards" },
  );
  exit.finished.then(() => card.getAnimations().forEach((a) => a.cancel()), ignore);
}

// ---------- 英雄共用動作 ----------
function windup(t: Tpl, ms = 200): Promise<void> {
  return animTo(t.els.heroBody, { transform: "translate(-12px, 3px) rotate(-14deg) scale(1.07, 0.9)" }, ms, "cubic-bezier(.2,.8,.3,1)");
}

async function dash(t: Tpl, toX: number, ms = 170): Promise<void> {
  const { els, fx } = t;
  void animTo(els.heroBody, { transform: "translate(0px, 0px) rotate(9deg) scale(1.12, 0.92)" }, ms, "ease-out");
  const move = animTo(els.heroWrap, { transform: `translateX(${toX}px)` }, ms, "cubic-bezier(.6,0,.9,.45)");
  speedLines(fx, t.hero.y + t.hero.h * 0.2, t.hero.y + t.hero.h * 0.85, t.hero.cx);
  if (!fx.reduced) {
    for (let i = 1; i <= 3; i++) setTimeout(() => afterimage(fx, els.heroBody), (ms / 4) * i);
  }
  await move;
}

async function hopHome(t: Tpl, ms = 380): Promise<void> {
  const { els } = t;
  void animTo(els.heroWrap, { transform: "translateX(0px)" }, ms, "cubic-bezier(.3,.1,.3,1)");
  const body = els.heroBody.animate(
    [
      { transform: "translate(0px, -30px) rotate(-12deg) scale(1, 1)", offset: 0.45 },
      { transform: "translate(0px, 0px) rotate(0deg) scale(1.12, 0.88)", offset: 0.82 },
      { transform: "translate(0px, 0px) rotate(0deg) scale(1, 1)" },
    ],
    { duration: ms, easing: "ease-in-out", fill: "forwards" },
  );
  await sleep(ms * 0.8);
  t.pose("idle");
  await done(body);
}

function settleHero(t: Tpl, ms = 240): Promise<void> {
  return animTo(t.els.heroBody, { transform: "translate(0px, 0px) rotate(0deg) scale(1, 1)" }, ms);
}

// ---------- 6 種動畫模板 ----------
const slash: Template = async (t) => {
  sfx.charge();
  chargeAura(t.fx, { x: t.hero.cx, y: t.hero.cy }, t.color);
  await windup(t, 210);
  sfx.whoosh();
  await dash(t, t.dashX, 170);
  t.pose("attack");
  void animTo(t.els.heroBody, { transform: "translate(6px, 0px) rotate(24deg) scale(1.08, 0.94)" }, 120, "cubic-bezier(.3,0,.2,1)");
  sfx.slash();
  slashArc(t.fx, t.hit, t.color);
  await sleep(60);
  await t.strike();
  await sleep(90);
  await hopHome(t);
};

const punch: Template = async (t) => {
  sfx.charge();
  chargeAura(t.fx, { x: t.hero.cx, y: t.hero.cy }, t.color);
  await animTo(t.els.heroBody, { transform: "translate(-18px, 5px) rotate(-10deg) scale(1.1, 0.86)" }, 240, "cubic-bezier(.2,.8,.3,1)");
  sfx.whoosh();
  await dash(t, t.dashX - 12, 150);
  t.pose("attack");
  void animTo(t.els.heroBody, { transform: "translate(14px, 0px) rotate(6deg) scale(1.26, 0.84)" }, 70);
  sfx.punch();
  await sleep(45);
  shockwave(t.fx, t.hit, t.color);
  await t.strike({ heavyKnock: true });
  await sleep(80);
  await hopHome(t);
};

const beam: Template = async (t) => {
  const { fx, els } = t;
  t.pose("attack");
  sfx.charge();
  const orbAt = { x: t.hand.x + 14, y: t.hand.y - 4 };
  const orb = spawn(fx, "fx-orb", orbAt);
  orb.style.setProperty("--c", t.color);
  orb.animate([{ transform: "translate(-50%, -50%) scale(0)" }, { transform: "translate(-50%, -50%) scale(1)" }], {
    duration: 380,
    easing: "cubic-bezier(.3,1.4,.5,1)",
    fill: "forwards",
  });
  converge(fx, orbAt, t.color);
  await animTo(els.heroBody, { transform: "translate(-8px, 2px) rotate(-6deg) scale(1.04, 0.96)" }, 380);
  sfx.beam();
  const ray = spawn(fx, "fx-beam", orbAt);
  ray.style.width = `${Math.max(40, t.hit.x - orbAt.x + 30)}px`;
  ray.style.setProperty("--c", t.color);
  void animTo(els.heroBody, { transform: "translate(-16px, 0px) rotate(-3deg) scale(0.96, 1.04)" }, 90);
  await done(
    ray.animate([{ transform: "translateY(-50%) scale(0, 1)" }, { transform: "translateY(-50%) scale(1, 1)" }], {
      duration: 90,
      easing: "ease-out",
      fill: "forwards",
    }),
  );
  await t.strike();
  ray.animate(
    [
      { transform: "translateY(-50%) scale(1, 1)" },
      { transform: "translateY(-50%) scale(1, 0.7)" },
      { transform: "translateY(-50%) scale(1, 1.12)" },
      { transform: "translateY(-50%) scale(1, 1)" },
    ],
    { duration: 120, iterations: 2 },
  );
  for (let i = 0; i < 3; i++) setTimeout(() => particleBurst(fx, t.hit, t.shape, t.color, 4, 0.6), i * 90);
  await sleep(240);
  playAndRemove(ray, [{ transform: "translateY(-50%) scale(1, 0)", opacity: 0 }], { duration: 150 });
  playAndRemove(orb, [{ transform: "translate(-50%, -50%) scale(0)", opacity: 0 }], { duration: 170 });
  await settleHero(t, 220);
  t.pose("idle");
};

const spin: Template = async (t) => {
  const { fx, els } = t;
  sfx.charge();
  chargeAura(fx, { x: t.hero.cx, y: t.hero.cy }, t.color);
  await windup(t, 180);
  t.pose("attack");
  sfx.whoosh();
  sfx.whoosh(0.14);
  sfx.whoosh(0.28);
  // 平常以腳底為支點（蹲、跳、壓扁），旋轉時改成以身體中心為支點，才不會倒栽蔥轉到地底下
  els.heroBody.style.transformOrigin = "50% 56%";
  const turns = els.heroBody.animate(
    [
      { transform: "translate(0px, -6px) rotate(0deg) scale(1, 1)" },
      { transform: "translate(0px, -6px) rotate(1080deg) scale(1, 1)" },
    ],
    { duration: 640, easing: "cubic-bezier(.25,.1,.35,1)", fill: "forwards" },
  );
  const move = animTo(els.heroWrap, { transform: `translateX(${t.dashX - 8}px)` }, 210, "cubic-bezier(.6,0,.9,.45)");
  speedLines(fx, t.hero.y + t.hero.h * 0.2, t.hero.y + t.hero.h * 0.85, t.hero.cx);
  if (!fx.reduced) {
    for (let i = 1; i <= 4; i++) setTimeout(() => afterimage(fx, els.heroBody), 50 * i);
  }
  await move;
  for (let i = 0; i < 3; i++) {
    await t.strike({ mini: true });
    await sleep(55);
  }
  await t.strike();
  await done(turns);
  // 轉了整整三圈＝回到正面，直接清掉轉圈動畫不會跳動
  els.heroBody.getAnimations().forEach((a) => a.cancel());
  els.heroBody.style.transformOrigin = "";
  await hopHome(t);
};

const magic: Template = async (t) => {
  const { fx, els } = t;
  t.pose("attack");
  sfx.charge();
  void animTo(els.heroBody, { transform: "translate(0px, -8px) rotate(-6deg) scale(1.02, 1.04)" }, 260);
  const ground = { x: t.monster.cx, y: t.monster.y + t.monster.h * 0.94 };
  const circle = spawn(fx, "fx-magic", ground, magicCircleMarkup(t.color));
  circle.animate(
    [
      { transform: "translate(-50%, -50%) scale(1, 0.34) scale(0) rotate(0deg)", opacity: 0 },
      { transform: "translate(-50%, -50%) scale(1, 0.34) scale(1) rotate(140deg)", opacity: 1 },
    ],
    { duration: 340, easing: "cubic-bezier(.3,1.3,.5,1)", fill: "forwards" },
  );
  sfx.magic();
  risingSparkles(fx, ground, t.monster.w * 0.8, t.color, t.shape);
  await sleep(400);
  const pillar = spawn(fx, "fx-pillar", { x: t.hit.x, y: 0 });
  pillar.style.height = `${ground.y}px`;
  pillar.style.setProperty("--c", t.color);
  await done(
    pillar.animate([{ transform: "translateX(-50%) scale(1, 0)" }, { transform: "translateX(-50%) scale(1, 1)" }], {
      duration: 100,
      easing: "ease-in",
      fill: "forwards",
    }),
  );
  await t.strike();
  playAndRemove(pillar, [{ transform: "translateX(-50%) scale(0, 1)", opacity: 0 }], { duration: 280, easing: "ease-in" });
  playAndRemove(circle, [{ transform: "translate(-50%, -50%) scale(1, 0.34) scale(1.3) rotate(280deg)", opacity: 0 }], {
    duration: 440,
    easing: "ease-in",
  });
  await settleHero(t);
  t.pose("idle");
};

const throwShot: Template = async (t) => {
  const { fx, els } = t;
  sfx.charge();
  chargeAura(fx, { x: t.hero.cx, y: t.hero.cy }, t.color);
  await animTo(els.heroBody, { transform: "translate(-10px, 2px) rotate(-22deg) scale(1.04, 0.95)" }, 220, "cubic-bezier(.2,.8,.3,1)");
  t.pose("attack");
  void animTo(els.heroBody, { transform: "translate(8px, 0px) rotate(16deg) scale(1.06, 0.96)" }, 110);
  const from = { x: t.hand.x, y: t.hand.y - 12 };
  const shot = spawn(fx, "fx-projectile", from, particleSvg(t.shape, t.color, 48));
  const dx = t.hit.x - from.x;
  const dy = t.hit.y - from.y;
  const arc = 78;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= 10; i++) {
    const s = i / 10;
    frames.push({
      transform: `translate(-50%, -50%) translate(${dx * s}px, ${dy * s - 4 * arc * s * (1 - s)}px) rotate(${s * 900}deg) scale(${0.7 + 0.5 * s})`,
    });
  }
  sfx.throwWhistle(0.34);
  const flight = shot.animate(frames, { duration: 340, easing: "linear", fill: "forwards" });
  const trail = window.setInterval(() => {
    const b = boxIn(fx.layer, shot);
    trailDot(fx, { x: b.cx, y: b.cy }, t.color);
  }, 40);
  await done(flight);
  window.clearInterval(trail);
  shot.remove();
  await t.strike();
  await settleHero(t);
  t.pose("idle");
};

const TEMPLATES: Record<AnimationType, Template> = { slash, punch, beam, spin, magic, throw: throwShot };

// ---------- 擊倒演出 ----------
async function knockout(t: Tpl, plan: AttackPlan): Promise<void> {
  const { els, fx } = t;
  const tremble = els.monsterBody.animate(
    [
      { transform: "translate(-4px, 0px) rotate(-2deg) scale(1, 1)" },
      { transform: "translate(4px, 0px) rotate(2deg) scale(1, 1)" },
    ],
    { duration: 60, iterations: 7, direction: "alternate" },
  );
  for (let i = 0; i < 3; i++) {
    whiteFlash(els.monsterBody, 110);
    await sleep(140);
  }
  tremble.cancel();
  plan.setMonsterMood("ko");
  els.monsterBody.style.transformOrigin = "50% 60%";
  sfx.ko();
  void animTo(els.monsterWrap, { transform: "translateX(14px)" }, 760, "cubic-bezier(.3,.1,.4,1)");
  const fall = els.monsterBody.animate(
    [
      { transform: "translate(0px, 0px) rotate(0deg) scale(1, 1)" },
      { transform: "translate(0px, -78px) rotate(230deg) scale(0.95, 0.95)", offset: 0.45 },
      { transform: "translate(0px, -8px) rotate(450deg) scale(1.04, 0.92)", offset: 0.82 },
      { transform: "translate(0px, -20px) rotate(450deg) scale(1, 1)", offset: 0.91 },
      { transform: "translate(0px, -12px) rotate(450deg) scale(1, 1)" },
    ],
    { duration: 820, easing: "cubic-bezier(.33,0,.5,1)", fill: "forwards" },
  );
  await sleep(670);
  vibrate([90, 40, 140]);
  dust(fx, { x: t.monster.cx + 14, y: t.monster.y + t.monster.h * 0.92 });
  shake(fx, 14, 480);
  screenFlash(fx, 0.5, "#fff3c4");
  koText(fx, { x: fx.layer.clientWidth / 2, y: fx.layer.clientHeight * 0.44 });
  await done(fall);
  const after = boxIn(fx.layer, els.monsterBody);
  dizzyStars(fx, { x: after.cx, y: after.y + 6 });
  t.pose("win");
  await sleep(1000);
}

/** 播放一次攻擊。onImpact 會在命中瞬間呼叫，讓畫面同步扣血。 */
export async function runAttack(els: StageEls, plan: AttackPlan, reduced: boolean): Promise<void> {
  const fx: FxEnv = { layer: els.fx, camera: els.camera, flash: els.flash, reduced };
  const hero = boxIn(els.fx, els.heroBody);
  const monster = boxIn(els.fx, els.monsterBody);
  const dashX = Math.max(0, monster.x - (hero.x + hero.w) + monster.w * 0.25);
  const hit = { x: monster.cx - monster.w * 0.06, y: monster.cy - monster.h * 0.02 };
  const hand = { x: hero.x + hero.w * 0.84, y: hero.y + hero.h * 0.66 };
  const { skill } = plan;
  const color = skill.effectColor;
  const shape = skill.particleShape;
  let struck = false;
  let cardUp = true;
  const dropCard = (): void => {
    if (!cardUp) return;
    cardUp = false;
    hideSkillCard(els.skillCard);
  };

  const strike = async (options: StrikeOptions = {}): Promise<void> => {
    const mini = options.mini === true;
    const heavy = !mini && plan.finalBlow;
    const p = mini ? { x: hit.x + rand(-16, 16), y: hit.y + rand(-18, 10) } : hit;

    if (!mini) dropCard();
    if (mini) sfx.spinTick();
    else sfx.hit(heavy);
    vibrate(mini ? 10 : heavy ? [45, 30, 70] : 28);
    whiteFlash(els.monsterBody, mini ? 90 : heavy ? 260 : 170);
    if (!mini) screenFlash(fx, heavy ? 0.8 : 0.42);
    impactBurst(fx, p, color, mini ? 0.55 : heavy ? 1.5 : 1.05);
    sparks(fx, p, mini ? 3 : heavy ? 12 : 8);
    particleBurst(fx, p, shape, color, mini ? 3 : heavy ? 16 : 10, mini ? 0.6 : heavy ? 1.3 : 1);
    if (!mini) {
      struck = true;
      plan.setMonsterMood("hurt");
      plan.onImpact();
      hitWord(fx, { x: p.x - 58, y: p.y - 74 }, HIT_WORDS[skill.animationType] ?? "砰！", color);
      damageNumber(fx, { x: p.x + 24, y: monster.y + 12 }, `-${plan.damage}`);
      jolt(els.hud);
    }

    // 頓幀：命中瞬間把英雄凍住一下，力道才「打得進去」
    const frozen = [...els.heroWrap.getAnimations(), ...els.heroBody.getAnimations()].filter((a) => a.playState === "running");
    frozen.forEach((a) => a.pause());
    await sleep(mini ? 45 : heavy ? 240 : 105);
    frozen.forEach((a) => a.play());

    const kb = mini ? 7 : heavy ? 36 : options.heavyKnock ? 32 : 22;
    els.monsterWrap.animate(
      [{ transform: "translateX(0px)" }, { transform: `translateX(${kb}px)`, offset: 0.25 }, { transform: "translateX(0px)" }],
      { duration: mini ? 170 : 470, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
    els.monsterBody.animate(
      [
        { transform: "translate(0px, 0px) rotate(0deg) scale(1, 1)" },
        {
          transform: `translate(0px, -4px) rotate(${(kb / 3).toFixed(1)}deg) scale(${mini ? 1.05 : 1.2}, ${mini ? 0.95 : 0.8})`,
          offset: 0.2,
        },
        { transform: "translate(0px, 0px) rotate(-2deg) scale(0.9, 1.1)", offset: 0.45 },
        { transform: "translate(0px, 0px) rotate(0deg) scale(1.03, 0.97)", offset: 0.7 },
        { transform: "translate(0px, 0px) rotate(0deg) scale(1, 1)" },
      ],
      { duration: mini ? 200 : 480, easing: "ease-out" },
    );
    shake(fx, mini ? 3 : heavy ? 13 : 8, mini ? 110 : heavy ? 420 : 300);
    if (!mini && !plan.finalBlow) setTimeout(() => plan.setMonsterMood(null), 620);
  };

  const tpl: Tpl = { els, fx, color, shape, hero, monster, dashX, hit, hand, pose: plan.setHeroPose, strike };
  els.camera.classList.add("is-busy");
  showSkillCard(els.skillCard, skill.name, color);
  try {
    const template = TEMPLATES[skill.animationType] ?? slash;
    await template(tpl);
    if (!struck) await strike();
    if (plan.finalBlow) await knockout(tpl, plan);
  } finally {
    dropCard();
    els.camera.classList.remove("is-busy");
    [els.heroWrap, els.heroBody].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    els.heroBody.style.transformOrigin = "";
    if (!plan.finalBlow) plan.setHeroPose("idle");
  }
}

/** 清掉所有動畫與特效，回到初始畫面（家長預覽用） */
export function resetStage(els: StageEls): void {
  [els.heroWrap, els.heroBody, els.monsterWrap, els.monsterBody, els.camera, els.skillCard, els.flash, els.hud].forEach((el) =>
    el.getAnimations().forEach((a) => a.cancel()),
  );
  els.heroBody.style.transformOrigin = "";
  els.monsterBody.style.transformOrigin = "";
  els.fx.replaceChildren();
}

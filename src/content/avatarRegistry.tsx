// 原創 SVG 角色元件註冊表。新增角色只需新增一個元件並在 avatarRegistry 註冊 id，
// 不需要修改任何呈現角色的畫面邏輯（見開發說明書 8.1）。
// 每個角色依 mood 切換狀態（說明書第 5 節：待機、攻擊／受擊表情）：
//   英雄：idle 待機、attack 攻擊、win 勝利
//   怪獸：idle 待機、hurt 受擊、sad 血量低於 30% 的快哭表情、ko 倒地
// 英雄插畫統一用 viewBox 0 0 140 150、面向右邊（戰鬥時怪獸在右邊），每位英雄一個檔案放在 heroes/。
import type { JSX } from "react";
import { INK, SVG_SIZE, useSvgId, type AvatarMood, type AvatarProps } from "./avatarKit";
import { HeroPuddingNinja } from "./heroes/HeroPuddingNinja";
import { HeroStarMage } from "./heroes/HeroStarMage";
import { HeroRoboWanda } from "./heroes/HeroRoboWanda";
import { HeroDinoPenpen } from "./heroes/HeroDinoPenpen";
import { HeroCatMeowxia } from "./heroes/HeroCatMeowxia";
import { HeroYoru } from "./heroes/HeroYoru";
import { HeroPanda } from "./heroes/HeroPanda";
import { HeroAlice } from "./heroes/HeroAlice";
import { HeroChiu } from "./heroes/HeroChiu";
import { HeroKyle } from "./heroes/HeroKyle";
import { MonsterGermTrouble } from "./monsters/MonsterGermTrouble";
import { MonsterRoarRex } from "./monsters/MonsterRoarRex";
import { MonsterPickyFairy } from "./monsters/MonsterPickyFairy";
import { Monster3cOctopus } from "./monsters/Monster3cOctopus";
import { MonsterMessyKing } from "./monsters/MonsterMessyKing";
import { MonsterTalkbackParrot } from "./monsters/MonsterTalkbackParrot";
import { MonsterNightBat } from "./monsters/MonsterNightBat";

export type { AvatarMood } from "./avatarKit";

// ---------- 小勇者阿光：戴平底鍋頭盔、拿木劍的小男孩（面向右邊） ----------
const AGUANG_POSE = {
  idle: { sword: "translate(100 110) rotate(30)", arm: "M86 102Q94 110 100 110" },
  attack: { sword: "translate(112 98) rotate(96)", arm: "M86 102Q100 100 112 98" },
  win: { sword: "translate(101 68) rotate(10)", arm: "M86 100Q100 90 101 68" },
} as const;

function HeroAguang({ mood }: AvatarProps): JSX.Element {
  const skin = useSvgId("ag-skin");
  const pan = useSvgId("ag-pan");
  const pose = mood === "attack" ? "attack" : mood === "win" ? "win" : "idle";
  const { sword, arm } = AGUANG_POSE[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="小勇者阿光" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={skin} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#ffe8cc" />
          <stop offset="1" stopColor="#ffc996" />
        </radialGradient>
        <linearGradient id={pan} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b3bec7" />
          <stop offset="1" stopColor="#6c7883" />
        </linearGradient>
      </defs>
      {/* 圍巾尾巴（在身體後面） */}
      <path d="M52 99c-11 3-19 11-22 21 8-1 15-6 21-13" fill="#ef4a4f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* 後面的手 */}
      <path d="M52 104q-12 8-13 19" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M52 104q-12 8-13 19" stroke="#3d8be0" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="39" cy="124" r="5.5" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      {/* 腿與靴子 */}
      <rect x="55" y="120" width="12" height="16" rx="5" fill="#2c4a86" stroke={INK} strokeWidth="3" />
      <rect x="73" y="120" width="12" height="16" rx="5" fill="#2c4a86" stroke={INK} strokeWidth="3" />
      <ellipse cx="61" cy="139" rx="10.5" ry="6" fill="#8a4b2a" stroke={INK} strokeWidth="3" />
      <ellipse cx="81" cy="139" rx="10.5" ry="6" fill="#8a4b2a" stroke={INK} strokeWidth="3" />
      {/* 上衣與腰帶 */}
      <path d="M48 99q22-8 44 0l4 25q-26 7-52 0z" fill="#3d8be0" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M47 115q23 6 46 0" stroke="#8a4b2a" strokeWidth="5" fill="none" />
      <rect x="64" y="112.5" width="12" height="9" rx="2" fill="#ffc93a" stroke={INK} strokeWidth="2.5" />
      {/* 圍巾 */}
      <path d="M51 98q19 9 38 0" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M51 98q19 9 38 0" stroke="#ef4a4f" strokeWidth="6.5" strokeLinecap="round" fill="none" />
      {/* 耳朵與頭 */}
      <ellipse cx="36" cy="68" rx="6" ry="8" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      <circle cx="68" cy="61" r="33" fill={`url(#${skin})`} stroke={INK} strokeWidth="3.5" />
      {/* 平底鍋頭盔：把手、鍋身、鍋緣、反光 */}
      <path d="M40 44 15 30" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <path d="M40 44 15 30" stroke="#9b6a3c" strokeWidth="6" strokeLinecap="round" />
      <circle cx="20" cy="32.8" r="2" fill={INK} />
      <path d="M32 54C32 32 48 22 68 22s36 10 36 32z" fill={`url(#${pan})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="28" y="50" width="80" height="9" rx="4.5" fill="#56616b" stroke={INK} strokeWidth="3" />
      <path d="M46 34q10-7 24-7" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".7" />
      {/* 臉 */}
      <ellipse cx="54" cy="81" rx="6" ry="3.8" fill="#ff8a6a" opacity=".55" />
      <ellipse cx="94" cy="81" rx="6" ry="3.8" fill="#ff8a6a" opacity=".55" />
      {pose === "win" ? (
        <>
          <path d="M56 71q6-8 12 0M79 71q6-8 12 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M63 79q11 14 22 0z" fill="#c9333b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <ellipse cx="62" cy="70" rx="5.5" ry={pose === "attack" ? 6 : 7} fill={INK} />
          <ellipse cx="85" cy="70" rx="5.5" ry={pose === "attack" ? 6 : 7} fill={INK} />
          <circle cx="60.3" cy="67.5" r="2" fill="#fff" />
          <circle cx="83.3" cy="67.5" r="2" fill="#fff" />
          {pose === "attack" ? (
            <>
              <path d="M55 59l12 4M92 59l-12 4" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M65 79q8 11 16 0z" fill="#c9333b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            </>
          ) : (
            <path d="M67 81q6 5.5 12 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          )}
        </>
      )}
      {/* 前面的手與木劍 */}
      <path d={arm} stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={arm} stroke="#3d8be0" strokeWidth="6" strokeLinecap="round" fill="none" />
      <g transform={sword}>
        <path d="M-5.5 -10V-46L0 -54 5.5 -46V-10z" fill="#f2c27a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M0 -14V-45" stroke="#d29550" strokeWidth="2" strokeLinecap="round" />
        <rect x="-13" y="-11" width="26" height="6.5" rx="3.2" fill="#9b6a3c" stroke={INK} strokeWidth="3" />
        <rect x="-3.5" y="-5" width="7" height="13" rx="2" fill="#6b4220" stroke={INK} strokeWidth="2.5" />
        <circle cx="0" cy="0" r="7" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      </g>
    </svg>
  );
}

// ---------- 懶惰泥怪：一坨愛睡覺的泥巴 ----------
function MudFace({ mood }: AvatarProps): JSX.Element {
  const line = "#3a2212";
  if (mood === "hurt") {
    return (
      <>
        <path d="M52 71l15 8-15 8M108 71l-15 8 15 8" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="80" cy="105" rx="11" ry="10" fill="#4a1f10" stroke={line} strokeWidth="3" />
        <path d="M73.5 109q6.5-5 13 0-2 5-6.5 5t-6.5-5z" fill="#ff8d8d" />
        <path d="M126 52c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z" fill="#8fd3ff" stroke={line} strokeWidth="2.5" />
        <path d="M38 62l-9-6M43 55l-5-9" stroke={line} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }
  if (mood === "sad") {
    return (
      <>
        <path d="M47 63l15-6M113 63l-15-6" stroke={line} strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="62" cy="80" rx="13.5" ry="14" fill="#fff" stroke={line} strokeWidth="3.5" />
        <ellipse cx="98" cy="80" rx="13.5" ry="14" fill="#fff" stroke={line} strokeWidth="3.5" />
        <circle cx="63" cy="78" r="8" fill="#2a170b" />
        <circle cx="97" cy="78" r="8" fill="#2a170b" />
        <circle cx="60" cy="75" r="3" fill="#fff" />
        <circle cx="94" cy="75" r="3" fill="#fff" />
        <circle cx="66" cy="81" r="1.6" fill="#fff" />
        <circle cx="100" cy="81" r="1.6" fill="#fff" />
        <path d="M50 88q12 7 24 0M86 88q12 7 24 0" stroke="#7cc8f5" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M52 92q-3 10 1 19M108 92q3 10-1 19" stroke="#7cc8f5" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9" />
        <path d="M66 108q3.5-5 7 0t7 0 7 0 7 0" fill="none" stroke={line} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }
  if (mood === "ko") {
    return (
      <>
        <path d="M55 72l15 15M70 72 55 87M90 72l15 15M105 72 90 87" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M68 103q12 7 24 0" fill="none" stroke={line} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M80 106q0 10 6.5 10t5-9" fill="#ff8d8d" stroke={line} strokeWidth="2.5" strokeLinejoin="round" />
      </>
    );
  }
  // 待機：半閉的眼皮、打哈欠、頭上冒 Zzz
  return (
    <>
      <ellipse cx="62" cy="79" rx="13" ry="12.5" fill="#fff" stroke={line} strokeWidth="3.5" />
      <ellipse cx="98" cy="79" rx="13" ry="12.5" fill="#fff" stroke={line} strokeWidth="3.5" />
      <circle cx="63" cy="84" r="6.5" fill="#2a170b" />
      <circle cx="97" cy="84" r="6.5" fill="#2a170b" />
      <circle cx="60.5" cy="85" r="2" fill="#fff" />
      <circle cx="94.5" cy="85" r="2" fill="#fff" />
      <path d="M49 79a13 12.5 0 0 1 26 0q-13 5-26 0z" fill="#b57e4f" stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M85 79a13 12.5 0 0 1 26 0q-13 5-26 0z" fill="#b57e4f" stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="80" cy="103" rx="8.5" ry="7.5" fill="#4a1f10" stroke={line} strokeWidth="3" />
      <path d="M74.5 106.5q5.5-4.5 11 0-1.6 4-5.5 4t-5.5-4z" fill="#ff8d8d" />
      <g className="zzz" fill="#fff" stroke={INK} strokeWidth="3" paintOrder="stroke" fontFamily="Fredoka, sans-serif" fontWeight="700">
        <text x="122" y="44" fontSize="18">Z</text>
        <text x="136" y="29" fontSize="14">z</text>
        <text x="146" y="17" fontSize="10">z</text>
      </g>
    </>
  );
}

function MonsterMudLazy({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("mud-body");
  const line = "#3a2212";
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="懶惰泥怪" overflow="visible" {...SVG_SIZE}>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99464" />
          <stop offset="1" stopColor="#8f5b35" />
        </linearGradient>
      </defs>
      {/* 泥巴水窪 */}
      <ellipse cx="80" cy="125" rx="62" ry="9" fill="#8f5b35" opacity=".55" />
      {/* 手 */}
      <path d="M28 96c-10-2-14 7-8 12 4 3 10-1 12-5" fill={`url(#${body})`} stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M132 96c10-2 14 7 8 12-4 3-10-1-12-5" fill={`url(#${body})`} stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      {/* 頭頂的泥巴捲 */}
      <path d="M66 46c-2-12 8-20 18-18 9 2 11 12 4 16z" fill="#c99464" stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M77 35c2-3 7-2 7 2" stroke={line} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* 身體（底部是往下滴的泥巴） */}
      <path
        d="M24 118c-8-22 0-56 28-72 14-8 42-8 56 0 28 16 36 50 28 72-2 9-12 11-18 5-4 9-16 10-20 2-6 8-28 9-34 0-6 7-18 6-22-2-8 5-16 3-18-5z"
        fill={`url(#${body})`}
        stroke={line}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* 亮面與泥點 */}
      <path d="M40 74c4-14 16-23 28-26" stroke="#e8c193" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".75" />
      <circle cx="37" cy="86" r="3" fill="#e8c193" opacity=".7" />
      <g fill="#7d4d2a" opacity=".45">
        <circle cx="118" cy="70" r="5" />
        <circle cx="125" cy="83" r="3" />
        <circle cx="40" cy="106" r="4" />
        <circle cx="110" cy="112" r="3.5" />
      </g>
      {/* 腮紅 */}
      <ellipse cx="45" cy="97" rx="7" ry="4.5" fill="#ff9d86" opacity=".55" />
      <ellipse cx="115" cy="97" rx="7" ry="4.5" fill="#ff9d86" opacity=".55" />
      <MudFace mood={mood} />
    </svg>
  );
}

// ---------- 尚未完成專屬插畫的怪獸共用造型：紫色小角怪 ----------
function PurpleFace({ mood }: AvatarProps): JSX.Element {
  const line = "#33205c";
  if (mood === "hurt") {
    return (
      <>
        <path d="M45 65l13 7-13 7M95 65l-13 7 13 7" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="70" cy="98" rx="10" ry="9" fill="#241542" stroke={line} strokeWidth="3" />
        <path d="M64 101.5q6-4.5 12 0-2 4.5-6 4.5t-6-4.5z" fill="#ff9fc4" />
        <path d="M112 50c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z" fill="#8fd3ff" stroke={line} strokeWidth="2.5" />
      </>
    );
  }
  if (mood === "sad") {
    return (
      <>
        <path d="M40 58l13-5M100 58l-13-5" stroke={line} strokeWidth="4" strokeLinecap="round" />
        <circle cx="54" cy="73" r="13" fill="#fff" stroke={line} strokeWidth="3" />
        <circle cx="86" cy="73" r="13" fill="#fff" stroke={line} strokeWidth="3" />
        <circle cx="55" cy="71" r="7.5" fill="#241542" />
        <circle cx="85" cy="71" r="7.5" fill="#241542" />
        <circle cx="52.5" cy="68" r="2.8" fill="#fff" />
        <circle cx="82.5" cy="68" r="2.8" fill="#fff" />
        <path d="M43 81q11 6 22 0M75 81q11 6 22 0" stroke="#7cc8f5" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M45 85q-3 9 1 17M95 85q3 9-1 17" stroke="#7cc8f5" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9" />
        <path d="M57 98q3.2-4.5 6.5 0t6.5 0 6.5 0 6.5 0" fill="none" stroke={line} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }
  if (mood === "ko") {
    return (
      <>
        <path d="M47 65l14 14M61 65 47 79M79 65l14 14M93 65 79 79" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M58 96q12 7 24 0" fill="none" stroke={line} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M70 99q0 9 6 9t4.5-8" fill="#ff9fc4" stroke={line} strokeWidth="2.5" strokeLinejoin="round" />
      </>
    );
  }
  return (
    <>
      <circle cx="54" cy="72" r="12" fill="#fff" stroke={line} strokeWidth="3" />
      <circle cx="86" cy="72" r="12" fill="#fff" stroke={line} strokeWidth="3" />
      <circle cx="56" cy="74" r="6" fill="#241542" />
      <circle cx="84" cy="74" r="6" fill="#241542" />
      <circle cx="53.5" cy="71.5" r="2.2" fill="#fff" />
      <circle cx="81.5" cy="71.5" r="2.2" fill="#fff" />
      <path d="M54 93q16 12 32 0" stroke={line} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M61 96.5l3 6 3-4.8" fill="#fff" stroke={line} strokeWidth="2" strokeLinejoin="round" />
    </>
  );
}

function GenericMonsterPlaceholder({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("purple-body");
  const line = "#33205c";
  return (
    <svg viewBox="0 0 140 140" role="img" aria-label="怪獸" overflow="visible" {...SVG_SIZE}>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bf9bf7" />
          <stop offset="1" stopColor="#7c55d1" />
        </linearGradient>
      </defs>
      <path d="M44 42c-5-14 1-25 8-28 0 10 4 18 8 24z" fill="#ffd27a" stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M96 42c5-14-1-25-8-28 0 10-4 18-8 24z" fill="#ffd27a" stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="52" cy="127" rx="13" ry="6.5" fill="#6a46b8" stroke={line} strokeWidth="3" />
      <ellipse cx="88" cy="127" rx="13" ry="6.5" fill="#6a46b8" stroke={line} strokeWidth="3" />
      <path d="M70 30c34 0 52 24 52 54 0 28-22 42-52 42s-52-14-52-42c0-30 18-54 52-54z" fill={`url(#${body})`} stroke={line} strokeWidth="3.5" />
      <ellipse cx="70" cy="100" rx="30" ry="19" fill="#e2d2ff" opacity=".5" />
      <path d="M34 68c3-14 14-24 28-27" stroke="#dcc8ff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
      <ellipse cx="40" cy="88" rx="7" ry="4.5" fill="#ff9fc4" opacity=".55" />
      <ellipse cx="100" cy="88" rx="7" ry="4.5" fill="#ff9fc4" opacity=".55" />
      <PurpleFace mood={mood} />
    </svg>
  );
}

function GenericHeroPlaceholder(): JSX.Element {
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label="英雄" {...SVG_SIZE}>
      <circle cx="60" cy="65" r="42" fill="#8ec6f0" stroke="#2b5f8a" strokeWidth="3" />
      <circle cx="47" cy="60" r="7" fill="#0e2f45" />
      <circle cx="73" cy="60" r="7" fill="#0e2f45" />
      <path d="M46 78q14 10 28 0" stroke="#0e2f45" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// 吉祥物「柚子勇者」：綁紅頭巾、披紅披風、舉木劍的柚子，用於開場與設定精靈。
function MascotYuzu(): JSX.Element {
  const peel = useSvgId("yuzu-peel");
  const line = INK;
  return (
    <svg viewBox="0 0 160 170" role="img" aria-label="柚子勇者" {...SVG_SIZE}>
      <defs>
        <radialGradient id={peel} cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#ffec9a" />
          <stop offset=".55" stopColor="#ffc93a" />
          <stop offset="1" stopColor="#f5a11c" />
        </radialGradient>
      </defs>
      {/* 披風 */}
      <path d="M46 92c-16 18-18 48-6 64 20-8 60-8 80 0 12-16 10-46-6-64z" fill="#ef4a4f" stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      {/* 靴子 */}
      <ellipse cx="64" cy="152" rx="13" ry="7.5" fill="#8a4b2a" stroke={line} strokeWidth="3" />
      <ellipse cx="96" cy="152" rx="13" ry="7.5" fill="#8a4b2a" stroke={line} strokeWidth="3" />
      {/* 左手揮手 */}
      <path d="M33 108q-12-2-13-13" stroke={line} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M33 108q-12-2-13-13" stroke="#ffb02e" strokeWidth="6" strokeLinecap="round" fill="none" />
      {/* 木劍與右手 */}
      <rect x="142" y="48" width="8" height="38" rx="3" fill="#eef3f8" stroke={line} strokeWidth="3" />
      <rect x="136" y="84" width="20" height="6" rx="3" fill="#ffc93a" stroke={line} strokeWidth="3" />
      <rect x="143" y="90" width="6" height="10" rx="1.5" fill="#b8733a" stroke={line} strokeWidth="2.5" />
      <path d="M127 108q11-4 18-11" stroke={line} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M127 108q11-4 18-11" stroke="#ffb02e" strokeWidth="6" strokeLinecap="round" fill="none" />
      {/* 身體 */}
      <circle cx="80" cy="98" r="52" fill={`url(#${peel})`} stroke={line} strokeWidth="3.5" />
      <g fill="#f29a12" opacity=".45">
        <circle cx="52" cy="70" r="2" />
        <circle cx="112" cy="66" r="2" />
        <circle cx="120" cy="104" r="2" />
        <circle cx="44" cy="96" r="2" />
        <circle cx="70" cy="136" r="2" />
        <circle cx="100" cy="134" r="2" />
      </g>
      <path d="M46 72c6-12 16-19 28-21" stroke="#fff6cf" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
      {/* 葉子與蒂頭 */}
      <path d="M80 48c0-6 2-10 5-13" stroke="#6b4a1f" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M82 41c-12-12-26-8-28 0 10 6 22 6 28 0z" fill="#5fb444" stroke="#2f6e2c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M84 39c8-12 22-12 26-6-8 10-20 12-26 6z" fill="#74c459" stroke="#2f6e2c" strokeWidth="3" strokeLinejoin="round" />
      {/* 紅頭巾 */}
      <path d="M33 82c26-13 68-13 94 0" stroke="#ef4a4f" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M124 80l13-8M124 83l15 3" stroke="#ef4a4f" strokeWidth="6" strokeLinecap="round" />
      {/* 臉 */}
      <ellipse cx="64" cy="101" rx="11" ry="12.5" fill="#fff" stroke={line} strokeWidth="3" />
      <ellipse cx="96" cy="101" rx="11" ry="12.5" fill="#fff" stroke={line} strokeWidth="3" />
      <circle cx="65" cy="103" r="6.5" fill={line} />
      <circle cx="95" cy="103" r="6.5" fill={line} />
      <circle cx="62.5" cy="100" r="2.4" fill="#fff" />
      <circle cx="92.5" cy="100" r="2.4" fill="#fff" />
      <ellipse cx="49" cy="118" rx="8" ry="5" fill="#ff8a6a" opacity=".6" />
      <ellipse cx="111" cy="118" rx="8" ry="5" fill="#ff8a6a" opacity=".6" />
      <path d="M70 117q10 13 20 0z" fill="#c9333b" stroke={line} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

export const avatarRegistry: Record<string, (props: AvatarProps) => JSX.Element> = {
  "hero-aguang": HeroAguang,
  "hero-pudding-ninja": HeroPuddingNinja,
  "hero-star-mage": HeroStarMage,
  "hero-robo-wanda": HeroRoboWanda,
  "hero-dino-penpen": HeroDinoPenpen,
  "hero-cat-meowxia": HeroCatMeowxia,
  // 2026-11 合併時加入的家裡版英雄（新畫風重畫）
  "hero-yoru": HeroYoru,
  "hero-panda": HeroPanda,
  "hero-alice": HeroAlice,
  "hero-chiu": HeroChiu,
  "hero-kyle": HeroKyle,
  "monster-mud-lazy": MonsterMudLazy,
  // 2026-11 合併時補畫的 7 隻（原本是共用的紫色佔位造型）
  "monster-germ-trouble": MonsterGermTrouble,
  "monster-roar-rex": MonsterRoarRex,
  "monster-picky-fairy": MonsterPickyFairy,
  "monster-3c-octopus": Monster3cOctopus,
  "monster-messy-king": MonsterMessyKing,
  "monster-talkback-parrot": MonsterTalkbackParrot,
  "monster-night-bat": MonsterNightBat,
  "hero-placeholder": GenericHeroPlaceholder,
  "monster-placeholder": GenericMonsterPlaceholder,
  "mascot-yuzu": MascotYuzu,
};

export function AvatarIcon({ id, mood = "idle" }: { id: string; mood?: AvatarMood }): JSX.Element {
  const Comp = avatarRegistry[id] ?? GenericHeroPlaceholder;
  return <Comp mood={mood} />;
}

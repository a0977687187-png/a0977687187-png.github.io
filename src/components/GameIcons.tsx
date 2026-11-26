// 原創遊戲風格 SVG 圖示。全部自行繪製，不使用任何既有作品的圖像。
// 圖示預設填滿父層大小，由 CSS 控制尺寸；裝飾用途一律 aria-hidden。
import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const INK = "#1b2d57";

// 產生五角星路徑：outer 為外半徑、inner 為內半徑。
export function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    points.push(`${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
}

function Svg({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true" focusable="false" {...props}>
      {children}
    </svg>
  );
}

export function CoinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="24" cy="24" r="20" fill="#ffc93a" stroke="#a8650a" strokeWidth="3" />
      <circle cx="24" cy="24" r="14" fill="#ffdf7e" stroke="#e39b10" strokeWidth="2" />
      <path d={starPath(24, 24.6, 8.5, 3.8)} fill="#f0a417" />
      <path d="M12.5 18a13 13 0 0 1 7-7.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".85" />
    </Svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d={starPath(24, 25.5, 21, 9.5)} fill="#ffc93a" stroke="#a8650a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M17.5 17.8l4.2-1.3" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />
    </Svg>
  );
}

export function HeartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M24 41C10 31 5 23.5 5 16.5 5 10.5 9.8 6 15.5 6c3.7 0 6.7 2 8.5 5 1.8-3 4.8-5 8.5-5C38.2 6 43 10.5 43 16.5 43 23.5 38 31 24 41z"
        fill="#ef4a4f"
        stroke="#8f1f2a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M11.5 15.5c.5-2.6 2.6-4.3 5.2-4.3" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".85" />
    </Svg>
  );
}

// 單把劍（劍尖朝上、置中於 x=24），交叉雙劍由兩把旋轉組成。
function SwordShape() {
  return (
    <>
      <path d="M21 30V9.5L24 4l3 5.5V30z" fill="#eef3f8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M24 9v19" stroke="#b5c3d3" strokeWidth="1.6" />
      <rect x="15" y="29" width="18" height="5" rx="2.5" fill="#ffc93a" stroke={INK} strokeWidth="2.5" />
      <rect x="21.5" y="34" width="5" height="7.5" rx="1.5" fill="#c4452f" stroke={INK} strokeWidth="2.5" />
      <circle cx="24" cy="43.5" r="2.8" fill="#ffc93a" stroke={INK} strokeWidth="2.5" />
    </>
  );
}

export function SwordsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g transform="translate(0 3) rotate(-38 24 18) scale(.92) translate(2 1.5)">
        <SwordShape />
      </g>
      <g transform="translate(0 3) rotate(38 24 18) scale(.92) translate(2 1.5)">
        <SwordShape />
      </g>
    </Svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 17v24c8-3 14-3 20 0 6-3 12-3 20 0V17z" fill="#3d7fe0" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M6 14c6-3 12-3 18 0v24c-6-3-12-3-18 0z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M42 14c-6-3-12-3-18 0v24c6-3 12-3 18 0z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M10 20.5h9M10 26h9M29 20.5h9M29 26h6" stroke="#b9c7d8" strokeWidth="2.2" strokeLinecap="round" />
      <path d={starPath(37, 9, 7, 3.2)} fill="#ffc93a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M24 4.5 40.5 10.5V23c0 10-7 17.5-16.5 21.5C14.5 40.5 7.5 33 7.5 23V10.5z"
        fill="#5b9bf2"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M24 6.3v36.3c8.4-3.9 14.6-10.6 14.6-19.6V11.7z" fill="#3f78d6" />
      <path d={starPath(24, 23.5, 8.5, 3.8)} fill="#ffc93a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12.5 13.5 20 10.8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".8" />
    </Svg>
  );
}

export function GiftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M24 15c-4-7-11.5-8-12.5-4-.8 3 4.5 4.6 12.5 4z" fill="#ffc93a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M24 15c4-7 11.5-8 12.5-4 .8 3-4.5 4.6-12.5 4z" fill="#ffc93a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="8.5" y="23" width="31" height="19" rx="2.5" fill="#ef4a4f" stroke={INK} strokeWidth="2.5" />
      <rect x="6" y="15" width="36" height="9" rx="2.5" fill="#ff6f6f" stroke={INK} strokeWidth="2.5" />
      <path d="M21 15h6v27h-6z" fill="#ffc93a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChestIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5.5" y="21" width="37" height="20" rx="3" fill="#b8733a" stroke={INK} strokeWidth="2.5" />
      <path d="M5.5 21v-5c0-5.5 4.5-9 10-9h17c5.5 0 10 3.5 10 9v5z" fill="#d68e4c" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="10" y="11" width="4.5" height="30" fill="#ffc93a" stroke={INK} strokeWidth="2" />
      <rect x="33.5" y="11" width="4.5" height="30" fill="#ffc93a" stroke={INK} strokeWidth="2" />
      <rect x="5.5" y="19" width="37" height="4.5" fill="#ffc93a" stroke={INK} strokeWidth="2" />
      <rect x="20" y="17.5" width="8" height="10.5" rx="2" fill="#ffe28c" stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="21.8" r="1.6" fill={INK} />
      <path d="M24 22.8v2.6" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

export function ScrollIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="10" y="8" width="28" height="32" rx="2" fill="#fff3d6" stroke={INK} strokeWidth="2.5" />
      <rect x="7" y="5" width="34" height="7" rx="3.5" fill="#f0c97a" stroke={INK} strokeWidth="2.5" />
      <rect x="7" y="36" width="34" height="7" rx="3.5" fill="#f0c97a" stroke={INK} strokeWidth="2.5" />
      <path
        d="M14.5 19.5l2.8 2.8 5-5.6M14.5 28.5l2.8 2.8 5-5.6"
        stroke="#2fae7f"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M26 20h8M26 29h8" stroke="#caa565" strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="6.5" y="9" width="35" height="32" rx="5" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M6.5 18.5V14a5 5 0 0 1 5-5h25a5 5 0 0 1 5 5v4.5z" fill="#ef4a4f" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="14" y="5" width="3.5" height="8" rx="1.75" fill={INK} />
      <rect x="30.5" y="5" width="3.5" height="8" rx="1.75" fill={INK} />
      <path d={starPath(24, 29.8, 7.5, 3.4)} fill="#ffc93a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M24 6 44 40H4z" fill="#ffc93a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M24 18v11" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="24" cy="34.5" r="2.4" fill={INK} />
    </Svg>
  );
}

const GEAR_TEETH = [0, 45, 90, 135, 180, 225, 270, 315];

export function GearIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g fill="#fff">
        {GEAR_TEETH.map((angle) => (
          <rect key={angle} x="20.5" y="4" width="7" height="10" rx="2.2" transform={`rotate(${angle} 24 24)`} />
        ))}
        <circle cx="24" cy="24" r="13.5" />
      </g>
      <circle cx="24" cy="24" r="5.5" fill="#1a3a4e" />
    </Svg>
  );
}

export function BackIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M28.5 11 15.5 24l13 13" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ConeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19.5 6.5h9L36 38H12z" fill="#ff8a2a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M17.2 17h13.6l1.7 7H15.5zM14.6 28h18.8l1.4 6H13.2z" fill="#fff" />
      <rect x="7" y="37" width="34" height="6" rx="2.5" fill="#ff8a2a" stroke={INK} strokeWidth="2.5" />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#d5e0ea" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="8.5" y="21" width="31" height="22" rx="5" fill="#ffc93a" stroke={INK} strokeWidth="2.5" />
      <circle cx="24" cy="30" r="3.4" fill={INK} />
      <path d="M24 31.5v5" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M13 25.5h5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
    </Svg>
  );
}

export function SpeakerIcon({ muted = false, ...props }: IconProps & { muted?: boolean }) {
  return (
    <Svg {...props}>
      <path d="M6.5 18.5h7.5L24.5 10v28L14 29.5H6.5z" fill="#5ab4f0" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {muted ? (
        <path d="M31 18.5l10 11M41 18.5l-10 11" stroke="#ef4a4f" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <>
          <path d="M30.5 18.5a8 8 0 0 1 0 11" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M35.5 13.5a15 15 0 0 1 0 21" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M16 10.5v27a2.5 2.5 0 0 0 3.8 2.1l21-13.5a2.5 2.5 0 0 0 0-4.2l-21-13.5A2.5 2.5 0 0 0 16 10.5z"
        fill="currentColor"
      />
    </Svg>
  );
}

export function DoorIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="6.5" y="5.5" width="22" height="37" rx="3" fill="#d68e4c" stroke={INK} strokeWidth="2.5" />
      <rect x="10.5" y="10" width="14" height="12" rx="2" fill="#b8733a" />
      <rect x="10.5" y="25.5" width="14" height="12" rx="2" fill="#b8733a" />
      <circle cx="23.5" cy="24" r="2.2" fill="#ffc93a" stroke={INK} strokeWidth="1.6" />
      <path
        d="M32 24h11M38 18.5l5.5 5.5-5.5 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function BackspaceIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M17 10h22a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H17L5 24z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M22.5 18.5l11 11M33.5 18.5l-11 11" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </Svg>
  );
}

export function KidIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="24" cy="26" r="16.5" fill="#ffd9b0" stroke={INK} strokeWidth="2.5" />
      <path
        d="M8.2 23C8.6 14.2 15.5 8.5 24 8.5S39.4 14.2 39.8 23c-4.2-.8-7.4-3.2-9-6.4-3.4 3.4-9.6 5.2-15.6 4.8-2.2 1-4.6 1.6-7 1.6z"
        fill="#6b4126"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M24 8.5c-.8-3 1.2-5 3.8-4.4" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="18" cy="28.5" r="2.2" fill={INK} />
      <circle cx="30" cy="28.5" r="2.2" fill={INK} />
      <ellipse cx="14.2" cy="33.5" rx="3" ry="2" fill="#ff9d9d" opacity=".75" />
      <ellipse cx="33.8" cy="33.5" rx="3" ry="2" fill="#ff9d9d" opacity=".75" />
      <path d="M20 34.5q4 3.6 8 0" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </Svg>
  );
}

export function SaveIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M7.5 9.5A3.5 3.5 0 0 1 11 6h21.5l8 8v22.5a3.5 3.5 0 0 1-3.5 3.5H11a3.5 3.5 0 0 1-3.5-3.5z"
        fill="#5b9bf2"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect x="14.5" y="6" width="16" height="11" rx="1.5" fill="#eef3f8" stroke={INK} strokeWidth="2.2" />
      <rect x="24.5" y="8.5" width="3.5" height="6" rx="1" fill={INK} />
      <rect x="12.5" y="23.5" width="23" height="16.5" rx="2" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <path d="M17 29.5h14M17 34.5h9" stroke="#b9c7d8" strokeWidth="2.2" strokeLinecap="round" />
    </Svg>
  );
}

export function KeyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g transform="rotate(-40 24 24)">
        <circle cx="13" cy="24" r="8.5" fill="#ffc93a" stroke={INK} strokeWidth="2.5" />
        <circle cx="13" cy="24" r="3" fill="#fff" stroke={INK} strokeWidth="2" />
        <path
          d="M21 21.5h20v5h-3v4.5h-4.5v-4.5H30v3.5h-4.5v-3.5H21z"
          fill="#ffc93a"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </g>
    </Svg>
  );
}

/** 彩色齒輪（家長模式分頁用；首頁 HUD 的白色齒輪是 GearIcon） */
export function SettingsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="24" cy="24" r="13.5" fill="#9fb3c8" stroke={INK} strokeWidth="2.5" />
      {GEAR_TEETH.map((angle) => (
        <rect
          key={angle}
          x="20"
          y="3.5"
          width="8"
          height="11"
          rx="2.2"
          fill="#9fb3c8"
          stroke={INK}
          strokeWidth="2.5"
          transform={`rotate(${angle} 24 24)`}
        />
      ))}
      <circle cx="24" cy="24" r="12.2" fill="#9fb3c8" />
      <circle cx="24" cy="24" r="5.5" fill="#fff" stroke={INK} strokeWidth="2.5" />
    </Svg>
  );
}

/** 小怪獸（家長「怪獸管理」分頁、孩子「怪獸圖鑑」） */
export function MonsterIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M15 16.5 11 5.5l9.5 6.5z" fill="#ffc93a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M33 16.5 37 5.5 27.5 12z" fill="#ffc93a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path
        d="M6.5 33c0-12.5 7.8-21.5 17.5-21.5S41.5 20.5 41.5 33c0 5.2-3.4 8.5-8.5 8.5H15c-5.1 0-8.5-3.3-8.5-8.5z"
        fill="#8b6cf2"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="17.5" cy="26" r="5" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx="30.5" cy="26" r="5" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx="18.5" cy="26.8" r="2.2" fill={INK} />
      <circle cx="29.5" cy="26.8" r="2.2" fill={INK} />
      <path d="M17.5 34q6.5 4.6 13 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20.2 35.2l1.5 3 1.6-2.2" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M11.5 24c1-3.6 3.2-6.4 6.4-8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".7" />
    </Svg>
  );
}

/** 獎勵兌換券（兩側半圓缺口＋撕線） */
export function TicketIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g transform="rotate(-12 24 24)">
        <path
          d="M7.5 13h33a2.5 2.5 0 0 1 2.5 2.5v4.2a4.3 4.3 0 0 0 0 8.6v4.2a2.5 2.5 0 0 1-2.5 2.5h-33A2.5 2.5 0 0 1 5 32.5v-4.2a4.3 4.3 0 0 0 0-8.6v-4.2A2.5 2.5 0 0 1 7.5 13z"
          fill="#ff8a5b"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M31.5 16v16" stroke="#fff" strokeWidth="2.4" strokeDasharray="2.6 3" strokeLinecap="round" />
        <path d={starPath(19, 24.4, 7.2, 3.2)} fill="#ffc93a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </g>
    </Svg>
  );
}

/** 相機（上傳怪獸照片） */
export function CameraIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M16.5 12.5 19.3 8h9.4l2.8 4.5H39a4 4 0 0 1 4 4V36a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V16.5a4 4 0 0 1 4-4z"
        fill="#5ab4f0"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="26.5" r="9" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx="24" cy="26.5" r="4.6" fill={INK} />
      <circle cx="22.3" cy="24.8" r="1.5" fill="#fff" />
      <rect x="9.5" y="17" width="5.5" height="3.2" rx="1.6" fill="#ffc93a" />
    </Svg>
  );
}

/** 沙漏（讀書時間） */
export function HourglassIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M14 10h20c0 8-7 10-7 14s7 6 7 14H14c0-8 7-10 7-14s-7-6-7-14z"
        fill="#e8f6ff"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M17.2 13h13.6c-.6 4-4.4 6-6.8 8.6C21.6 19 17.8 17 17.2 13z" fill="#ffc93a" />
      <path d="M16.6 36c1-3.6 4.4-5.6 7.4-6.6 3 1 6.4 3 7.4 6.6z" fill="#ffc93a" />
      <path d="M24 22.5v6" stroke="#f0a417" strokeWidth="2" strokeLinecap="round" />
      <rect x="10" y="4.5" width="28" height="6" rx="3" fill="#c98a4b" stroke={INK} strokeWidth="2.5" />
      <rect x="10" y="37.5" width="28" height="6" rx="3" fill="#c98a4b" stroke={INK} strokeWidth="2.5" />
      <path d="M17.6 14c.4 2.6 1.6 4.2 3.4 5.6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".85" />
    </Svg>
  );
}

/** 長條圖（統計報表） */
export function ChartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="6" width="38" height="36" rx="7" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <rect x="11" y="25" width="6.5" height="12" rx="1.8" fill="#33c08f" stroke={INK} strokeWidth="2" />
      <rect x="20.8" y="18" width="6.5" height="19" rx="1.8" fill="#3a95dc" stroke={INK} strokeWidth="2" />
      <rect x="30.6" y="11" width="6.5" height="26" rx="1.8" fill="#ffb72b" stroke={INK} strokeWidth="2" />
      <path d="M9 37.5h30" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32.8 14v5" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".85" />
    </Svg>
  );
}

/** 雲朵加雙向箭頭（跨裝置同步） */
export function CloudSyncIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M14 37h21a8.5 8.5 0 0 0 1.2-16.9A11.5 11.5 0 0 0 14.6 18.6 9.3 9.3 0 0 0 14 37z"
        fill="#aee0f7"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M19.4 28a5.2 5.2 0 0 1 8.8-3.8M28.6 30a5.2 5.2 0 0 1-8.8 3.8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M28.6 21.2v3.4h-3.4M19.4 36.8v-3.4h3.4" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M17 23.5a7 7 0 0 1 4.6-3.6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".85" />
    </Svg>
  );
}

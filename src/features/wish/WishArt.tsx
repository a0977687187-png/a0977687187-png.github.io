// 許願池的原創插圖：24 張圖卡、4 種願望的大圖示、許願瓶、信封。
// 風格照 docs/UI設計參數.md：48×48 畫布、深藍粗描邊、實心填色、左上一道白色反光。
import type { ReactNode } from "react";
import type { WishKind } from "../../types";
import { GiftIcon, starPath } from "../../components/GameIcons";

const INK = "#1b2d57";
const LINE = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const HEART =
  "M24 41C10 31 5 23.5 5 16.5 5 10.5 9.8 6 15.5 6c3.7 0 6.7 2 8.5 5 1.8-3 4.8-5 8.5-5C38.2 6 43 10.5 43 16.5 43 23.5 38 31 24 41z";

function Svg({ children, viewBox = "0 0 48 48" }: { children: ReactNode; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} width="100%" height="100%" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

function Shine({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />;
}

/** 縮放過的愛心（描邊粗細不跟著縮） */
function Heart({ x, y, scale, fill }: { x: number; y: number; scale: number; fill: string }) {
  return (
    <path
      d={HEART}
      transform={`translate(${x} ${y}) scale(${scale}) translate(-24 -24)`}
      fill={fill}
      stroke={INK}
      strokeWidth={2.3}
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

function CardArt({ id }: { id: string }): ReactNode {
  switch (id) {
    case "toy":
      return (
        <>
          <circle cx="13.5" cy="13" r="6" fill="#c98a4b" {...LINE} />
          <circle cx="34.5" cy="13" r="6" fill="#c98a4b" {...LINE} />
          <circle cx="13.5" cy="13" r="2.6" fill="#f2c9a0" />
          <circle cx="34.5" cy="13" r="2.6" fill="#f2c9a0" />
          <circle cx="24" cy="26" r="16" fill="#c98a4b" {...LINE} />
          <ellipse cx="24" cy="31.5" rx="7.5" ry="6" fill="#f2c9a0" {...LINE} strokeWidth={2} />
          <ellipse cx="24" cy="29" rx="2.6" ry="1.9" fill={INK} />
          <path d="M24 30.8v2.2M21.2 33.8q2.8 1.9 5.6 0" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
          <circle cx="18" cy="23" r="1.9" fill={INK} />
          <circle cx="30" cy="23" r="1.9" fill={INK} />
          <Shine d="M12.6 21a12 12 0 0 1 5-6.2" />
        </>
      );
    case "book":
      return (
        <>
          <path d="M4 37.5c7-2.4 13.5-2.4 20 1 6.5-3.4 13-3.4 20-1v3.5c-7-2.2-13.5-2-20 1.2-6.5-3.2-13-3.4-20-1.2z" fill="#3a95dc" {...LINE} strokeWidth={2} />
          <path d="M24 12C18 9 11 9 5 11v26c6-2 13-2 19 1z" fill="#fff" {...LINE} />
          <path d="M24 12c6-3 13-3 19-1v26c-6-2-13-2-19 1z" fill="#fff" {...LINE} />
          <path d="M9 17.5c4-1 8-1 11 0M9 22.5c4-1 8-1 11 0M9 27.5c4-1 8-1 11 0" fill="none" stroke="#9fb3c8" strokeWidth={1.8} strokeLinecap="round" />
          <path d={starPath(33.5, 23, 6.5, 2.8)} fill="#ffc93a" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        </>
      );
    case "stationery":
      return (
        <>
          <g transform="rotate(-35 22 24)">
            <rect x="16" y="4" width="12" height="28" rx="2.5" fill="#ef4a4f" {...LINE} />
            <path d="M16 32h12l-6 9z" fill="#f7d9a8" {...LINE} />
            <path d="M20.2 38.2 22 41l1.8-2.8z" fill="#ef4a4f" />
            <path d="M16 10h12M16 26h12" stroke={INK} strokeWidth={2} />
          </g>
          <path d={starPath(35, 34, 10, 4.6)} fill="#ffc93a" stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
          <circle cx="32" cy="32.5" r="1.2" fill={INK} />
          <circle cx="37.4" cy="32.5" r="1.2" fill={INK} />
        </>
      );
    case "snack":
      return (
        <>
          <path d="M24 28v16" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M24 28v16" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          <circle cx="24" cy="17" r="13" fill="#ff7a9c" {...LINE} />
          <path d="M24 17a2.6 2.6 0 1 1 2.6 2.6 5.6 5.6 0 1 1 3.4-9.6 8.6 8.6 0 1 1-13.5 1.6" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        </>
      );
    case "clothes":
      return (
        <>
          <path d="M17 8 6 14l4 9 5-2.5V41h18V20.5l5 2.5 4-9-11-6c-1 3-3.5 4.6-7 4.6S18 11 17 8z" fill="#33c08f" {...LINE} />
          <path d={starPath(24, 28, 5.6, 2.4)} fill="#fff" />
          <Shine d="M12.5 15.5l3-1.6" />
        </>
      );
    case "ball":
      return (
        <>
          <circle cx="24" cy="24" r="18" fill="#ff8a3d" {...LINE} />
          <path d="M6 24h36M24 6v36" stroke={INK} strokeWidth={2} />
          <path d="M11.6 11.4c5.4 4.4 5.4 20.8 0 25.2M36.4 11.4c-5.4 4.4-5.4 20.8 0 25.2" fill="none" stroke={INK} strokeWidth={2} />
          <Shine d="M11.5 17.5a14 14 0 0 1 5-6" />
        </>
      );
    case "park":
      return (
        <>
          <circle cx="40" cy="9" r="4.5" fill="#ffc93a" stroke={INK} strokeWidth={2} />
          <path d="M3 40c7-4 35-4 42 0v5H3z" fill="#7fd36b" {...LINE} />
          <rect x="21" y="25" width="6" height="15" rx="2" fill="#a0673a" {...LINE} />
          <circle cx="16" cy="22" r="7" fill="#33c08f" {...LINE} />
          <circle cx="32" cy="22" r="7" fill="#33c08f" {...LINE} />
          <circle cx="24" cy="15" r="10" fill="#33c08f" {...LINE} />
          <Shine d="M17.5 12a8 8 0 0 1 4.5-4" />
        </>
      );
    case "zoo":
      return (
        <>
          <path d="M19 46V29h11v17" fill="#ffd166" {...LINE} />
          <circle cx="23" cy="36" r="2.3" fill="#c98a4b" />
          <circle cx="27" cy="42" r="1.9" fill="#c98a4b" />
          <path d="M19.5 12.5V6.5M27 11.5V5.5" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx="19.5" cy="6" r="2.4" fill="#a0673a" stroke={INK} strokeWidth={1.8} />
          <circle cx="27" cy="5" r="2.4" fill="#a0673a" stroke={INK} strokeWidth={1.8} />
          <ellipse cx="13.5" cy="16.5" rx="4.4" ry="2.5" transform="rotate(-25 13.5 16.5)" fill="#ffd166" {...LINE} strokeWidth={2} />
          <ellipse cx="25" cy="21" rx="11" ry="9" fill="#ffd166" {...LINE} />
          <circle cx="20" cy="15.5" r="2" fill="#c98a4b" />
          <ellipse cx="31.5" cy="25" rx="6" ry="4.6" fill="#f4b860" {...LINE} strokeWidth={2} />
          <circle cx="23.5" cy="18.5" r="1.9" fill={INK} />
          <circle cx="33.4" cy="24" r="0.9" fill={INK} />
        </>
      );
    case "amusement":
      return (
        <>
          <path d="M24 23 13 44M24 23l11 21" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d="M7 44h34" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx="24" cy="21" r="15" fill="none" stroke={INK} strokeWidth={5} />
          <circle cx="24" cy="21" r="15" fill="none" stroke="#ef4a4f" strokeWidth={2.6} />
          <path d="M24 6v30M9 21h30M13.4 10.4l21.2 21.2M34.6 10.4 13.4 31.6" stroke={INK} strokeWidth={1.4} />
          <circle cx="24" cy="6" r="3.6" fill="#ffc93a" stroke={INK} strokeWidth={1.8} />
          <circle cx="39" cy="21" r="3.6" fill="#33c08f" stroke={INK} strokeWidth={1.8} />
          <circle cx="24" cy="36" r="3.6" fill="#3a95dc" stroke={INK} strokeWidth={1.8} />
          <circle cx="9" cy="21" r="3.6" fill="#ff7a9c" stroke={INK} strokeWidth={1.8} />
          <circle cx="24" cy="21" r="2.6" fill={INK} />
        </>
      );
    case "restaurant":
      return (
        <>
          <path d="M8 34h32c0 4-3 6.5-7 6.5H15c-4 0-7-2.5-7-6.5z" fill="#f4a64a" {...LINE} />
          <rect x="6.5" y="25" width="35" height="8" rx="4" fill="#8a4b2a" {...LINE} />
          <path d="M8 25c2.4-2.2 4.4 1.4 7-.6s4.6 1.6 7.2-.4 4.6 1.6 7.2-.4 4.6 1.6 7.2-.4c1.4-1 2.6-.4 3.4 0" fill="none" stroke="#33c08f" strokeWidth={3.4} strokeLinecap="round" />
          <path d="M8 22c0-8 7-13.5 16-13.5S40 14 40 22z" fill="#f4a64a" {...LINE} />
          <ellipse cx="17" cy="15.5" rx="1.5" ry="0.9" fill="#fff" />
          <ellipse cx="24" cy="13" rx="1.5" ry="0.9" fill="#fff" />
          <ellipse cx="31" cy="15.5" rx="1.5" ry="0.9" fill="#fff" />
        </>
      );
    case "cinema":
      return (
        <>
          <circle cx="15.5" cy="15" r="5" fill="#fff8e1" stroke={INK} strokeWidth={2} />
          <circle cx="23" cy="10.5" r="5.6" fill="#fff8e1" stroke={INK} strokeWidth={2} />
          <circle cx="30.5" cy="13" r="5" fill="#fff8e1" stroke={INK} strokeWidth={2} />
          <circle cx="35.5" cy="18" r="4.4" fill="#fff8e1" stroke={INK} strokeWidth={2} />
          <circle cx="11.5" cy="19.5" r="4" fill="#fff8e1" stroke={INK} strokeWidth={2} />
          <path d="M10 19h28l-4 25H14z" fill="#fff" {...LINE} />
          <path d="M17.6 19.5 19 43.5M24 19.5v24M30.4 19.5 29 43.5" stroke="#ef4a4f" strokeWidth={3.4} />
          <path d="M10 19h28l-4 25H14z" fill="none" {...LINE} />
        </>
      );
    case "beach":
      return (
        <>
          <path d="M24 17v24" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d="M6 21a18 13 0 0 1 36 0c-3-2-6-2-9 0-3-2-6-2-9 0-3-2-6-2-9 0-3-2-6-2-9 0z" fill="#ef4a4f" {...LINE} />
          <path d="M15 21c0-6 3.6-10.6 9-12.6M33 21c0-6-3.6-10.6-9-12.6" fill="none" stroke="#fff" strokeWidth={2.2} />
          <path d="M3 42c4-3 7-3 11 0s7 3 11 0 7-3 11 0 6 2.4 9 .6" fill="none" stroke="#3a95dc" strokeWidth={3.2} strokeLinecap="round" />
        </>
      );
    case "bake":
      return (
        <>
          <circle cx="24" cy="24" r="17" fill="#e0a45c" {...LINE} />
          <ellipse cx="17" cy="18" rx="2.4" ry="2" fill="#5b3417" />
          <ellipse cx="29" cy="15.5" rx="2.4" ry="2" fill="#5b3417" />
          <ellipse cx="22" cy="28" rx="2.4" ry="2" fill="#5b3417" />
          <ellipse cx="32" cy="27" rx="2.4" ry="2" fill="#5b3417" />
          <ellipse cx="15" cy="31" rx="2" ry="1.7" fill="#5b3417" />
          <ellipse cx="26" cy="35.5" rx="2" ry="1.7" fill="#5b3417" />
          <Shine d="M11.5 17a14 14 0 0 1 5.5-6" />
        </>
      );
    case "boardgame":
      return (
        <>
          <g transform="rotate(-12 15 24)">
            <rect x="5" y="14" width="20" height="20" rx="4.5" fill="#fff" {...LINE} />
            <circle cx="10.5" cy="19.5" r="1.9" fill={INK} />
            <circle cx="15" cy="24" r="1.9" fill={INK} />
            <circle cx="19.5" cy="28.5" r="1.9" fill={INK} />
          </g>
          <g transform="rotate(10 33 27)">
            <rect x="23" y="17" width="20" height="20" rx="4.5" fill="#ef4a4f" {...LINE} />
            <circle cx="28.5" cy="22.5" r="1.9" fill="#fff" />
            <circle cx="37.5" cy="22.5" r="1.9" fill="#fff" />
            <circle cx="28.5" cy="31.5" r="1.9" fill="#fff" />
            <circle cx="37.5" cy="31.5" r="1.9" fill="#fff" />
          </g>
        </>
      );
    case "bike":
      return (
        <>
          <circle cx="11.5" cy="32" r="8" fill="#fff" stroke={INK} strokeWidth={3} />
          <circle cx="36.5" cy="32" r="8" fill="#fff" stroke={INK} strokeWidth={3} />
          <path d="M11.5 32 19 19h13l4.5 13M19 19l5.5 13h-13M32 19l-7.5 13" fill="none" stroke="#3a95dc" strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M16 15h7M29.5 13.5h5.5" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d="M19.5 15.5 19 19M32 14l0 5" stroke={INK} strokeWidth={2.2} />
          <circle cx="24.5" cy="32" r="2.2" fill={INK} />
        </>
      );
    case "story":
      return (
        <>
          <path d="M30 6a17 17 0 1 0 12 28A14 14 0 0 1 30 6z" fill="#ffd166" {...LINE} />
          <path d="M22 25q2.2 2.2 4.4 0" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          <ellipse cx="20" cy="29.5" rx="2" ry="1.2" fill="#ff9d9d" opacity=".8" />
          <path d={starPath(11, 11, 5, 2.2)} fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          <path d={starPath(40, 9, 3.6, 1.6)} fill="#fff" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M35 16h4l-4 4.4h4" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case "drawing":
      return (
        <>
          <path d="M24 6C13 6 5 13.5 5 23s7 17 16 17c3 0 4-2 3-4.5s0-4.5 3-4.5h5c6 0 11-4 11-10C43 12 34.5 6 24 6z" fill="#f7d9a8" {...LINE} />
          <circle cx="14.5" cy="19" r="3.2" fill="#ef4a4f" stroke={INK} strokeWidth={1.4} />
          <circle cx="21.5" cy="12.5" r="3.2" fill="#ffc93a" stroke={INK} strokeWidth={1.4} />
          <circle cx="30.5" cy="13" r="3.2" fill="#33c08f" stroke={INK} strokeWidth={1.4} />
          <circle cx="36.5" cy="20.5" r="3.2" fill="#3a95dc" stroke={INK} strokeWidth={1.4} />
          <circle cx="13.5" cy="29" r="3" fill="#fff" stroke={INK} strokeWidth={1.8} />
        </>
      );
    case "play":
      return (
        <>
          <Heart x={19} y={22} scale={0.78} fill="#ff7a9c" />
          <Heart x={33} y={31} scale={0.5} fill="#ffc93a" />
          <Shine d="M10 16.5c.6-2.4 2.6-3.8 4.8-3.8" />
        </>
      );
    case "doctor":
      return (
        <>
          <path d="M13 6v10a8.5 8.5 0 0 0 17 0V6" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx="13" cy="6" r="2.4" fill={INK} />
          <circle cx="30" cy="6" r="2.4" fill={INK} />
          <path d="M21.5 24.5v8a8.5 8.5 0 0 0 17 0v-3" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx="38.5" cy="25" r="5.5" fill="#9ed8ff" {...LINE} />
          <circle cx="38.5" cy="25" r="2" fill="#fff" />
        </>
      );
    case "teacher":
      return (
        <>
          <path d="M14 34 10 44M34 34l4 10" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <rect x="5" y="7" width="38" height="27" rx="3" fill="#2f6f5e" {...LINE} />
          <path d="M11.5 15v9M16 19.5h6.5M19.2 16.3v6.4M27 15v9M31.5 18h5M31.5 21h5" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
          <rect x="30" y="29.5" width="7" height="2.5" rx="1" fill="#fff" />
        </>
      );
    case "firefighter":
      return (
        <>
          <path d="M8 32c0-11 7-19 16-19s16 8 16 19z" fill="#ef4a4f" {...LINE} />
          <path d="M24 13v5" stroke={INK} strokeWidth={2.5} />
          <path d="M4 32h40c0 3-2 5.5-5 5.5H9c-3 0-5-2.5-5-5.5z" fill="#c9333b" {...LINE} />
          <path d="M19 19.5h10v6c0 3-2.5 5-5 6-2.5-1-5-3-5-6z" fill="#ffc93a" {...LINE} strokeWidth={2} />
          <Shine d="M12.5 26a12 12 0 0 1 3.5-6.5" />
        </>
      );
    case "astronaut":
      return (
        <>
          <path d="M18 34c0 5 3 8.4 6 10 3-1.6 6-5 6-10z" fill="#ffc93a" {...LINE} strokeWidth={2} />
          <path d="M14 26l-6.5 8v6l6.5-4zM34 26l6.5 8v6l-6.5-4z" fill="#ef4a4f" {...LINE} />
          <path d="M24 4c7 6 10 14 10 22v8H14v-8c0-8 3-16 10-22z" fill="#fff" {...LINE} />
          <circle cx="24" cy="20" r="4.6" fill="#9ed8ff" {...LINE} />
        </>
      );
    case "athlete":
      return (
        <>
          <path d="M14 9H8c0 6 3 9.5 7 9.5M34 9h6c0 6-3 9.5-7 9.5" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          <path d="M14 6h20v8c0 7-4 12-10 12S14 21 14 14z" fill="#ffc93a" {...LINE} />
          <path d={starPath(24, 14, 4.6, 2)} fill="#fff" />
          <path d="M21 26h6v6.5h-6z" fill="#ffc93a" {...LINE} strokeWidth={2} />
          <rect x="14" y="32.5" width="20" height="8.5" rx="2" fill="#a0673a" {...LINE} />
        </>
      );
    case "painter":
      return (
        <>
          <path d="M24 7 12 44M24 7l12 37M24 31v13" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          <rect x="8.5" y="11" width="31" height="21" rx="2" fill="#fff" {...LINE} />
          <path d="M11.5 29.5l7.5-8.5 5 5 4.5-4.5 8 8z" fill="#33c08f" />
          <circle cx="32.5" cy="16.5" r="3" fill="#ffc93a" />
        </>
      );
    default:
      return <path d={starPath(24, 25, 18, 8)} fill="#ffc93a" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
  }
}

export function WishCardArt({ id }: { id: string }) {
  return <Svg>{CardArt({ id })}</Svg>;
}

export function WishKindArt({ kind }: { kind: WishKind }) {
  switch (kind) {
    case "想要的東西":
      return <GiftIcon />;
    case "想做的事":
      return (
        <Svg>
          <path d="M3 43c6-10 14-14 21-14s15 4 21 14z" fill="#7fd36b" {...LINE} />
          <path d="M24 29V5.5" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d="M25 6.5h15l-4.5 5.5 4.5 5.5H25z" fill="#ef4a4f" {...LINE} strokeWidth={2.2} />
          <Shine d="M10 37.5c2-2.4 4.4-4 7-5" />
        </Svg>
      );
    case "想跟爸媽一起":
      return (
        <Svg>
          <circle cx="17" cy="25" r="11" fill="#ffd9b0" {...LINE} />
          <circle cx="34" cy="31" r="8" fill="#ffd9b0" {...LINE} />
          <circle cx="13.5" cy="24" r="1.6" fill={INK} />
          <circle cx="20.5" cy="24" r="1.6" fill={INK} />
          <path d="M14 28.5q3 2.6 6 0" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
          <circle cx="31.5" cy="30.5" r="1.4" fill={INK} />
          <circle cx="36.5" cy="30.5" r="1.4" fill={INK} />
          <path d="M32 33.6q2 1.8 4 0" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
          <Heart x={33} y={12} scale={0.36} fill="#ff7a9c" />
        </Svg>
      );
    case "長大的夢想":
      return (
        <Svg>
          <path d="M5 43 20 28" stroke="#c7bfff" strokeWidth={7} strokeLinecap="round" />
          <path d="M11 44.5l9-9" stroke="#e3deff" strokeWidth={3} strokeLinecap="round" />
          <path d={starPath(29, 19, 15, 6.6)} fill="#ffc93a" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Shine d="M24 13.5l2.6-4" />
        </Svg>
      );
  }
}

/** 許願瓶：瓶子裡的星星＝等待中的願望 */
export function WishBottle({ count }: { count: number }) {
  const slots = [
    { x: 26, y: 58 },
    { x: 39, y: 52 },
    { x: 31, y: 42 },
  ];
  return (
    <Svg viewBox="0 0 64 80">
      <rect x="22" y="3" width="20" height="11" rx="3" fill="#c98a4b" {...LINE} />
      <path
        d="M23 14h18v6c8 3.5 12.5 9.5 12.5 18v26c0 6-4 10.5-10 10.5H20.5c-6 0-10-4.5-10-10.5V38c0-8.5 4.5-14.5 12.5-18z"
        fill="#e4f5ff"
        {...LINE}
      />
      {slots.map((s, i) =>
        i < count ? (
          <path key={i} d={starPath(s.x, s.y, 7.5, 3.4)} fill="#ffc93a" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        ) : (
          <circle key={i} cx={s.x} cy={s.y} r={4} fill="none" stroke="#a9c4dc" strokeWidth={2} strokeDasharray="3 3" />
        )
      )}
      <path d="M17 40v20" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" opacity={0.9} />
    </Svg>
  );
}

/** 爸媽的回信 */
export function EnvelopeArt() {
  return (
    <Svg>
      <rect x="5" y="12" width="38" height="27" rx="3.5" fill="#fff" {...LINE} />
      <path d="M5.8 14.5 24 28l18.2-13.5" fill="none" {...LINE} />
      <Heart x={24} y={29} scale={0.26} fill="#ef4a4f" />
    </Svg>
  );
}

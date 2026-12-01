// 6 種心情花（原創 SVG）。每朵花中間是一張米白色的臉，花瓣形狀和顏色對應情緒：
// 開心＝向日葵、平靜＝圓瓣小花、難過＝垂頭的藍花、生氣＝尖瓣紅花、害怕＝發抖的紫花、擔心＝橘色長瓣花。
// 預設只畫花頭（48×48）；stem 加上莖和葉子（48×72），種在花園裡用。
import type { ReactNode } from "react";
import type { MoodKind } from "../../types";
import { moodInfo } from "../../content/moods";

const INK = "#1b2d57";
const FACE = "#fff7e8";
const BLUSH = "#ff9d9d";

function ring(count: number, draw: (angle: number, i: number) => ReactNode): ReactNode[] {
  return Array.from({ length: count }, (_, i) => draw((360 / count) * i, i));
}

/** 中心在 (24,24) 的多角星，給生氣的尖瓣用 */
function spikyPath(points: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / points) * i - Math.PI / 2;
    pts.push(`${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

function Petals({ mood }: { mood: MoodKind }) {
  const { color, deep } = moodInfo(mood);
  const common = { fill: color, stroke: deep, strokeWidth: 2, strokeLinejoin: "round" as const };
  switch (mood) {
    case "開心":
      return (
        <>
          {ring(12, (a) => (
            <path key={a} d="M24 24C19.8 17 20.4 9.4 24 4 27.6 9.4 28.2 17 24 24z" transform={`rotate(${a} 24 24)`} {...common} />
          ))}
        </>
      );
    case "平靜":
      return (
        <>
          {ring(5, (a) => {
            const rad = (a * Math.PI) / 180;
            return <circle key={a} cx={24 + 11.4 * Math.sin(rad)} cy={24 - 11.4 * Math.cos(rad)} r="8.2" {...common} strokeWidth={2.2} />;
          })}
        </>
      );
    case "難過":
      return (
        <>
          {ring(6, (a) => (
            <ellipse key={a} cx="24" cy="13.4" rx="6.4" ry="8.6" transform={`rotate(${a + 30} 24 24)`} {...common} />
          ))}
        </>
      );
    case "生氣":
      return <path d={spikyPath(10, 21.5, 14)} {...common} strokeWidth={2.2} />;
    case "害怕":
      return (
        <>
          {ring(9, (a) => {
            const rad = (a * Math.PI) / 180;
            return <circle key={a} cx={24 + 13 * Math.sin(rad)} cy={24 - 13 * Math.cos(rad)} r="6.3" {...common} />;
          })}
        </>
      );
    case "擔心":
      return (
        <>
          {ring(8, (a) => (
            <ellipse key={a} cx="24" cy="12.6" rx="5.1" ry="8.8" transform={`rotate(${a + 22.5} 24 24)`} {...common} />
          ))}
        </>
      );
  }
}

const eyeDot = (cx: number, cy: number, r = 1.45) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill={INK} />
    <circle cx={cx + 0.5} cy={cy - 0.6} r={r * 0.36} fill="#fff" />
  </>
);

const stroke = { fill: "none", stroke: INK, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Face({ mood }: { mood: MoodKind }) {
  switch (mood) {
    case "開心":
      return (
        <>
          {eyeDot(20.2, 22.6, 1.6)}
          {eyeDot(27.8, 22.6, 1.6)}
          <path d="M19.6 26.1Q24 32.6 28.4 26.1z" fill={INK} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M21.9 29.4Q24 27.7 26.1 29.4 24 31.1 21.9 29.4z" fill="#ff7f8f" />
          <ellipse cx="16.9" cy="26.6" rx="1.9" ry="1.15" fill={BLUSH} opacity=".85" />
          <ellipse cx="31.1" cy="26.6" rx="1.9" ry="1.15" fill={BLUSH} opacity=".85" />
        </>
      );
    case "平靜":
      return (
        <>
          <path d="M18.4 23Q20.2 25.1 22 23" {...stroke} strokeWidth={1.9} />
          <path d="M26 23Q27.8 25.1 29.6 23" {...stroke} strokeWidth={1.9} />
          <path d="M21.4 27.3Q24 29.6 26.6 27.3" {...stroke} strokeWidth={1.9} />
          <ellipse cx="17" cy="26.4" rx="1.8" ry="1.1" fill={BLUSH} opacity=".7" />
          <ellipse cx="31" cy="26.4" rx="1.8" ry="1.1" fill={BLUSH} opacity=".7" />
        </>
      );
    case "難過":
      return (
        <>
          <path d="M17.9 20.2L21.6 18.8M26.4 18.8L30.1 20.2" {...stroke} strokeWidth={1.7} />
          {eyeDot(20.2, 23.2)}
          {eyeDot(27.8, 23.2)}
          <path d="M20.9 29Q24 26.4 27.1 29" {...stroke} strokeWidth={1.9} />
          <path d="M18.1 25.3C16.6 27.6 16.9 28.9 18.1 28.9S19.6 27.6 18.1 25.3z" fill="#9ed8ff" stroke="#1b5a92" strokeWidth={1.1} />
        </>
      );
    case "生氣":
      return (
        <>
          <path d="M17.8 19.4L21.8 21.3M26.2 21.3L30.2 19.4" {...stroke} strokeWidth={2.2} />
          {eyeDot(20.3, 23.9)}
          {eyeDot(27.7, 23.9)}
          <path d="M20.7 29.3Q24 26.5 27.3 29.3" {...stroke} strokeWidth={2.1} />
          <ellipse cx="16.9" cy="26.8" rx="1.8" ry="1.1" fill="#ff6b6b" opacity=".55" />
          <ellipse cx="31.1" cy="26.8" rx="1.8" ry="1.1" fill="#ff6b6b" opacity=".55" />
        </>
      );
    case "害怕":
      return (
        <>
          <path d="M18.2 18.9Q20.1 17.5 22 18.6M26 18.6Q27.9 17.5 29.8 18.9" {...stroke} strokeWidth={1.6} />
          <circle cx="20.2" cy="22.8" r="2.5" fill="#fff" stroke={INK} strokeWidth={1.5} />
          <circle cx="27.8" cy="22.8" r="2.5" fill="#fff" stroke={INK} strokeWidth={1.5} />
          <circle cx="20.2" cy="23.2" r="1.05" fill={INK} />
          <circle cx="27.8" cy="23.2" r="1.05" fill={INK} />
          <path d="M20.8 28.7q.8-1 1.6 0t1.6 0 1.6 0 1.6 0" {...stroke} strokeWidth={1.6} />
          <path d="M31.6 16.4C30.4 18.2 30.6 19.4 31.6 19.4S32.8 18.2 31.6 16.4z" fill="#cdeaff" stroke="#4636b0" strokeWidth={1} />
        </>
      );
    case "擔心":
      return (
        <>
          <path d="M18.1 20.4L21.5 19.3M26.5 19.3L29.9 20.4" {...stroke} strokeWidth={1.7} />
          {eyeDot(20.2, 23.4)}
          {eyeDot(27.8, 23.4)}
          <path d="M20.6 28.5l1.7-1.1 1.7 1.1 1.7-1.1 1.7 1.1" {...stroke} strokeWidth={1.6} />
        </>
      );
  }
}

function Head({ mood }: { mood: MoodKind }) {
  // 難過的花微微垂著頭
  const tilt = mood === "難過" ? "rotate(-10 24 24)" : undefined;
  return (
    <g transform={tilt}>
      <Petals mood={mood} />
      <circle cx="24" cy="24" r="11" fill={FACE} stroke={INK} strokeWidth={2.4} />
      <Face mood={mood} />
    </g>
  );
}

export function MoodFlower({ mood, stem = false, className }: { mood: MoodKind; stem?: boolean; className?: string }) {
  if (!stem) {
    return (
      <svg className={className} viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true" focusable="false">
        <Head mood={mood} />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 48 72" width="100%" height="100%" aria-hidden="true" focusable="false">
      <path d="M24 32C23 44 25.5 56 24 72" fill="none" stroke="#1f7a45" strokeWidth={5} strokeLinecap="round" />
      <path d="M24 32C23 44 25.5 56 24 72" fill="none" stroke="#4cbf72" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M23.6 50C17 50.5 12.8 46.6 11.8 42.6 17.6 42.2 21.8 45 23.6 50z" fill="#5cc97f" stroke="#1f7a45" strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M24.4 58.5C31 58.6 35 54.6 36 50.8 30.2 50.4 26.2 53.4 24.4 58.5z" fill="#5cc97f" stroke="#1f7a45" strokeWidth={1.8} strokeLinejoin="round" />
      <Head mood={mood} />
    </svg>
  );
}

/** 還沒長出花的小芽（跳過打卡後的提示、花園今天還沒種的格子） */
export function MoodSprout({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true" focusable="false">
      <path d="M24 42V26" fill="none" stroke="#1f7a45" strokeWidth={4.6} strokeLinecap="round" />
      <path d="M24 42V26" fill="none" stroke="#4cbf72" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M24 29C17.5 29.5 12.6 25 12 18.6 18.8 18.4 23.4 22.6 24 29z" fill="#5cc97f" stroke="#1f7a45" strokeWidth={2} strokeLinejoin="round" />
      <path d="M24 26.5C30 26.6 35 22.6 35.8 16.4 29.4 16.2 24.6 20.4 24 26.5z" fill="#7fdb98" stroke="#1f7a45" strokeWidth={2} strokeLinejoin="round" />
      <path d="M14.6 21.4c1.2-.4 2.6-.3 3.8.2" fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

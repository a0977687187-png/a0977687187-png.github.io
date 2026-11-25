// 戰鬥背景：草原／城市／火山三種原創場景（說明書 3.3.2：CSS 漸層＋簡單 SVG 景物）。
// viewBox 400×300，地面高度約 y=242，用 xMidYMax slice 讓角色永遠站在地面上。
import { useId } from "react";
import type { BattleTheme } from "../../content/battleThemes";

function Meadow({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a95dc" />
          <stop offset=".62" stopColor="#7cc4ef" />
          <stop offset="1" stopColor="#c8eefb" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-sky)`} />
      <circle cx="318" cy="70" r="42" fill="#fff6c2" opacity=".35" />
      <circle cx="318" cy="70" r="27" fill="#ffe071" />
      <g className="bd-drift" fill="#fff">
        <path d="M44 96a13 13 0 0 1 24-6 15 15 0 0 1 27 6 10 10 0 0 1 0 20H44a10 10 0 0 1 0-20z" />
        <path d="M214 58a9 9 0 0 1 17-4 11 11 0 0 1 19 4 7 7 0 0 1 0 14h-36a7 7 0 0 1 0-14z" opacity=".9" />
      </g>
      <path d="M0 190c46-28 92-32 140-16s92-20 140-22 86 18 120 12v136H0z" fill="#a6dccb" />
      <path d="M0 210c60-24 120-16 170-6s100-20 160-18c35 1 55 9 70 12v102H0z" fill="#7dc96a" />
      <g>
        <rect x="70" y="186" width="5" height="16" rx="2" fill="#7a4a28" />
        <circle cx="72.5" cy="181" r="13" fill="#4fae4a" />
        <circle cx="68" cy="177" r="5" fill="#6cc95f" />
        <rect x="318" y="182" width="4" height="13" rx="2" fill="#7a4a28" />
        <circle cx="320" cy="178" r="10" fill="#45a043" />
      </g>
      <path d="M0 222c70-14 140-18 200-18s130 4 200 18v78H0z" fill="#62b545" />
      <ellipse cx="200" cy="248" rx="176" ry="24" fill="#d6a964" />
      <ellipse cx="200" cy="244" rx="176" ry="24" fill="#f3d69d" />
      <ellipse cx="200" cy="244" rx="152" ry="16" fill="none" stroke="#e2bb77" strokeWidth="2.5" />
      <path d="M0 276c100-12 300-12 400 0v24H0z" fill="#55a83d" />
      <g>
        <circle cx="6" cy="238" r="24" fill="#3f9a3c" />
        <circle cx="26" cy="256" r="16" fill="#4fae4a" />
        <circle cx="396" cy="236" r="24" fill="#3f9a3c" />
        <circle cx="376" cy="256" r="15" fill="#4fae4a" />
      </g>
      <path
        d="M112 286l3-8 3 8M120 288l2.5-6 2.5 6M276 285l3-8 3 8M284 288l2.5-6 2.5 6"
        stroke="#3f8f37"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </>
  );
}

// 城市夜景的大樓：[x, 寬, 頂端 y]
const FAR_TOWERS: Array<[number, number, number]> = [
  [0, 34, 150],
  [30, 26, 128],
  [60, 38, 160],
  [104, 30, 116],
  [140, 44, 146],
  [196, 28, 124],
  [228, 40, 156],
  [272, 30, 112],
  [306, 42, 140],
  [352, 48, 122],
];
const NEAR_TOWERS: Array<[number, number, number]> = [
  [-4, 56, 168],
  [56, 40, 186],
  [104, 52, 160],
  [250, 50, 176],
  [306, 44, 154],
  [356, 50, 182],
];

function City({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c2a6b" />
          <stop offset=".5" stopColor="#7b4aa0" />
          <stop offset=".8" stopColor="#ff9a6b" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-sky)`} />
      <g fill="#fff">
        <circle cx="40" cy="30" r="1.6" />
        <circle cx="96" cy="58" r="1.2" />
        <circle cx="160" cy="24" r="1.8" />
        <circle cx="236" cy="48" r="1.3" />
        <circle cx="300" cy="22" r="1.6" />
        <circle cx="362" cy="62" r="1.2" />
      </g>
      <circle cx="200" cy="168" r="48" fill="#ffcf7a" opacity=".9" />
      <g fill="#5b4a9a">
        {FAR_TOWERS.map(([x, w, top]) => (
          <rect key={x} x={x} y={top} width={w} height={232 - top} />
        ))}
      </g>
      {NEAR_TOWERS.map(([x, w, top]) => (
        <g key={x}>
          <rect x={x} y={top} width={w} height={232 - top} fill="#352f6e" />
          {Array.from({ length: Math.floor((226 - top) / 16) }, (_, row) =>
            [0, 1].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={x + 9 + col * (w / 2 - 4)}
                y={top + 10 + row * 16}
                width="8"
                height="7"
                rx="1"
                fill={(row + col + x) % 3 === 0 ? "#8a7fc0" : "#ffd66b"}
              />
            )),
          )}
        </g>
      ))}
      <rect y="226" width="400" height="12" fill="#4b4f80" />
      <rect y="236" width="400" height="64" fill="#3a3d66" />
      <ellipse cx="200" cy="246" rx="170" ry="20" fill="#4f5390" />
      <path d="M8 278h44M92 278h44M176 278h44M260 278h44M344 278h44" stroke="#ffd66b" strokeWidth="4" strokeLinecap="round" />
      <g>
        <rect x="22" y="160" width="4" height="70" fill="#22244a" />
        <circle cx="24" cy="158" r="9" fill="#ffe9a8" opacity=".35" />
        <circle cx="24" cy="158" r="5" fill="#ffe9a8" />
        <rect x="374" y="160" width="4" height="70" fill="#22244a" />
        <circle cx="376" cy="158" r="9" fill="#ffe9a8" opacity=".35" />
        <circle cx="376" cy="158" r="5" fill="#ffe9a8" />
      </g>
    </>
  );
}

function Volcano({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b1426" />
          <stop offset=".55" stopColor="#a8392f" />
          <stop offset=".85" stopColor="#ff8f4a" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#ffd36b" stopOpacity=".9" />
          <stop offset="1" stopColor="#ff6b2a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-sky)`} />
      <g className="bd-drift" fill="#6d4b55" opacity=".75">
        <circle cx="262" cy="64" r="18" />
        <circle cx="284" cy="48" r="22" />
        <circle cx="306" cy="66" r="16" />
        <circle cx="250" cy="34" r="12" />
      </g>
      <circle cx="276" cy="96" r="54" fill={`url(#${id}-glow)`} />
      <path d="M0 200c40-20 80-26 120-14s60-8 80-6v120H0z" fill="#5a2730" />
      <path d="M150 232 248 96h56l96 124v12z" fill="#3e2228" />
      <path d="M248 96h56l-8 12h-40z" fill="#ff6b2a" />
      <path
        d="M262 106c-4 22-16 40-30 62s-22 38-26 62h14c4-22 12-38 26-60s20-38 22-64zM292 106c6 20 18 36 28 54s14 34 16 56h-12c-2-20-8-34-18-52s-18-34-20-58z"
        fill="#ff6b2a"
      />
      <path d="M266 108c-3 16-10 30-20 46M290 110c4 16 12 28 20 42" stroke="#ffc04a" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M0 214c70-12 140-16 200-16s130 4 200 16v86H0z" fill="#4a2a2a" />
      <ellipse cx="200" cy="248" rx="174" ry="24" fill="#5d3029" />
      <ellipse cx="200" cy="244" rx="174" ry="24" fill="#7d463a" />
      <path
        d="M40 270l18-6 10 8 20-5M300 266l16 5 12-7 22 6M150 286l14-4 10 5"
        stroke="#ff7b2e"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <g className="bd-embers" fill="#ffb347">
        <circle cx="60" cy="200" r="2.4" />
        <circle cx="132" cy="176" r="1.8" />
        <circle cx="210" cy="190" r="2.2" />
        <circle cx="338" cy="182" r="2" />
        <circle cx="378" cy="206" r="1.6" />
      </g>
      <g fill="#2e1a1e">
        <path d="M0 252l14-20 18 6 10 22H0z" />
        <path d="M400 250l-16-18-16 8-8 22h40z" />
      </g>
    </>
  );
}

export function BattleBackdrop({ theme }: { theme: BattleTheme }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      className="battle-backdrop"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      {theme === "city" ? <City id={id} /> : theme === "volcano" ? <Volcano id={id} /> : <Meadow id={id} />}
    </svg>
  );
}

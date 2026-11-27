// 產生 App 圖示：柚子吉祥物（公司版 MascotYuzu 的畫法）放在天空藍底上。
// 用法：npm install --no-save sharp && node icon-src/make-icons.mjs
// 輸出：icon-src/app-icon.svg、public/favicon.svg、public/icons/*.png
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const INK = "#1b2d57";

// 吉祥物本體（viewBox 0 0 160 170），和 src/content/avatarRegistry.tsx 的 MascotYuzu 一致
const MASCOT = `
  <path d="M46 92c-16 18-18 48-6 64 20-8 60-8 80 0 12-16 10-46-6-64z" fill="#ef4a4f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <ellipse cx="64" cy="152" rx="13" ry="7.5" fill="#8a4b2a" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="96" cy="152" rx="13" ry="7.5" fill="#8a4b2a" stroke="${INK}" stroke-width="3"/>
  <path d="M33 108q-12-2-13-13" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M33 108q-12-2-13-13" stroke="#ffb02e" stroke-width="6" stroke-linecap="round" fill="none"/>
  <rect x="142" y="48" width="8" height="38" rx="3" fill="#eef3f8" stroke="${INK}" stroke-width="3"/>
  <rect x="136" y="84" width="20" height="6" rx="3" fill="#ffc93a" stroke="${INK}" stroke-width="3"/>
  <rect x="143" y="90" width="6" height="10" rx="1.5" fill="#b8733a" stroke="${INK}" stroke-width="2.5"/>
  <path d="M127 108q11-4 18-11" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M127 108q11-4 18-11" stroke="#ffb02e" stroke-width="6" stroke-linecap="round" fill="none"/>
  <circle cx="80" cy="98" r="52" fill="url(#peel)" stroke="${INK}" stroke-width="3.5"/>
  <g fill="#f29a12" opacity=".45">
    <circle cx="52" cy="70" r="2"/><circle cx="112" cy="66" r="2"/><circle cx="120" cy="104" r="2"/>
    <circle cx="44" cy="96" r="2"/><circle cx="70" cy="136" r="2"/><circle cx="100" cy="134" r="2"/>
  </g>
  <path d="M46 72c6-12 16-19 28-21" stroke="#fff6cf" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>
  <path d="M80 48c0-6 2-10 5-13" stroke="#6b4a1f" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M82 41c-12-12-26-8-28 0 10 6 22 6 28 0z" fill="#5fb444" stroke="#2f6e2c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M84 39c8-12 22-12 26-6-8 10-20 12-26 6z" fill="#74c459" stroke="#2f6e2c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M33 82c26-13 68-13 94 0" stroke="#ef4a4f" stroke-width="9" stroke-linecap="round" fill="none"/>
  <path d="M124 80l13-8M124 83l15 3" stroke="#ef4a4f" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="64" cy="101" rx="11" ry="12.5" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="96" cy="101" rx="11" ry="12.5" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <circle cx="65" cy="103" r="6.5" fill="${INK}"/><circle cx="95" cy="103" r="6.5" fill="${INK}"/>
  <circle cx="62.5" cy="100" r="2.4" fill="#fff"/><circle cx="92.5" cy="100" r="2.4" fill="#fff"/>
  <ellipse cx="49" cy="118" rx="8" ry="5" fill="#ff8a6a" opacity=".6"/>
  <ellipse cx="111" cy="118" rx="8" ry="5" fill="#ff8a6a" opacity=".6"/>
  <path d="M70 117q10 13 20 0z" fill="#c9333b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

/** scale：吉祥物放大倍數；maskable 版要留更多邊（Android 會把圖示裁成圓形或圓角方形） */
function iconSvg(scale) {
  // 吉祥物含木劍的視覺中心約在 (88, 100)
  const tx = 256 - 88 * scale;
  const ty = 262 - 100 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a95dc"/>
      <stop offset=".6" stop-color="#5fb0ea"/>
      <stop offset="1" stop-color="#aee0f7"/>
    </linearGradient>
    <radialGradient id="peel" cx=".38" cy=".32" r=".75">
      <stop offset="0" stop-color="#ffec9a"/>
      <stop offset=".55" stop-color="#ffc93a"/>
      <stop offset="1" stop-color="#f5a11c"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#sky)"/>
  <ellipse cx="110" cy="560" rx="270" ry="150" fill="#7ccf6a"/>
  <ellipse cx="430" cy="575" rx="280" ry="160" fill="#5fbb57"/>
  <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${scale})">${MASCOT}
  </g>
</svg>`;
}

// 資料夾名稱有中文，要用 fileURLToPath 轉，不能直接拿 URL 的 pathname（會變成 %E5%AE%B6…）
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const anySvg = iconSvg(2.35);
const maskableSvg = iconSvg(1.85);

fs.writeFileSync(path.join(root, "icon-src", "app-icon.svg"), anySvg);
fs.writeFileSync(path.join(root, "public", "favicon.svg"), anySvg);
fs.mkdirSync(path.join(root, "public", "icons"), { recursive: true });

const outputs = [
  ["icon-192.png", anySvg, 192],
  ["icon-512.png", anySvg, 512],
  ["icon-maskable-512.png", maskableSvg, 512],
  ["apple-touch-icon.png", anySvg, 180],
  ["favicon-32.png", anySvg, 32],
];
for (const [name, svg, size] of outputs) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(root, "public", "icons", name));
  console.log("wrote", name, size);
}

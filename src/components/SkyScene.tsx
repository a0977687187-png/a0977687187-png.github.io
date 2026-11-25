// 首頁天空場景：純裝飾的原創插畫（太陽、雲、熱氣球、山丘、帳篷、樹、沙地擂台）。
// 山丘用 xMidYMax slice 對齊底部，不同螢幕寬度下擂台都落在怪獸腳下。

function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 52" aria-hidden="true" focusable="false">
      <g fill="#fff">
        <circle cx="32" cy="32" r="15" />
        <circle cx="55" cy="23" r="19" />
        <circle cx="80" cy="31" r="15" />
        <rect x="18" y="30" width="78" height="17" rx="8.5" />
      </g>
      <path d="M24 44h68" stroke="#dbeefa" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function Balloon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 40 62" aria-hidden="true" focusable="false">
      <path d="M20 2C8 2 2 11 2 20c0 11 10 18 14 24h8c4-6 14-13 14-24C38 11 32 2 20 2z" fill="#3cbfae" />
      <path d="M20 2c-6 4-8 12-8 18 0 10 3 18 5 24h6c2-6 5-14 5-24 0-6-2-14-8-18z" fill="#fff" />
      <path d="M20 2c-2 6-2.5 12-2.5 18 0 10 1 18 1.5 24h2c.5-6 1.5-14 1.5-24 0-6-.5-12-2.5-18z" fill="#3cbfae" />
      <path d="M16 44l1.5 7M24 44l-1.5 7" stroke="#1b2d57" strokeWidth="1.2" />
      <rect x="15" y="50" width="10" height="8" rx="1.5" fill="#b8733a" />
    </svg>
  );
}

export function SkyScene() {
  return (
    <div className="sky-scene" aria-hidden="true">
      <svg className="sky-sun" viewBox="0 0 100 100" focusable="false">
        <circle cx="50" cy="50" r="48" fill="#fff6c2" opacity=".35" />
        <circle cx="50" cy="50" r="36" fill="#fff1a8" opacity=".55" />
        <circle cx="50" cy="50" r="26" fill="#ffe071" />
      </svg>
      <Cloud className="sky-cloud c1" />
      <Cloud className="sky-cloud c2" />
      <Cloud className="sky-cloud c3" />
      <Balloon className="sky-balloon" />

      <svg className="sky-hills" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" focusable="false">
        {/* 遠山 */}
        <path d="M0 92C40 62 80 58 120 76s70-14 120-20 90 26 160 14v130H0z" fill="#a6dccb" />
        {/* 中景山丘 */}
        <path d="M0 112c60-26 120-16 170-6s100-22 160-20c35 1 55 10 70 14v100H0z" fill="#7dc96a" />
        {/* 中景的樹 */}
        <g>
          <rect x="56" y="88" width="5" height="14" rx="2" fill="#7a4a28" />
          <circle cx="58.5" cy="84" r="12" fill="#4fae4a" />
          <circle cx="54" cy="80" r="5" fill="#6cc95f" />
          <rect x="88" y="92" width="4" height="11" rx="2" fill="#7a4a28" />
          <circle cx="90" cy="89" r="9" fill="#45a043" />
        </g>
        {/* 遠方帳篷與旗子 */}
        <g>
          <path d="M300 55v-11" stroke="#1b2d57" strokeWidth="1.6" />
          <path d="M300 44l11 3.5-11 3.5z" fill="#ffb72b" />
          <path d="M284 76q16-24 32 0z" fill="#ef4a4f" />
          <path d="M300 53l-6 23h12z" fill="#fff" />
          <rect x="287" y="75" width="26" height="13" fill="#fff" />
          <path d="M287 75h5v13h-5zM297.5 75h5v13h-5zM308 75h5v13h-5z" fill="#ef4a4f" opacity=".85" />
          <path d="M296 88v-7q4-4 8 0v7z" fill="#b62c36" />
        </g>
        {/* 前景草地 */}
        <path d="M0 128c70-26 140-32 200-30s130 6 200 28v74H0z" fill="#62b545" />
        <path d="M0 162c100-14 300-14 400 0v38H0z" fill="#55a83d" />
        {/* 沙地擂台 */}
        <ellipse cx="200" cy="116" rx="94" ry="18" fill="#d6a964" />
        <ellipse cx="200" cy="112" rx="94" ry="18" fill="#f3d69d" />
        <ellipse cx="200" cy="112" rx="78" ry="12.5" fill="none" stroke="#e2bb77" strokeWidth="2.5" />
        {/* 前景樹叢 */}
        <g>
          <circle cx="18" cy="132" r="26" fill="#3f9a3c" />
          <circle cx="44" cy="146" r="20" fill="#4fae4a" />
          <circle cx="10" cy="112" r="16" fill="#4fae4a" />
          <circle cx="388" cy="134" r="26" fill="#3f9a3c" />
          <circle cx="362" cy="148" r="18" fill="#4fae4a" />
          <circle cx="398" cy="110" r="14" fill="#4fae4a" />
        </g>
        {/* 草叢小點綴 */}
        <path
          d="M120 150l3-8 3 8M128 152l2.5-6 2.5 6M272 148l3-8 3 8M280 151l2.5-6 2.5 6"
          stroke="#3f8f37"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

// 慶祝用彩帶（得點慶祝、擊倒怪獸共用）。位置固定，每次畫面都一樣，不用亂數。
const PIECES = [
  { left: "6%", color: "#ffc93a", delay: "0s", duration: "2.6s" },
  { left: "14%", color: "#ef4a4f", delay: "0.5s", duration: "3.1s" },
  { left: "23%", color: "#33c08f", delay: "0.2s", duration: "2.8s" },
  { left: "31%", color: "#7c6cf2", delay: "0.9s", duration: "3.3s" },
  { left: "40%", color: "#5ab4f0", delay: "0.35s", duration: "2.7s" },
  { left: "49%", color: "#ffc93a", delay: "1.1s", duration: "3s" },
  { left: "58%", color: "#ef4a4f", delay: "0.15s", duration: "2.9s" },
  { left: "66%", color: "#33c08f", delay: "0.7s", duration: "3.2s" },
  { left: "75%", color: "#7c6cf2", delay: "0.45s", duration: "2.6s" },
  { left: "83%", color: "#5ab4f0", delay: "1s", duration: "3.1s" },
  { left: "91%", color: "#ffc93a", delay: "0.25s", duration: "2.8s" },
];

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((c) => (
        <span
          key={c.left}
          style={{ left: c.left, background: c.color, animationDelay: c.delay, animationDuration: c.duration }}
        />
      ))}
    </div>
  );
}

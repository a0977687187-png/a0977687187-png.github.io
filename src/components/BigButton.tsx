import type { CSSProperties, ReactNode } from "react";

interface BigButtonProps {
  icon: ReactNode;
  label: string;
  caption?: string;
  tone?: string; // 圓形徽章底色
  onClick: () => void;
  disabled?: boolean;
}

// 冒險選單卡片：上方圓形插畫徽章、下方名稱與一句說明，按下會往下沉。
export function BigButton({ icon, label, caption, tone, onClick, disabled }: BigButtonProps) {
  const style = tone ? ({ "--tone": tone } as CSSProperties) : undefined;
  return (
    <button className="big-button" onClick={onClick} disabled={disabled} style={style}>
      <span className="badge-circle" aria-hidden="true">
        {icon}
      </span>
      <span className="big-button-label">{label}</span>
      {caption && <span className="big-button-caption">{caption}</span>}
    </button>
  );
}

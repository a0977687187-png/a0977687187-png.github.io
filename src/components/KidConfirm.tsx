// 孩子端確認框共用的小元件（英雄商店、獎品兌換都會用到）
import { useEffect, useState, type ReactNode } from "react";
import { ScrollIcon } from "./GameIcons";

/** 確認框打開後，確定鍵要等一下才能按：連點兩下時第二下不會直接按到「確定」 */
const ARM_DELAY_MS = 600;

export function ArmedButton({
  className,
  onClick,
  disabled,
  children,
}: {
  className: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setArmed(true), ARM_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <button className={`${className}${armed ? "" : " is-arming"}`} onClick={onClick} disabled={disabled || !armed}>
      {children}
    </button>
  );
}

/** 「價格／你有／用完剩」三格算式，讓孩子練習存點數 */
export function PriceMath({ price, points, verb }: { price: number; points: number; verb: string }) {
  const short = Math.max(0, price - points);
  return (
    <div className="price-math">
      <span className="price-cell">
        <small>{verb}</small>
        <b className="num">{price}</b>點
      </span>
      <span className="price-cell">
        <small>你有</small>
        <b className={`num${short > 0 ? " short" : ""}`}>{points}</b>點
      </span>
      <span className="price-cell">
        <small>{short > 0 ? "還差" : "用完剩"}</small>
        <b className={`num${short > 0 ? " short" : " left"}`}>{short > 0 ? short : points - price}</b>點
      </span>
    </div>
  );
}

export function NeedMore({ short, onTasks }: { short: number; onTasks: () => void }) {
  return (
    <div className="need-more" role="status">
      <span>
        還差 <b className="num">{short}</b> 點，去完成任務存點數吧！
      </span>
      <button className="need-more-btn" onClick={onTasks}>
        <ScrollIcon />
        看我的任務
      </button>
    </div>
  );
}

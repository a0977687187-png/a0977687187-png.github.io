import { useEffect } from "react";
import { useAppData } from "../../state/AppDataContext";
import { CoinIcon, StarIcon } from "../../components/GameIcons";
import { Confetti } from "../../components/Confetti";

export function PointsCelebration() {
  const { celebration, clearCelebration, selectedChildId } = useAppData();

  const show = !!celebration && celebration.childId === selectedChildId;

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => clearCelebration(), 3200);
    return () => clearTimeout(timer);
  }, [show, clearCelebration]);

  if (!show || !celebration) return null;

  return (
    <div className="celebration-overlay" onClick={clearCelebration} role="status">
      <div className="celebration-rays" aria-hidden="true" />
      <Confetti />
      <div className="celebration-card">
        <div className="celebration-icon">{celebration.points > 0 ? <CoinIcon /> : <StarIcon />}</div>
        <div className="celebration-title">因為你【{celebration.title}】</div>
        {celebration.points > 0 ? (
          <div className="celebration-points">
            獲得 <span className="num">+{celebration.points}</span> 點！
          </div>
        ) : (
          <div className="celebration-points">太棒了！</div>
        )}
        <div className="celebration-quote">{celebration.encouragement}</div>
        <div className="celebration-hint">點一下繼續</div>
      </div>
    </div>
  );
}

import { useEffect, useState, type CSSProperties } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { PinPad } from "../../components/PinPad";
import { useParentAuth } from "../../state/ParentAuthContext";
import { BackIcon, LockIcon } from "../../components/GameIcons";

export function PinGate() {
  const { isUnlocked, tryUnlock, attemptsLeft, lockedUntil } = useParentAuth();
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState("");
  const [, setTick] = useState(0);
  const navigate = useNavigate();

  const isLocked = !!lockedUntil && Date.now() < lockedUntil;

  // 鎖定期間每秒重畫一次：倒數秒數會動，時間到自動恢復可以輸入
  useEffect(() => {
    if (!isLocked) return;
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [isLocked]);

  if (isUnlocked) {
    return <Outlet />;
  }

  function handleComplete(value: string) {
    const ok = tryUnlock(value);
    if (!ok) {
      const remaining = attemptsLeft - 1;
      setError(remaining > 0 ? `PIN 不正確，還可以再試 ${remaining} 次` : "");
      setPinInput("");
    }
  }

  const lockSeconds = isLocked ? Math.max(1, Math.ceil((lockedUntil! - Date.now()) / 1000)) : 0;

  return (
    <div className="pin-screen">
      <div className="splash-stars" aria-hidden="true" />
      <span className="badge-circle xl" style={{ "--tone": "#7c6cf2" } as CSSProperties} aria-hidden="true">
        <LockIcon />
      </span>
      <h1 className="game-title">家長模式</h1>
      <p className="pin-hint">請輸入 4 位數 PIN 碼</p>
      {isLocked ? (
        <p className="pin-error" role="alert">
          PIN 錯誤次數過多，請 {lockSeconds} 秒後再試
        </p>
      ) : (
        <>
          <PinPad value={pinInput} onChange={setPinInput} onComplete={handleComplete} />
          {error && (
            <p className="pin-error" role="alert">
              {error}
            </p>
          )}
        </>
      )}
      <button className="link-btn pin-back" onClick={() => navigate("/")}>
        <BackIcon />
        返回孩子模式
      </button>
    </div>
  );
}

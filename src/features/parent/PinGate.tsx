import { useState, type CSSProperties } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { PinPad } from "../../components/PinPad";
import { useParentAuth } from "../../state/ParentAuthContext";
import { BackIcon, LockIcon } from "../../components/GameIcons";

export function PinGate() {
  const { isUnlocked, tryUnlock, attemptsLeft, lockedUntil } = useParentAuth();
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (isUnlocked) {
    return <Outlet />;
  }

  function handleComplete(value: string) {
    const ok = tryUnlock(value);
    if (!ok) {
      const remaining = Math.ceil(((lockedUntil ?? 0) - Date.now()) / 1000);
      if (lockedUntil && Date.now() < lockedUntil) {
        setError(`PIN 錯誤次數過多，請 ${remaining} 秒後再試`);
      } else {
        setError(`PIN 不正確，還可以再試 ${attemptsLeft - 1} 次`);
      }
      setPinInput("");
    }
  }

  const isLocked = !!lockedUntil && Date.now() < lockedUntil;

  return (
    <div className="pin-screen">
      <div className="splash-stars" aria-hidden="true" />
      <span className="badge-circle xl" style={{ "--tone": "#7c6cf2" } as CSSProperties} aria-hidden="true">
        <LockIcon />
      </span>
      <h1 className="game-title">家長模式</h1>
      <p className="pin-hint">請輸入 4 位數 PIN 碼</p>
      {!isLocked && <PinPad value={pinInput} onChange={setPinInput} onComplete={handleComplete} />}
      {error && (
        <p className="pin-error" role="alert">
          {error}
        </p>
      )}
      <button className="link-btn pin-back" onClick={() => navigate("/")}>
        <BackIcon />
        返回孩子模式
      </button>
    </div>
  );
}

// 跨裝置同步的入口：只有同步版（建置時帶了 Firebase 環境變數）才會出現。
// 給朋友的本機版 SYNC_BUILD_ENABLED 是 false，直接放行，完全不會連雲端。
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { SYNC_BUILD_ENABLED } from "../../db/firebaseConfig";
import {
  generateHouseholdCode,
  getStoredHouseholdCode,
  setStoredHouseholdCode,
  ensureFirebaseAuthReady,
} from "../../db/syncSession";
import { householdExists } from "../../db/firestoreBackend";
import { CloudSyncIcon } from "../../components/GameIcons";
import { AvatarIcon } from "../../content/avatarRegistry";

const CODE_LENGTH = 6;

export function SyncGate({ children }: { children: ReactNode }) {
  const [code, setCode] = useState<string | null>(() => (SYNC_BUILD_ENABLED ? getStoredHouseholdCode() : "local"));

  if (!SYNC_BUILD_ENABLED) return <>{children}</>;
  if (code) return <AuthWait>{children}</AuthWait>;
  return <HouseholdSetup onReady={setCode} />;
}

function HouseholdSetup({ onReady }: { onReady: (code: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [joinInput, setJoinInput] = useState("");
  // 打的代碼雲端上沒有資料時，先問一次要不要用它建立新家庭（多半是打錯字）
  const [confirmNew, setConfirmNew] = useState<string | null>(null);

  function finish(newCode: string) {
    setStoredHouseholdCode(newCode);
    onReady(newCode);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError("連線失敗，請確認網路後再試一次");
    } finally {
      setBusy(false);
    }
  }

  const handleCreate = () =>
    run(async () => {
      await ensureFirebaseAuthReady();
      let newCode = generateHouseholdCode();
      // 代碼有 10 億種組合，撞號機率極低，保險起見還是檢查一下
      while (await householdExists(newCode)) newCode = generateHouseholdCode();
      finish(newCode);
    });

  const handleJoin = () => {
    const trimmed = joinInput.trim().toUpperCase();
    if (trimmed.length !== CODE_LENGTH) {
      setError(`家庭代碼是 ${CODE_LENGTH} 個字`);
      return;
    }
    return run(async () => {
      if (await householdExists(trimmed)) finish(trimmed);
      else setConfirmNew(trimmed);
    });
  };

  return (
    <div className="app-shell">
      <div className="pin-screen sync-screen">
        <div className="splash-stars" aria-hidden="true" />
        <span className="badge-circle xl" style={{ "--tone": "#3a95dc" } as CSSProperties} aria-hidden="true">
          <CloudSyncIcon />
        </span>
        <h1 className="game-title">跨裝置同步</h1>

        {confirmNew ? (
          <>
            <p className="pin-hint">
              找不到家庭代碼「{confirmNew}」。
              <br />
              如果是另一支手機給你的代碼，可能打錯字了，請再確認一次。
            </p>
            <button className="secondary-btn" disabled={busy} onClick={() => setConfirmNew(null)}>
              重新輸入
            </button>
            <button className="link-btn sync-link" disabled={busy} onClick={() => finish(confirmNew)}>
              我確定，用這組代碼建立新家庭
            </button>
          </>
        ) : (
          <>
            <p className="pin-hint">第一次使用同步版：建立一個新家庭，或輸入另一支手機的家庭代碼。</p>
            <button className="primary-btn sync-btn" disabled={busy} onClick={handleCreate}>
              {busy ? "連線中…" : "建立新家庭"}
            </button>

            <div className="sync-divider">
              <span>已經有家庭代碼？</span>
            </div>
            <p className="pin-hint sync-note">在另一支手機的「家長模式 → 設定」可以看到。</p>
            <input
              className="sync-code-input"
              placeholder="輸入 6 碼代碼"
              value={joinInput}
              maxLength={CODE_LENGTH}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              aria-label="家庭代碼"
              onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
            />
            <button className="secondary-btn sync-btn" disabled={busy} onClick={handleJoin}>
              {busy ? "連線中…" : "加入這個家庭"}
            </button>
          </>
        )}

        {error && (
          <p className="pin-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

// 已經有代碼：確認匿名登入完成前先顯示載入畫面，避免資料層還沒登入就發出請求。
function AuthWait({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    ensureFirebaseAuthReady()
      .then(() => setReady(true))
      .catch(() => setError("連線失敗，請確認網路後重新整理頁面"));
  }, []);

  if (ready) return <>{children}</>;

  return (
    <div className="app-shell splash">
      <div className="splash-stars" aria-hidden="true" />
      <div className="splash-mascot">
        <AvatarIcon id="mascot-yuzu" />
      </div>
      {error ? (
        <>
          <p className="splash-error">{error}</p>
          <button className="primary-btn" onClick={() => window.location.reload()}>
            重新整理
          </button>
        </>
      ) : (
        <div className="splash-loading" aria-label="連線中">
          <span />
          <span />
          <span />
        </div>
      )}
    </div>
  );
}

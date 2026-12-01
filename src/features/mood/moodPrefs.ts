// 心情卡在這支手機上的小記號（只影響畫面，不同步）：
// - 今天按了「先跳過」：首頁縮成一行提示，隔天自動恢復。
// - 看過第一次的說明：之後不再出現（另一支手機上如果孩子已經打過卡，也不會再出現）。

const skipKey = (childId: string) => `yuzu-mood-skip-${childId}`;
const introKey = (childId: string) => `yuzu-mood-intro-${childId}`;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // 私密瀏覽等情況存不了，最多就是提示多出現一次
  }
}

export function skippedOn(childId: string): string | null {
  return read(skipKey(childId));
}

export function markSkipped(childId: string, date: string): void {
  write(skipKey(childId), date);
}

export function clearSkipped(childId: string): void {
  write(skipKey(childId), null);
}

export function introSeen(childId: string): boolean {
  return read(introKey(childId)) === "1";
}

export function markIntroSeen(childId: string): void {
  write(introKey(childId), "1");
}

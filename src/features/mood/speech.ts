// 心情卡的唸讀：用手機內建的中文語音（2026-11-30 定案：跟著設定裡的「音效」開關）。
// 只挑國語（zh-TW／zh-CN）的聲音，不用粵語；手機有語音清單卻沒有國語聲音就安靜不唸。
// iOS 和 Chrome 都要求第一次唸要發生在點擊裡，所以 speak() 要在按鈕的 onClick 裡直接呼叫。

function supported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

// Chrome 的聲音清單是非同步載入的，先叫一次讓它開始準備
if (supported()) {
  try {
    window.speechSynthesis.getVoices();
  } catch {
    // 不支援就算了
  }
}

function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const lang = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-");
  return (
    voices.find((v) => lang(v) === "zh-tw") ??
    voices.find((v) => lang(v).startsWith("zh-hant") && !lang(v).includes("hk")) ??
    voices.find((v) => lang(v) === "zh-cn" || lang(v).startsWith("cmn")) ??
    null
  );
}

/** 唸一段話；回傳唸完（或唸不了）的 Promise，最多等 12 秒。 */
export function speak(text: string): Promise<void> {
  if (!supported()) return Promise.resolve();
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const voices = synth.getVoices();
    const voice = pickVoice(voices);
    if (voices.length > 0 && !voice) return Promise.resolve();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = voice?.lang ?? "zh-TW";
    if (voice) utter.voice = voice;
    utter.rate = 0.9;
    utter.pitch = 1.1;
    return new Promise((resolve) => {
      const timer = window.setTimeout(resolve, 12_000);
      const done = () => {
        window.clearTimeout(timer);
        resolve();
      };
      utter.onend = done;
      utter.onerror = done;
      synth.speak(utter);
    });
  } catch {
    return Promise.resolve();
  }
}

export function stopSpeaking(): void {
  if (!supported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // 忽略
  }
}

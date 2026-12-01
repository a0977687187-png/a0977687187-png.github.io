// 戰鬥音效：全部用 Web Audio 即時合成，不需要任何音檔（說明書 3.3.2、6.1）。
// 第一次播放必須發生在使用者點擊之後（iOS 限制），所以攻擊鈕按下時先呼叫 sfx.unlock()。

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let enabled = true;

function audio(): { ac: AudioContext; out: GainNode } | null {
  if (!enabled) return null;
  if (!ctx) {
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    // 壓縮器避免多個音效疊在一起時爆音
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return master ? { ac: ctx, out: master } : null;
}

function noiseSource(ac: AudioContext): AudioBuffer {
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

interface ToneOptions {
  type?: OscillatorType;
  from: number;
  to?: number;
  dur: number;
  gain?: number;
  delay?: number;
  attack?: number;
}

function tone({ type = "sine", from, to, dur, gain = 0.5, delay = 0, attack = 0.005 }: ToneOptions): void {
  const a = audio();
  if (!a) return;
  const t0 = a.ac.currentTime + delay;
  const osc = a.ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  if (to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
  const g = a.ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(a.out);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

interface NoiseOptions {
  dur: number;
  gain?: number;
  delay?: number;
  filter?: BiquadFilterType;
  freq?: number;
  freqTo?: number;
  q?: number;
  attack?: number;
}

function noise({ dur, gain = 0.4, delay = 0, filter = "bandpass", freq = 1200, freqTo, q = 1, attack = 0.005 }: NoiseOptions): void {
  const a = audio();
  if (!a) return;
  const t0 = a.ac.currentTime + delay;
  const src = a.ac.createBufferSource();
  src.buffer = noiseSource(a.ac);
  const f = a.ac.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t0);
  if (freqTo !== undefined) f.frequency.exponentialRampToValueAtTime(freqTo, t0 + dur);
  const g = a.ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f);
  f.connect(g);
  g.connect(a.out);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

export const sfx = {
  setEnabled(on: boolean): void {
    enabled = on;
  },
  unlock(): void {
    audio();
  },
  /** 集氣：往上滑的亮音 */
  charge(): void {
    tone({ type: "sine", from: 260, to: 880, dur: 0.24, gain: 0.16 });
    tone({ type: "triangle", from: 520, to: 1760, dur: 0.24, gain: 0.07 });
  },
  /** 衝刺的破風聲 */
  whoosh(delay = 0): void {
    noise({ dur: 0.22, gain: 0.3, delay, filter: "bandpass", freq: 500, freqTo: 2600, q: 0.9, attack: 0.03 });
  },
  /** 命中：低頻重擊＋高頻打擊聲，heavy 用在最後一擊 */
  hit(heavy = false): void {
    tone({ type: "sine", from: heavy ? 150 : 190, to: 42, dur: heavy ? 0.34 : 0.2, gain: 0.9 });
    tone({ type: "square", from: heavy ? 90 : 120, to: 40, dur: 0.09, gain: 0.22 });
    noise({ dur: heavy ? 0.18 : 0.1, gain: heavy ? 0.6 : 0.45, filter: "highpass", freq: 900 });
    noise({ dur: 0.05, gain: 0.32, filter: "bandpass", freq: 3200, q: 2 });
  },
  slash(): void {
    noise({ dur: 0.16, gain: 0.32, filter: "highpass", freq: 3000, freqTo: 7000 });
    tone({ type: "triangle", from: 2400, dur: 0.18, gain: 0.1, delay: 0.02 });
    tone({ type: "triangle", from: 3620, dur: 0.14, gain: 0.07, delay: 0.02 });
  },
  punch(): void {
    tone({ type: "sine", from: 110, to: 35, dur: 0.25, gain: 0.7 });
    noise({ dur: 0.08, gain: 0.45, filter: "lowpass", freq: 1200 });
  },
  beam(): void {
    tone({ type: "sawtooth", from: 220, to: 1300, dur: 0.18, gain: 0.1 });
    tone({ type: "square", from: 660, dur: 0.36, gain: 0.04, delay: 0.16 });
    noise({ dur: 0.38, gain: 0.12, delay: 0.16, filter: "bandpass", freq: 1800, q: 3 });
  },
  /** 連打的小擊中聲 */
  spinTick(): void {
    noise({ dur: 0.08, gain: 0.26, filter: "bandpass", freq: 2200, q: 1.5 });
    tone({ type: "square", from: 900, to: 500, dur: 0.06, gain: 0.07 });
  },
  magic(): void {
    [1046, 1318, 1568, 2093].forEach((f, i) => tone({ type: "sine", from: f, dur: 0.22, gain: 0.12, delay: i * 0.06 }));
  },
  throwWhistle(dur = 0.34): void {
    tone({ type: "sine", from: 700, to: 1500, dur, gain: 0.09 });
  },
  /** 擊倒：卡通下墜滑音＋「咚」 */
  ko(): void {
    tone({ type: "sine", from: 1100, to: 180, dur: 0.6, gain: 0.14 });
    tone({ type: "sine", from: 95, to: 30, dur: 0.7, gain: 1, delay: 0.66 });
    noise({ dur: 0.5, gain: 0.45, delay: 0.66, filter: "lowpass", freq: 420 });
  },
  /** 勝利號角 */
  fanfare(): void {
    const notes: Array<[number, number, number]> = [
      [523, 0, 0.12],
      [659, 0.13, 0.12],
      [784, 0.26, 0.12],
      [1046, 0.4, 0.55],
    ];
    notes.forEach(([f, delay, len]) => {
      tone({ type: "square", from: f, dur: len, gain: 0.11, delay });
      tone({ type: "triangle", from: f * 2, dur: len, gain: 0.05, delay });
    });
    tone({ type: "triangle", from: 784, dur: 0.55, gain: 0.07, delay: 0.4 });
    tone({ type: "triangle", from: 659, dur: 0.55, gain: 0.07, delay: 0.4 });
  },
  /** 心情花開了：輕輕往上的鈴聲（不用慶祝感太強的號角） */
  bloom(): void {
    [659, 784, 988, 1319].forEach((f, i) => tone({ type: "sine", from: f, dur: 0.32, gain: 0.09, delay: i * 0.09 }));
    tone({ type: "triangle", from: 1976, dur: 0.4, gain: 0.03, delay: 0.27 });
  },
  /** 點數不夠時的提示音 */
  denied(): void {
    tone({ type: "square", from: 180, dur: 0.09, gain: 0.1 });
    tone({ type: "square", from: 150, dur: 0.12, gain: 0.1, delay: 0.11 });
  },
};

/** 手機震動回饋（Android 支援；iOS 會直接略過） */
export function vibrate(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // 部分瀏覽器不支援震動
  }
}

// 許願用的畫畫板：手指畫、8 種顏色、粗細兩種、橡皮擦、上一步、清空。
// 筆畫用 0～1 的相對座標記下來，畫面大小改變也能重畫；畫好後縮成 320×320 的小圖存檔。
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

const COLORS = ["#1b2d57", "#ef4a4f", "#ff8a3d", "#ffc93a", "#33c08f", "#3a95dc", "#7c6cf2", "#a0673a"];
const COLOR_NAMES = ["深藍", "紅色", "橘色", "黃色", "綠色", "藍色", "紫色", "咖啡色"];
const SIZES = { thin: 0.022, thick: 0.05 } as const; // 線寬占畫布寬度的比例
const ERASER_SIZE = 0.08;
const EXPORT_SIZE = 320;

interface Stroke {
  color: string;
  width: number; // 相對畫布寬度
  points: Array<[number, number]>;
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke, size: number) {
  const pts = stroke.points;
  if (pts.length === 0) return;
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineWidth = stroke.width * size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0][0] * size, pts[0][1] * size, (stroke.width * size) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0] * size, pts[0][1] * size);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] * size, pts[i][1] * size);
  ctx.stroke();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("讀不到原本的畫"));
    img.src = src;
  });
}

export function DrawingPad({
  initial,
  onDone,
  onCancel,
}: {
  initial?: string;
  /** 畫好了：回傳縮小後的圖（什麼都沒畫就是 null） */
  onDone: (dataUrl: string | null) => void;
  onCancel: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentRef = useRef<Stroke | null>(null);
  const bgRef = useRef<HTMLImageElement | null>(null);
  const [strokeCount, setStrokeCount] = useState(0);
  const [hasBg, setHasBg] = useState(false);
  const [color, setColor] = useState(COLORS[0]);
  const [thick, setThick] = useState(false);
  const [eraser, setEraser] = useState(false);
  const [saving, setSaving] = useState(false);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const css = wrap.clientWidth;
    const size = Math.round(css * dpr);
    if (canvas.width !== size) {
      canvas.width = size;
      canvas.height = size;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, size, size);
    if (bgRef.current) ctx.drawImage(bgRef.current, 0, 0, size, size);
    for (const s of strokesRef.current) drawStroke(ctx, s, size);
    if (currentRef.current) drawStroke(ctx, currentRef.current, size);
  }, []);

  useEffect(() => {
    redraw();
    const onResize = () => redraw();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [redraw]);

  // 改原本的畫：先把舊圖鋪在底下
  useEffect(() => {
    if (!initial) return;
    let alive = true;
    loadImage(initial)
      .then((img) => {
        if (!alive) return;
        bgRef.current = img;
        setHasBg(true);
        redraw();
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [initial, redraw]);

  function point(e: ReactPointerEvent<HTMLCanvasElement>): [number, number] {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    return [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))];
  }

  function onDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    currentRef.current = {
      color: eraser ? "#fff" : color,
      width: eraser ? ERASER_SIZE : thick ? SIZES.thick : SIZES.thin,
      points: [point(e)],
    };
    redraw();
  }

  function onMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!currentRef.current) return;
    e.preventDefault();
    currentRef.current.points.push(point(e));
    redraw();
  }

  function onUp() {
    if (!currentRef.current) return;
    strokesRef.current = [...strokesRef.current, currentRef.current];
    currentRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redraw();
  }

  function undo() {
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redraw();
  }

  function clearAll() {
    strokesRef.current = [];
    bgRef.current = null;
    setHasBg(false);
    setStrokeCount(0);
    redraw();
  }

  function finish() {
    if (strokesRef.current.length === 0 && !bgRef.current) {
      onDone(null);
      return;
    }
    setSaving(true);
    const out = document.createElement("canvas");
    out.width = EXPORT_SIZE;
    out.height = EXPORT_SIZE;
    const ctx = out.getContext("2d");
    if (!ctx) {
      setSaving(false);
      onDone(null);
      return;
    }
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
    if (bgRef.current) ctx.drawImage(bgRef.current, 0, 0, EXPORT_SIZE, EXPORT_SIZE);
    for (const s of strokesRef.current) drawStroke(ctx, s, EXPORT_SIZE);
    onDone(out.toDataURL("image/webp", 0.8));
  }

  const empty = strokeCount === 0 && !hasBg;

  return (
    <div className="drawing-pad">
      <div className="drawing-canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="drawing-canvas"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label="畫畫的地方，用手指畫出你的願望"
          role="img"
        />
      </div>

      <div className="drawing-colors" role="group" aria-label="選顏色">
        {COLORS.map((c, i) => (
          <button
            key={c}
            className={`drawing-color${!eraser && color === c ? " is-on" : ""}`}
            style={{ background: c }}
            onClick={() => {
              setColor(c);
              setEraser(false);
            }}
            aria-label={COLOR_NAMES[i]}
            aria-pressed={!eraser && color === c}
          />
        ))}
      </div>

      <div className="drawing-tools">
        <button className={`drawing-tool${!eraser && !thick ? " is-on" : ""}`} onClick={() => { setThick(false); setEraser(false); }} aria-pressed={!eraser && !thick}>
          <span className="drawing-dot thin" aria-hidden="true" />細
        </button>
        <button className={`drawing-tool${!eraser && thick ? " is-on" : ""}`} onClick={() => { setThick(true); setEraser(false); }} aria-pressed={!eraser && thick}>
          <span className="drawing-dot thick" aria-hidden="true" />粗
        </button>
        <button className={`drawing-tool${eraser ? " is-on" : ""}`} onClick={() => setEraser(true)} aria-pressed={eraser}>
          橡皮擦
        </button>
        <button className="drawing-tool" onClick={undo} disabled={strokeCount === 0}>
          上一步
        </button>
        <button className="drawing-tool" onClick={clearAll} disabled={empty}>
          清空
        </button>
      </div>

      <div className="btn-row drawing-actions">
        <button className="secondary-btn" onClick={onCancel} disabled={saving}>
          不畫了
        </button>
        <button className="primary-btn" onClick={finish} disabled={saving}>
          畫好了
        </button>
      </div>
    </div>
  );
}

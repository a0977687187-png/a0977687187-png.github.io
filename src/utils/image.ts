/**
 * 把家長上傳的圖片縮小成 data URL 存進 IndexedDB（怪獸照片用）。
 * 最長邊縮到 maxSize，優先存 WebP（保留透明背景、檔案小）；瀏覽器不支援時會自動改存 PNG。
 */
export async function resizeImageToDataUrl(file: File, maxSize = 320): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("請選擇圖片檔");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("讀不到這張圖片，換一張試試看"));
      el.src = url;
    });
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("這個瀏覽器沒辦法處理圖片");
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL("image/webp", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export interface ProcessedAvatarResult {
  blocked: boolean;
  dataUrl: string;
}

function isSkinPixel(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return (
    r > 95 &&
    g > 40 &&
    b > 20 &&
    maxC - minC > 15 &&
    Math.abs(r - g) > 15 &&
    r > g &&
    r > b
  );
}

/**
 * Fallback pixel safety heuristic used only when server-side classification is unavailable
 * (e.g., offline or static hosting). Designed so portraits, anime, swimsuits, and bikinis pass,
 * while extreme un-clothed full-torso skin saturation triggers a silent block.
 */
export function evaluatePixelsFallback(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): boolean {
  let total = 0;
  let skinCount = 0;
  let centerTotal = 0;
  let centerSkin = 0;

  const xMin = Math.floor(width * 0.25);
  const xMax = Math.floor(width * 0.75);
  const yMin = Math.floor(height * 0.35);
  const yMax = Math.floor(height * 0.88);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const a = rgba[idx + 3];
      if (a < 200) continue;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      total++;
      const skin = isSkinPixel(r, g, b);
      if (skin) skinCount++;
      if (x >= xMin && x <= xMax && y >= yMin && y <= yMax) {
        centerTotal++;
        if (skin) centerSkin++;
      }
    }
  }

  if (total < 64 || centerTotal < 32) return false;
  const overallRatio = skinCount / total;
  const centerRatio = centerSkin / centerTotal;
  return overallRatio > 0.68 && centerRatio > 0.78;
}

async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('IMAGE_LOAD_FAILED'));
    };
    img.src = objectUrl;
  });
}

function encodeAvatarCanvas(img: HTMLImageElement): {
  dataUrl: string;
  mimeType: 'image/webp' | 'image/jpeg';
  base64: string;
  rgba: Uint8ClampedArray;
} {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_UNAVAILABLE');
  }

  const srcW = img.naturalWidth || img.width || size;
  const srcH = img.naturalHeight || img.height || size;
  const minSide = Math.min(srcW, srcH);
  const sx = Math.max(0, Math.floor((srcW - minSide) / 2));
  const sy = Math.max(0, Math.floor((srcH - minSide) / 2));

  ctx.fillStyle = '#0d1b30';
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

  const imageData = ctx.getImageData(0, 0, size, size);

  let dataUrl = canvas.toDataURL('image/webp', 0.84);
  let mimeType: 'image/webp' | 'image/jpeg' = 'image/webp';
  if (!dataUrl.startsWith('data:image/webp') || dataUrl.length > 15000) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    mimeType = 'image/jpeg';
  }
  if (dataUrl.length > 15000) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.65);
  }
  const base64 = dataUrl.split(',')[1] || '';

  return { dataUrl, mimeType, base64, rgba: imageData.data };
}

/**
 * Downscales the selected avatar image to a crisp 64x64 square thumbnail and checks it
 * via server classification (falling back gracefully when offline/static).
 * Never throws or exposes moderation text to the UI.
 */
export async function processAndGuardAvatarFile(file: File): Promise<ProcessedAvatarResult | null> {
  if (!file || !file.type.startsWith('image/')) return null;

  try {
    const img = await loadImageFromFile(file);
    const { dataUrl, mimeType, base64, rgba } = encodeAvatarCanvas(img);
    if (!base64 || dataUrl.length > 16384) return null;

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch('/api/moderate-avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (res.ok) {
        const json = (await res.json()) as { blocked?: unknown };
        if (json.blocked === true) {
          return { blocked: true, dataUrl: '' };
        }
        return { blocked: false, dataUrl };
      }
    } catch {
      // Fallback when running on static hosting or offline
    }

    const fallbackBlocked = evaluatePixelsFallback(rgba, 64, 64);
    if (fallbackBlocked) {
      return { blocked: true, dataUrl: '' };
    }
    return { blocked: false, dataUrl };
  } catch {
    return null;
  }
}

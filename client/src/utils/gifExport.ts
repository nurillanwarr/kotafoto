import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { FilterPreset, FrameTheme } from '../types/photobox';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function generateAnimatedGif(
  photos: string[],
  filter: FilterPreset,
  frame: FrameTheme,
  caption: string,
  delayMs = 550
): Promise<{ blob: Blob; dataUrl: string }> {
  const validPhotos = photos.filter(Boolean);
  if (validPhotos.length === 0) {
    throw new Error('Belum ada foto untuk dijadikan GIF.');
  }

  const width = 480;
  const height = 400;
  const pad = 20;
  const photoW = width - pad * 2;
  const photoH = height - pad * 2 - 44;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D tidak tersedia.');

  const gif = GIFEncoder();

  for (let i = 0; i < validPhotos.length; i++) {
    const img = await loadImage(validPhotos[i]);

    // Frame background
    ctx.filter = 'none';
    ctx.fillStyle = frame.bg;
    ctx.fillRect(0, 0, width, height);

    // Draw photo cover
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, photoW, photoH);
    ctx.clip();
    ctx.filter = filter.cssFilter === 'none' ? 'none' : filter.cssFilter;

    const imgRatio = img.width / img.height;
    const slotRatio = photoW / photoH;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (imgRatio > slotRatio) {
      sw = img.height * slotRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / slotRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, pad, pad, photoW, photoH);
    ctx.restore();

    // Footer caption
    ctx.filter = 'none';
    ctx.fillStyle = frame.text;
    ctx.font = 'bold 16px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption.trim() || 'KOTAKFOTO', width / 2, height - 26);

    const { data } = ctx.getImageData(0, 0, width, height);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, width, height, { palette, delay: delayMs });
  }

  gif.finish();
  const bytes = gif.bytes();
  const blob = new Blob([new Uint8Array(bytes)], { type: 'image/gif' });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  return { blob, dataUrl };
}

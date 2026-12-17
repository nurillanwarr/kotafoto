import { FilterPreset, FrameTheme, LayoutPreset, StickerItem } from '../types/photobox';

export interface RenderStripOptions {
  photos: (string | null)[];
  layout: LayoutPreset;
  filter: FilterPreset;
  frame: FrameTheme;
  customBgColor?: string | null;
  customOverlayUrl?: string | null;
  caption: string;
  showDate: boolean;
  stickers: StickerItem[];
  scale?: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWashiTape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleDeg: number,
  color = 'rgba(201, 42, 46, 0.78)'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.fillStyle = color;
  ctx.fillRect(-38, -11, 76, 22);
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.15, cy - r * 0.15, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.15, cy + r * 0.15, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.15, cy + r * 0.15, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.15, cy - r * 0.15, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFramePattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: FrameTheme,
  customBgColor?: string | null
) {
  if (customBgColor) {
    ctx.fillStyle = customBgColor;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (frame.gradient) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, frame.gradient[0]);
    grad.addColorStop(1, frame.gradient[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = frame.bg;
    ctx.fillRect(0, 0, width, height);
  }

  switch (frame.pattern) {
    case 'theater': {
      // Burgundy outer background + scalloped cream ticket stamp!
      ctx.fillStyle = '#5A0E0E';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#FAF3E7';
      ctx.fillRect(16, 14, width - 32, height - 28);
      // Scalloped stamp holes along left & right edges
      ctx.fillStyle = '#5A0E0E';
      for (let y = 26; y < height - 20; y += 34) {
        ctx.beginPath();
        ctx.arc(16, y, 10, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(width - 16, y, 10, Math.PI / 2, (Math.PI * 3) / 2);
        ctx.fill();
      }
      // Header ticket typography
      ctx.strokeStyle = '#6A1414';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(38, 22, width - 76, 36);
      ctx.fillStyle = '#6A1414';
      ctx.textAlign = 'center';
      ctx.font = 'italic 700 22px "Fraunces", Georgia, serif';
      ctx.fillText('★  Theater Show  •  ROW B2  •  SHOW 02  ★', width / 2, 46);
      break;
    }

    case 'movie': {
      // Vintage blue cinema ticket with scalloped stamp edges
      ctx.fillStyle = '#2B5B84';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#F7EFE1';
      ctx.fillRect(18, 16, width - 36, height - 32);
      ctx.fillStyle = '#2B5B84';
      for (let y = 28; y < height - 20; y += 34) {
        ctx.beginPath();
        ctx.arc(18, y, 9, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(width - 18, y, 9, Math.PI / 2, (Math.PI * 3) / 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1E3A5F';
      ctx.textAlign = 'center';
      ctx.font = '800 20px "Fraunces", Georgia, serif';
      ctx.fillText('MOVIE TICKET  •  SEAT 01  •  NO. 26', width / 2, 44);
      ctx.strokeStyle = '#C92A2E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(42, 54);
      ctx.lineTo(width - 42, 54);
      ctx.stroke();
      break;
    }

    case 'airmail': {
      // Classic red-white-blue diagonal airmail envelope stripes along outer border
      ctx.save();
      const stripe = 22;
      for (let i = -height; i < width + height; i += stripe * 2) {
        ctx.fillStyle = (Math.floor(i / (stripe * 2)) % 2 === 0) ? '#C92A2E' : '#254E85';
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + stripe, 0);
        ctx.lineTo(i + stripe - height, height);
        ctx.lineTo(i - height, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#FFFBF5';
      ctx.fillRect(20, 20, width - 40, height - 40);
      // Red "APPROVED" stamp in bottom right corner
      ctx.translate(width - 96, height - 62);
      ctx.rotate((-10 * Math.PI) / 180);
      ctx.strokeStyle = '#C92A2E';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-54, -16, 108, 32);
      ctx.fillStyle = '#C92A2E';
      ctx.font = '800 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('APPROVED', 0, 5);
      ctx.restore();
      break;
    }

    case 'hunnie': {
      ctx.save();
      ctx.strokeStyle = '#FAF0CA';
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, 18, 18, width - 36, height - 36, 14);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(250, 240, 202, 0.35)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, 25, 25, width - 50, height - 50, 10);
      ctx.stroke();
      ctx.fillStyle = '#FFD6E0';
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('♡   PHOTOS   ♡', width / 2, 44);
      ctx.restore();
      break;
    }

    case 'candy': {
      ctx.fillStyle = '#FFD6E0';
      const stripeW = 28;
      for (let x = 0; x < width; x += stripeW * 2) {
        ctx.fillRect(x, 0, stripeW, height);
      }
      // Top scalloped awning bar
      ctx.fillStyle = '#C92A2E';
      ctx.fillRect(0, 0, width, 20);
      for (let x = 14; x < width; x += 28) {
        ctx.beginPath();
        ctx.arc(x, 20, 14, 0, Math.PI);
        ctx.fill();
      }
      break;
    }

    case 'gingham': {
      const sq = 26;
      for (let y = 0; y < height; y += sq) {
        for (let x = 0; x < width; x += sq) {
          const evenX = Math.floor(x / sq) % 2 === 0;
          const evenY = Math.floor(y / sq) % 2 === 0;
          if (evenX && evenY) ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
          else if (evenX || evenY) ctx.fillStyle = 'rgba(251, 113, 133, 0.12)';
          else continue;
          ctx.fillRect(x, y, sq, sq);
        }
      }
      ctx.save();
      ctx.font = '24px sans-serif';
      ctx.fillText('🍒', 20, 40);
      ctx.fillText('🍒', width - 48, 40);
      ctx.fillText('🍒', 20, height - 24);
      ctx.fillText('🍒', width - 48, height - 24);
      ctx.restore();
      break;
    }

    case 'lace': {
      // Scalloped white lace border all around
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      const r = 13;
      for (let x = r; x < width; x += r * 2) {
        ctx.beginPath();
        ctx.arc(x, 0, r, 0, Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, height, r, Math.PI, Math.PI * 2);
        ctx.fill();
      }
      for (let y = r; y < height; y += r * 2) {
        ctx.beginPath();
        ctx.arc(0, y, r, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(width, y, r, Math.PI / 2, (Math.PI * 3) / 2);
        ctx.fill();
      }
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎀', width / 2, 42);
      ctx.restore();
      break;
    }

    case 'notebook': {
      ctx.strokeStyle = 'rgba(244, 178, 194, 0.55)';
      ctx.lineWidth = 1.2;
      const step = 28;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      // Red notebook margin line
      ctx.strokeStyle = 'rgba(201, 42, 46, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(32, 0);
      ctx.lineTo(32, height);
      ctx.stroke();
      break;
    }

    case 'checker': {
      const sq = 22;
      ctx.fillStyle = '#451110';
      for (let y = 0; y < height; y += sq) {
        for (let x = 0; x < width; x += sq) {
          const isBorder = x < sq * 2 || x > width - sq * 2 || y < sq * 2 || y > height - sq * 2;
          if (isBorder && (Math.floor(x / sq) + Math.floor(y / sq)) % 2 === 0) {
            ctx.fillRect(x, y, sq, sq);
          }
        }
      }
      ctx.strokeStyle = '#C92A2E';
      ctx.lineWidth = 3;
      ctx.strokeRect(42, 42, width - 84, height - 84);
      break;
    }

    case 'newspaper': {
      ctx.save();
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 18, width - 40, height - 36);
      ctx.beginPath();
      ctx.moveTo(20, 54);
      ctx.lineTo(width - 20, 54);
      ctx.stroke();
      ctx.fillStyle = '#1C1917';
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE DAILY SNAP  •  SPECIAL EDITION', width / 2, 42);
      // Mini barcode on bottom right
      for (let b = 0; b < 18; b++) {
        const bw = b % 3 === 0 ? 3 : 1.5;
        ctx.fillRect(width - 96 + b * 4, height - 54, bw, 24);
      }
      ctx.restore();
      break;
    }

    case 'film': {
      ctx.fillStyle = '#09090B';
      const holeW = 16;
      const holeH = 24;
      const gap = 42;
      for (let y = 24; y < height - 24; y += gap) {
        drawRoundedRect(ctx, 11, y, holeW, holeH, 4);
        ctx.fill();
        drawRoundedRect(ctx, width - 11 - holeW, y, holeW, holeH, 4);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('KODAK 400TX  ▸  35MM', 44, 34);
      ctx.fillText('01A   02A   03A', width - 160, 34);
      break;
    }

    case 'chrome': {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.5;
      const step = 32;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      drawFourPointStar(ctx, 40, 36, 16, '#FFFFFF');
      drawFourPointStar(ctx, width - 42, 38, 12, '#4F46E5');
      drawFourPointStar(ctx, 48, height - 48, 14, '#FFFFFF');
      drawFourPointStar(ctx, width - 44, height - 42, 18, '#FFFFFF');
      break;
    }

    case 'denim': {
      // Subtle diagonal denim twill lines
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 2;
      for (let i = -height; i < width + height; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - height, height);
        ctx.stroke();
      }
      // Golden jeans double dashed stitching border
      ctx.save();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([9, 6]);
      drawRoundedRect(ctx, 16, 16, width - 32, height - 32, 12);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'matcha': {
      ctx.save();
      ctx.strokeStyle = '#658354';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 20, 20, width - 40, height - 40, 14);
      ctx.stroke();
      ctx.fillStyle = '#2F4624';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MATCHA CLUB  •  SLOW STUDIO', width / 2, 42);
      ctx.restore();
      break;
    }

    case 'disco': {
      // Starry night sky + gold 4-point stars
      const stars = [
        [36, 36, 12],
        [width - 40, 34, 15],
        [width / 2, 30, 10],
        [28, height / 2, 11],
        [width - 28, height / 2 + 40, 13],
        [44, height - 52, 14],
        [width - 48, height - 44, 12],
      ];
      stars.forEach(([sx, sy, sr]) => drawFourPointStar(ctx, sx, sy, sr, '#FDE68A'));
      ctx.fillStyle = 'rgba(197, 198, 255, 0.5)';
      for (let i = 0; i < 36; i++) {
        const px = ((i * 137) % (width - 40)) + 20;
        const py = ((i * 229) % (height - 40)) + 20;
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'birthday': {
      // Bunting flags along the top edge
      const flagColors = ['#F43F5E', '#FBBF24', '#60A5FA', '#34D399', '#C084FC'];
      const flagW = 46;
      for (let i = 0; i * flagW < width; i++) {
        ctx.fillStyle = flagColors[i % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(i * flagW, 0);
        ctx.lineTo((i + 1) * flagW, 0);
        ctx.lineTo(i * flagW + flagW / 2, 34);
        ctx.closePath();
        ctx.fill();
      }
      // Confetti dots around edges
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = flagColors[i % flagColors.length];
        const cx = ((i * 97) % (width - 24)) + 12;
        const cy = ((i * 173) % (height - 60)) + 44;
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'botanical': {
      ctx.save();
      ctx.strokeStyle = '#84A57D';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(22, 22, width - 44, height - 44);
      ctx.font = '24px sans-serif';
      ctx.fillText('🌿', 28, 46);
      ctx.fillText('🌿', width - 54, height - 30);
      ctx.restore();
      break;
    }

    case 'obsidian': {
      ctx.save();
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 18, width - 36, height - 36);
      ctx.restore();
      break;
    }

    default:
      break;
  }
}

export function getStripDimensions(layout: LayoutPreset) {
  const padX = layout.cols === 1 ? 52 : 46;
  const padTop = 64;
  const padBottom = 118;
  const gap = 24;

  const slotW = layout.cols === 1 ? 550 : 436;
  const slotH = Math.round(slotW / layout.photoAspect);

  const width = padX * 2 + layout.cols * slotW + (layout.cols - 1) * gap;
  const height = padTop + padBottom + layout.rows * slotH + (layout.rows - 1) * gap;

  return { width, height, padX, padTop, padBottom, gap, slotW, slotH };
}

export async function renderPhotostripCanvas(
  options: RenderStripOptions
): Promise<{ canvas: HTMLCanvasElement; dataUrl: string }> {
  const {
    photos,
    layout,
    filter,
    frame,
    customBgColor,
    customOverlayUrl,
    caption,
    showDate,
    stickers,
    scale = 1.5,
  } = options;

  const dims = getStripDimensions(layout);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(dims.width * scale);
  canvas.height = Math.round(dims.height * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D tidak tersedia.');

  ctx.scale(scale, scale);

  // 1. Background & pattern
  drawFramePattern(ctx, dims.width, dims.height, frame, customBgColor);

  // 2. Draw each photo slot
  for (let i = 0; i < layout.shots; i++) {
    const col = i % layout.cols;
    const row = Math.floor(i / layout.cols);
    const x = dims.padX + col * (dims.slotW + dims.gap);
    const y = dims.padTop + row * (dims.slotH + dims.gap);

    ctx.save();
    drawRoundedRect(ctx, x, y, dims.slotW, dims.slotH, frame.pattern === 'newspaper' ? 2 : 10);
    ctx.clip();

    const src = photos[i];
    if (src) {
      try {
        const img = await loadImage(src);
        ctx.filter = filter.cssFilter === 'none' ? 'none' : filter.cssFilter;

        const imgRatio = img.width / img.height;
        const slotRatio = dims.slotW / dims.slotH;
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

        ctx.drawImage(img, sx, sy, sw, sh, x, y, dims.slotW, dims.slotH);
      } catch {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(x, y, dims.slotW, dims.slotH);
      }
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.fillRect(x, y, dims.slotW, dims.slotH);
      ctx.fillStyle = frame.text;
      ctx.globalAlpha = 0.55;
      ctx.font = '600 22px "Fraunces", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`♡ FRAME 0${i + 1}`, x + dims.slotW / 2, y + dims.slotH / 2);
    }
    ctx.restore();

    // Per-slot frame accents
    if (!customBgColor) {
      if (frame.pattern === 'hunnie') {
        ctx.save();
        ctx.strokeStyle = '#FAF0CA';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, x, y, dims.slotW, dims.slotH, 10);
        ctx.stroke();
        ctx.restore();
      } else if (frame.pattern === 'denim') {
        ctx.save();
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        drawRoundedRect(ctx, x - 4, y - 4, dims.slotW + 8, dims.slotH + 8, 12);
        ctx.stroke();
        ctx.restore();
      } else if (frame.pattern === 'notebook' || frame.pattern === 'candy') {
        if (i % 2 === 0) {
          drawWashiTape(ctx, x + 20, y + 6, -18, 'rgba(201, 42, 46, 0.75)');
        } else {
          drawWashiTape(ctx, x + dims.slotW - 20, y + 6, 18, 'rgba(197, 198, 255, 0.88)');
        }
      }
    }
  }

  // 3. Admin-Uploaded Custom PNG Frame OR User-Uploaded Transparent PNG Overlay
  const activeOverlay = customOverlayUrl || frame.overlayUrl;
  if (activeOverlay) {
    try {
      const overlayImg = await loadImage(activeOverlay);
      ctx.drawImage(overlayImg, 0, 0, dims.width, dims.height);
    } catch {
      // ignore broken overlay
    }
  }

  // 4. Footer caption & date stamp
  const footerCenterY = dims.height - dims.padBottom / 2;
  ctx.save();
  ctx.fillStyle = customBgColor ? '#451110' : frame.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const displayCaption = caption.trim();
  if (displayCaption) {
    ctx.font = '700 28px "Fraunces", Georgia, serif';
    ctx.fillText(displayCaption, dims.width / 2, showDate ? footerCenterY - 13 : footerCenterY);
  }

  if (showDate) {
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(
      now.getDate()
    ).padStart(2, '0')}  •  ${layout.badge}`;
    ctx.globalAlpha = 0.72;
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText(dateStr, dims.width / 2, displayCaption ? footerCenterY + 18 : footerCenterY);
  }
  ctx.restore();

  // 5. Draw interactive stickers
  for (const sticker of stickers) {
    ctx.save();
    const px = sticker.x * dims.width;
    const py = sticker.y * dims.height;
    ctx.translate(px, py);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    ctx.font = `${sticker.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sticker.content, 0, 0);
    ctx.restore();
  }

  return {
    canvas,
    dataUrl: canvas.toDataURL('image/png'),
  };
}

/**
 * Generates an exact 2x HD transparent PNG template guide for Canva / Figma / Photoshop.
 * Photo slots are punched out as 100% transparent windows with dashed guide outlines.
 */
export function generateLayoutGuidePng(layout: LayoutPreset): {
  dataUrl: string;
  hdWidth: number;
  hdHeight: number;
  slotW: number;
  slotH: number;
} {
  const scale = 2;
  const dims = getStripDimensions(layout);
  const hdWidth = dims.width * scale;
  const hdHeight = dims.height * scale;

  const canvas = document.createElement('canvas');
  canvas.width = hdWidth;
  canvas.height = hdHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D tidak tersedia.');

  ctx.scale(scale, scale);

  // Semi-transparent cream guide area representing the printable frame border
  ctx.fillStyle = 'rgba(255, 214, 224, 0.85)';
  ctx.fillRect(0, 0, dims.width, dims.height);

  // Punch out 100% transparent photo windows
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < layout.shots; i++) {
    const col = i % layout.cols;
    const row = Math.floor(i / layout.cols);
    const x = dims.padX + col * (dims.slotW + dims.gap);
    const y = dims.padTop + row * (dims.slotH + dims.gap);
    drawRoundedRect(ctx, x, y, dims.slotW, dims.slotH, 10);
    ctx.fill();
  }
  ctx.restore();

  // Draw dashed guide lines around transparent cutouts
  ctx.save();
  ctx.strokeStyle = '#C92A2E';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 6]);
  for (let i = 0; i < layout.shots; i++) {
    const col = i % layout.cols;
    const row = Math.floor(i / layout.cols);
    const x = dims.padX + col * (dims.slotW + dims.gap);
    const y = dims.padTop + row * (dims.slotH + dims.gap);
    drawRoundedRect(ctx, x, y, dims.slotW, dims.slotH, 10);
    ctx.stroke();
  }
  ctx.restore();

  // Helpful top & bottom dimension notes
  ctx.fillStyle = '#451110';
  ctx.textAlign = 'center';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(
    `TEMPLATE ${layout.name.toUpperCase()} • ${hdWidth} × ${hdHeight} px (PNG TRANSPARAN)`,
    dims.width / 2,
    38
  );
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(
    `AREA FOOTER • BIARKAN KOTAK FOTO TRANSPARAN SAAT EXPORT PNG`,
    dims.width / 2,
    dims.height - dims.padBottom / 2
  );

  return {
    dataUrl: canvas.toDataURL('image/png'),
    hdWidth,
    hdHeight,
    slotW: dims.slotW * scale,
    slotH: dims.slotH * scale,
  };
}

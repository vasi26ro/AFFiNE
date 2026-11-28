import type { WordArtStyle } from '@blocksuite/affine-model';

type Ctx = CanvasRenderingContext2D;

const OUTLINE = '#1e1e1e';

/** Draws one run of text with a WordArt effect, in place of ctx.fillText. */
export function drawWordArt(
  ctx: Ctx,
  style: WordArtStyle,
  str: string,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  width: number
) {
  if (style === 'none') {
    ctx.fillText(str, x, y);
    return;
  }

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  const fs = fontSize;

  switch (style) {
    case 'sticker': {
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = fs * 0.15;
      ctx.shadowOffsetY = fs * 0.06;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = fs * 0.28;
      ctx.strokeText(str, x, y);
      ctx.shadowColor = 'transparent';
      ctx.fillText(str, x, y);
      break;
    }
    case 'comic': {
      const d = fs * 0.08;
      ctx.strokeStyle = OUTLINE;
      ctx.fillStyle = OUTLINE;
      ctx.lineWidth = fs * 0.16;
      ctx.strokeText(str, x + d, y + d);
      ctx.fillText(str, x + d, y + d);
      ctx.strokeText(str, x, y);
      ctx.fillStyle = color;
      ctx.fillText(str, x, y);
      break;
    }
    case '3d': {
      const depth = Math.max(2, Math.round(fs * 0.1));
      ctx.filter = 'brightness(0.55)';
      for (let i = depth; i > 0; i--) ctx.fillText(str, x + i, y + i);
      ctx.filter = 'none';
      ctx.fillText(str, x, y);
      break;
    }
    case 'neon': {
      ctx.shadowColor = color;
      ctx.shadowBlur = fs * 0.45;
      ctx.fillText(str, x, y);
      ctx.shadowBlur = fs * 0.15;
      ctx.fillText(str, x, y);
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = Math.max(1, fs * 0.025);
      ctx.strokeText(str, x, y);
      break;
    }
    case 'rainbow': {
      const g = ctx.createLinearGradient(0, 0, width, 0);
      [
        '#ff3b3b',
        '#ff9f1a',
        '#ffd60a',
        '#34c759',
        '#0a84ff',
        '#bf5af2',
      ].forEach((c, i, all) => g.addColorStop(i / (all.length - 1), c));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = fs * 0.22;
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = fs * 0.12;
      ctx.strokeText(str, x, y);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = g;
      ctx.fillText(str, x, y);
      break;
    }
  }
  ctx.restore();
}

/** CSS that imitates each effect, for the "A" previews in the toolbar menu. */
export const WORD_ART_PREVIEW_CSS: Record<WordArtStyle, string> = {
  none: 'color: var(--affine-text-primary-color);',
  sticker:
    'color: #ff7a00; -webkit-text-stroke: 4px #fff; paint-order: stroke fill; text-shadow: 0 2px 3px rgba(0,0,0,.4);',
  comic:
    'color: #ffd60a; -webkit-text-stroke: 2px #1e1e1e; paint-order: stroke fill; text-shadow: 2px 2px 0 #1e1e1e;',
  '3d': 'color: #0a84ff; text-shadow: 1px 1px 0 #05427f, 2px 2px 0 #05427f, 3px 3px 0 #05427f;',
  neon: 'color: #ff2bd6; text-shadow: 0 0 4px #ff2bd6, 0 0 9px #ff2bd6;',
  rainbow:
    'background: linear-gradient(90deg,#ff3b3b,#ff9f1a,#ffd60a,#34c759,#0a84ff,#bf5af2); -webkit-background-clip: text; background-clip: text; color: transparent;',
};

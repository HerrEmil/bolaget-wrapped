// The share card: a 1080×1920 PNG (story format) drawn on a canvas, so it can
// go straight into Slack, Instagram or a group chat.

const W = 1080;
const H = 1920;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const C = {
  bg: '#121214',
  fg: '#f6f5f2',
  violet: '#b4adff',
  lime: '#d3f579',
  rule: '#514d63',
};

// Largest font size up to `size` at which `text` fits in `width`.
function fit(ctx, text, width, size, weight) {
  let s = size;
  for (; s > 24; s -= 2) {
    ctx.font = `${weight} ${s}px ${FONT}`;
    if (ctx.measureText(text).width <= width) break;
  }
  ctx.font = `${weight} ${s}px ${FONT}`;
  return s;
}

function text(ctx, value, x, y, { size, weight = 700, color = C.fg, width = W - 2 * x, spacing = '0px' }) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing;
  fit(ctx, value, width, size, weight);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

export function drawCard(canvas, facts, { host = '', demo = false, artwork } = {}) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  if (artwork) {
    ctx.drawImage(artwork, 0, 0, W, 660);
    const fade = ctx.createLinearGradient(0, 0, 0, 660);
    fade.addColorStop(0, 'rgba(18,18,20,0.6)');
    fade.addColorStop(0.35, 'rgba(18,18,20,0.05)');
    fade.addColorStop(1, C.bg);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, 660);
  }

  ctx.fillStyle = C.fg;
  ctx.font = 'italic 900 80px "Barlow Condensed", sans-serif';
  ctx.fillText('BOLAGET WRAPPED', 72, 131);
  if (demo) {
    ctx.fillStyle = C.violet;
    ctx.fillRect(775, 64, 233, 66);
    text(ctx, 'EXEMPEL', 801, 111, { size: 36, weight: 800, color: C.bg, width: 181 });
  }

  text(ctx, String(facts.year), 62, 654, { size: 264, weight: 900, spacing: '-12px' });
  text(ctx, 'Min Bolagsprofil', 72, 787, { size: 43, color: C.violet });
  text(ctx, facts.persona, 68, 901, { size: 114, weight: 900, color: C.lime, spacing: '-2px' });

  const colW = 450;
  facts.rows.forEach(([label, value], i) => {
    const x = 72 + (i % 2) * 486;
    const y = 986 + Math.floor(i / 2) * 244;
    ctx.fillStyle = C.rule;
    ctx.fillRect(x, y, colW, 3);
    text(ctx, label, x, y + 71, { size: 40, weight: 650, color: C.violet, width: colW });
    text(ctx, value, x - 2, y + 176, { size: 82, weight: 900, width: colW, spacing: '-1px' });
  });

  ctx.fillStyle = C.violet;
  ctx.fillRect(72, 1735, W - 144, 4);
  text(ctx, host || 'Bolaget Wrapped', 72, 1812, { size: 45, weight: 850, color: C.violet });
  text(ctx, 'Inofficiellt och på skoj. Inte kopplat till Systembolaget.', 72, 1867, { size: 31, weight: 500 });
}

export async function cardBlob(facts, options) {
  const artwork = new Image();
  artwork.src = new URL('../reverb.webp', import.meta.url).href;
  await Promise.allSettled([artwork.decode(), document.fonts.load('italic 900 80px "Barlow Condensed"')]);
  const canvas = document.createElement('canvas');
  drawCard(canvas, facts, { ...options, artwork: artwork.naturalWidth ? artwork : null });
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png');
  });
}

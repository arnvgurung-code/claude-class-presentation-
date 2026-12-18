// 2D layer drawn over each 3D frame: meme captions, vignette, flash, end card.
import { clamp, lerp, seg, easeOut, easeOutBack, mulberry32 } from './lib.js';

const W = 1080, H = 1920;

function wrapWords(ctx, words, maxW) {
  const lines = []; let cur = [];
  for (const w of words) {
    const test = [...cur, w].join(' ');
    if (cur.length && ctx.measureText(test).width > maxW) { lines.push(cur); cur = [w]; } else cur.push(w);
  }
  if (cur.length) lines.push(cur);
  return lines;
}

// Word-by-word meme captions: white, heavy black outline, key words in gold.
export function drawCaption(ctx, line, t, timing) {
  const end = line.end;
  if (t < line.start - 0.05 || t > end) return;
  const small = !!line.small;
  const size = line.size || (small ? 70 : 92);
  ctx.save();
  ctx.font = `${size}px "Lilita One"`;
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  const words = line.cap.split(' ');
  const lines = wrapWords(ctx, words, 880);
  // reveal times
  let times;
  if (line.words) times = line.words;
  else {
    const st = timing ? timing.start : line.start;
    const dur = timing ? Math.max(0.3, timing.dur * 0.92) : Math.min(end - line.start, 0.3 * words.length);
    const weights = words.map((w) => w.replace(/[^a-z0-9]/gi, '').length + 2);
    const tot = weights.reduce((a, b) => a + b, 0);
    let acc = 0; times = weights.map((w) => { const v = st + (acc / tot) * dur; acc += w; return v; });
    times[0] = Math.min(times[0], line.start);
  }
  const lh = size * 1.12;
  const y0 = (line.y || 430) - ((lines.length - 1) * lh) / 2;
  const fadeOut = 1 - seg(t, end - 0.08, end);
  let wi = 0;
  lines.forEach((ln, li) => {
    const lw = ctx.measureText(ln.join(' ')).width;
    let x = W / 2 - lw / 2;
    const y = y0 + li * lh;
    for (const w of ln) {
      const ww = ctx.measureText(w).width;
      const tw = times[wi];
      if (t >= tw) {
        const a = seg(t, tw, tw + 0.09);
        const sc = 1 + 0.28 * (1 - easeOut(a));
        ctx.save();
        ctx.globalAlpha = fadeOut * clamp(a * 3, 0, 1);
        ctx.translate(x + ww / 2, y - size * 0.35);
        ctx.scale(sc, sc);
        ctx.translate(-(x + ww / 2), -(y - size * 0.35));
        ctx.lineWidth = line.size ? Math.round(size * 0.13) : (small ? 13 : 17);
        ctx.strokeStyle = '#000';
        ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 7;
        ctx.strokeText(w, x, y);
        ctx.shadowOffsetY = 0;
        const hl = line.hl && line.hl.includes(w);
        ctx.fillStyle = hl ? '#ffd23f' : '#ffffff';
        ctx.fillText(w, x, y);
        ctx.restore();
      }
      x += ww + ctx.measureText(' ').width;
      wi++;
    }
  });
  ctx.restore();
}

export function drawVignette(ctx, k = 1) {
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${0.55 * k})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

export function drawFlash(ctx, a, color = '255,246,232') {
  if (a <= 0) return;
  ctx.fillStyle = `rgba(${color},${clamp(a, 0, 1)})`;
  ctx.fillRect(0, 0, W, H);
}

function fitFont(ctx, text, family, maxW, start) {
  let s = start;
  ctx.font = `${s}px ${family}`;
  while (ctx.measureText(text).width > maxW && s > 10) { s -= 2; ctx.font = `${s}px ${family}`; }
  return s;
}

function spaced(ctx, text, x, y, tracking) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let cx = x - total / 2;
  chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + tracking; });
  return total;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

const flakes = (() => { const r = mulberry32(17); return Array.from({ length: 160 }, () => ({ x: r() * W, y: r() * H, s: 2 + r() * 5, v: 60 + r() * 120, p: r() * 6 })); })();

// The quiet sell after the neon reveal: the event, then the early-bird nudge.
export function drawReveal(ctx, t, t0, cfg) {
  const u = t - t0;
  if (u < 0) return;
  const k = seg(u, 0, 0.5);
  const g = ctx.createLinearGradient(0, 1060, 0, 1720);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, `rgba(0,0,0,${0.5 * k})`); g.addColorStop(1, `rgba(0,0,0,${0.68 * k})`);
  ctx.fillStyle = g; ctx.fillRect(0, 1060, W, H - 1060);
  const pop = (i) => { const a = seg(u, i * 0.24, i * 0.24 + 0.12); return { a, sc: 1 + 0.25 * (1 - easeOut(a)) }; };
  const caption = (text, y, size, gold, i) => {
    const p = pop(i); if (p.a <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(p.a * 3, 0, 1);
    ctx.font = `${size}px "Lilita One"`; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    let total = ctx.measureText(text).width;
    if (total > 940) { size = Math.floor(size * 940 / total); ctx.font = `${size}px "Lilita One"`; total = ctx.measureText(text).width; }
    ctx.translate(W / 2, y - size * 0.35); ctx.scale(p.sc, p.sc); ctx.translate(-W / 2, -(y - size * 0.35));
    let x = W / 2 - total / 2;
    for (const w of text.split(' ')) {
      const ww = ctx.measureText(w).width;
      ctx.lineWidth = Math.round(size * 0.19); ctx.strokeStyle = '#000';
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowOffsetY = 6; ctx.strokeText(w, x, y); ctx.shadowOffsetY = 0;
      ctx.fillStyle = gold.includes(w) ? '#ffd23f' : '#ffffff'; ctx.fillText(w, x, y);
      x += ww + ctx.measureText(' ').width;
    }
    ctx.restore();
  };
  caption(cfg.event, 1262, 86, cfg.eventHl || [], 0);
  caption(cfg.early, 1360, 64, cfg.earlyHl || [], 1);
  const p = pop(2);
  if (p.a > 0) {
    ctx.save();
    ctx.globalAlpha = 0.9 * clamp(p.a * 3, 0, 1);
    ctx.font = '800 33px "InterX"'; ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 12;
    spaced(ctx, cfg.later, W / 2, 1436, 3);
    ctx.restore();
  }
}

// Small location pin under the opening caption: says where "this town" is.
export function drawLocationTag(ctx, t, t0, t1, text, y) {
  if (!text || t < t0 || t > t1) return;
  const a = seg(t, t0, t0 + 0.12) * (1 - seg(t, t1 - 0.15, t1));
  const sc = 0.7 + 0.3 * easeOutBack(seg(t, t0, t0 + 0.28));
  ctx.save();
  ctx.font = '800 38px "InterX"';
  const tw = ctx.measureText(text).width;
  const ph = 68, pad = 26, r = 13, gap = 14;
  const pw = pad + 2 * r + gap + tw + pad;
  ctx.globalAlpha = a;
  ctx.translate(W / 2, y); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(8,10,18,0.68)';
  roundRect(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.stroke();
  // map pin: round head, pointed tail
  const px = -pw / 2 + pad + r, py = -0.175 * r, cy = py - 0.2 * r;
  ctx.fillStyle = '#ff4f7b';
  ctx.beginPath();
  ctx.moveTo(px, py + 1.55 * r);
  ctx.bezierCurveTo(px - 0.55 * r, py + 0.75 * r, px - r, py + 0.25 * r, px - r, cy);
  ctx.arc(px, cy, r, Math.PI, 0);
  ctx.bezierCurveTo(px + r, py + 0.25 * r, px + 0.55 * r, py + 0.75 * r, px, py + 1.55 * r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(8,10,18,0.95)';
  ctx.beginPath(); ctx.arc(px, cy, 0.42 * r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(text, px + r + gap, 2);
  ctx.restore();
}

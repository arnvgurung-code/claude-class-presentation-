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

// When each word of a caption pops in (also drives the camera's keyword punches).
export function wordTimes(line, timing) {
  if (line.words) return line.words;
  const words = line.cap.split(' ');
  const st = timing ? timing.start : line.start;
  const dur = timing ? Math.max(0.3, timing.dur * 0.92) : Math.min(line.end - line.start, 0.3 * words.length);
  const weights = words.map((w) => w.replace(/[^a-z0-9]/gi, '').length + 2);
  const tot = weights.reduce((a, b) => a + b, 0);
  let acc = 0; const times = weights.map((w) => { const v = st + (acc / tot) * dur; acc += w; return v; });
  times[0] = Math.min(times[0], line.start);
  return times;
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
  const times = wordTimes(line, timing);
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
        const hot = line.hl && line.hl.includes(w);
        const a = seg(t, tw, tw + (hot ? 0.14 : 0.09));
        const sc = hot ? 1 + 0.75 * (1 - easeOutBack(a)) * (a < 1 ? 1 : 0) + 0.06 * Math.exp(-(t - tw) * 6) : 1 + 0.28 * (1 - easeOut(a));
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

// ---------- "The party experiment" overlays ----------
const off = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// Binocular POV: two overlapping circles cut out of black, soft dark edges.
let binoC = null;
export function drawBinocular(ctx, k = 1) {
  if (k <= 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  if (!binoC) binoC = off(W, H);
  const g = binoC.getContext('2d');
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const cy = 1000, r = 470 * k, dx = 250;
  g.globalCompositeOperation = 'destination-out';
  for (const cx of [W / 2 - dx, W / 2 + dx]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  for (const cx of [W / 2 - dx, W / 2 + dx]) {
    const gr = g.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }
  ctx.drawImage(binoC, 0, 0);
}

// Rubber stamps (FAILED / SUCCESS / the title), pre-rendered with a worn edge.
const stampCache = new Map();
function stampCanvas(lines, color) {
  const key = lines.join('|') + color;
  if (stampCache.has(key)) return stampCache.get(key);
  const c = off(900, lines.length > 1 ? 420 : 300), g = c.getContext('2d');
  const w = c.width, h = c.height;
  g.strokeStyle = color; g.fillStyle = color; g.lineJoin = 'round';
  g.lineWidth = 20; roundRect(g, 26, 26, w - 52, h - 52, 30); g.stroke();
  g.lineWidth = 6; roundRect(g, 52, 52, w - 104, h - 104, 18); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (lines.length === 1) {
    let s = 210; g.font = `${s}px "Anton"`; while (g.measureText(lines[0]).width > w - 170) { s -= 6; g.font = `${s}px "Anton"`; }
    g.fillText(lines[0], w / 2, h / 2 + 8);
  } else {
    g.font = '96px "Anton"'; spacedG(g, lines[0], w / 2, 132, 16);
    let s = 196; g.font = `${s}px "Anton"`; while (g.measureText(lines[1]).width > w - 160) { s -= 6; g.font = `${s}px "Anton"`; }
    g.fillText(lines[1], w / 2, 286);
  }
  // wear: knock out specks so it reads as ink
  const r = mulberry32(key.length * 13 + 7);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25 + r() * 0.6; g.beginPath(); g.arc(r() * w, r() * h, 0.8 + r() * 3.2, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  stampCache.set(key, c);
  return c;
}
function spacedG(g, text, x, y, tr) {
  const ch = [...text], ws = ch.map((c) => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + tr * (ch.length - 1);
  let cx = x - tot / 2; g.textAlign = 'left'; ch.forEach((c, i) => { g.fillText(c, cx, y); cx += ws[i] + tr; }); g.textAlign = 'center';
}
// slams in at t0 (big -> 1), holds until t1
export function drawStamp(ctx, t, t0, t1, lines, color, { y = 1180, rot = -0.2, scale = 0.95, x = W / 2 } = {}) {
  if (t < t0 || t > t1) return;
  const c = stampCanvas(lines, color);
  const u = seg(t, t0, t0 + 0.13);
  const sc = scale * (1 + 1.5 * (1 - easeOut(u)));
  const a = clamp(u * 2.2, 0, 1) * (1 - seg(t, t1 - 0.08, t1));
  ctx.save();
  ctx.globalAlpha = a * 0.94;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.drawImage(c, -c.width / 2, -c.height / 2);
  ctx.restore();
}
// screen kick when a stamp lands: returns [dx, dy]
export function stampKick(t, times) {
  let dx = 0, dy = 0;
  for (const t0 of times) {
    const a = t - (t0 + 0.12);
    if (a >= 0 && a < 0.25) { const e = Math.exp(-a * 22); dx += 16 * e * Math.sin(a * 90); dy += 22 * e * Math.cos(a * 70); }
  }
  return [dx, dy];
}

// Lab-notebook card for the montage (#4..#22).
const cardCache = new Map();
function cardCanvas(card) {
  if (cardCache.has(card.n)) return cardCache.get(card.n);
  const c = off(920, 640), g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#f6f1e3'; roundRect(g, 0, 0, w, h, 26); g.fill();
  g.save(); roundRect(g, 0, 0, w, h, 26); g.clip();
  g.strokeStyle = 'rgba(70,110,190,0.28)'; g.lineWidth = 3;
  for (let y = 150; y < h; y += 58) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(215,38,61,0.45)'; g.beginPath(); g.moveTo(96, 0); g.lineTo(96, h); g.stroke();
  g.restore();
  g.fillStyle = '#1d2540'; g.font = '900 54px "InterX"'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillText(`EXPERIMENT #${card.n}`, 130, 102);
  const fit = (text, size, maxW, font = 'Lilita One') => { let s = size; g.font = `${s}px "${font}"`; while (g.measureText(text).width > maxW && s > 30) { s -= 3; g.font = `${s}px "${font}"`; } return s; };
  g.fillStyle = '#121212'; fit(card.label, 104, w - 180); g.fillText(card.label, 130, 300);
  if (card.result === 'BOOM') {
    // a cartoon blast instead of a result
    const cx = 330, cy = 460, n = 14;
    g.beginPath();
    for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? 70 : 140; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr * 0.8); }
    g.closePath(); g.fillStyle = '#ff8a1f'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#111'; g.stroke();
    g.fillStyle = '#ffe14d'; g.font = '92px "Anton"'; g.textAlign = 'center'; g.fillText('BOOM', cx, cy + 32); g.textAlign = 'left';
  } else {
    g.fillStyle = '#d7263d'; fit('\u2192 ' + card.result, 92, w - 200); g.fillText('\u2192 ' + card.result, 130, 440);
  }
  cardCache.set(card.n, c);
  return c;
}
export function drawCard(ctx, card, t) {
  const c = cardCanvas(card);
  const u = seg(t, card.t0, card.t0 + 0.07);
  const r = mulberry32(card.n * 31);
  const rot = (r() - 0.5) * 0.12, dx = (r() - 0.5) * 60, dy = (r() - 0.5) * 50;
  ctx.save();
  ctx.translate(W / 2 + dx, 960 + dy); ctx.rotate(rot); ctx.scale(1.08 - 0.08 * easeOut(u), 1.08 - 0.08 * easeOut(u));
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.drawImage(c, -c.width / 2, -c.height / 2);
  ctx.restore();
  // its little FAILED stamp
  if (card.result !== 'BOOM') drawStamp(ctx, t, card.t0 + Math.min(0.03, (card.t1 - card.t0) * 0.3), card.t1 + 0.01, ['FAILED'], '#d7263d', { y: 1140 + dy, x: 700 + dx, rot: -0.28 + rot, scale: 0.42 });
}

// Progress HUD: 23 boxes. Grey = still to try, white = trying it now, red = failed,
// green = it worked. It loses power with the town and comes back with the sign.
export function drawHud(ctx, t, TL) {
  const B = TL.beats, M = TL.montage;
  const S = Object.fromEntries(TL.lines.map((l) => [l.id, l]));
  if (t < B.title + 0.2 || t >= B.loop) return;
  if (t >= B.cut0 + 0.25 && t < B.success) return;
  if (t >= B.success + 1.2) return;
  const fails = { 1: B.fail1, 2: B.fail2, 3: B.fail3 };
  M.forEach((c) => (fails[c.n] = c.t0 + Math.min(0.05, (c.t1 - c.t0) * 0.5)));
  let cur = 0;
  if (t >= S.e1.start) cur = 1; if (t >= S.e2.start) cur = 2; if (t >= S.e3.start) cur = 3;
  for (const c of M) if (t >= c.t0) cur = c.n;
  if (t >= S.f1.start) cur = 23;
  const won = t >= B.success;
  const nFail = Object.values(fails).filter((ft) => t >= ft).length;
  const a = seg(t, B.title + 0.2, B.title + 0.45) * (1 - seg(t, B.success + 1.0, B.success + 1.2)) * (t >= B.cut0 ? (t < B.cut0 + 0.25 ? (Math.floor(t * 30) % 2 ? 0.3 : 1) : 1) : 1);
  ctx.save();
  ctx.globalAlpha = a;
  const x0 = 64, y0 = 268, bw = 26, gap = 4.6;
  // label
  ctx.font = '900 36px "InterX"'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  const lab = `EXPERIMENT ${String(Math.max(1, cur)).padStart(2, '0')}/23`;
  ctx.strokeText(lab, x0, y0 - 18); ctx.fillStyle = won ? '#3ee27a' : '#ffffff'; ctx.fillText(lab, x0, y0 - 18);
  const lw = ctx.measureText(lab).width;
  const ft = won ? 'IT WORKED' : `FAILS: ${nFail}`;
  ctx.font = '900 30px "InterX"';
  ctx.strokeText(ft, x0 + lw + 22, y0 - 18); ctx.fillStyle = won ? '#3ee27a' : '#ff4458'; ctx.fillText(ft, x0 + lw + 22, y0 - 18);
  for (let n = 1; n <= 23; n++) {
    const x = x0 + (n - 1) * (bw + gap), y = y0;
    let col = 'rgba(255,255,255,0.22)', pop = 0, k = 1;
    if (n === 23 && won) { col = '#3ee27a'; pop = Math.exp(-(t - B.success) * 7); }
    else if (fails[n] !== undefined && t >= fails[n]) { col = '#ff2e44'; pop = Math.exp(-(t - fails[n]) * 12); }
    else if (n === cur) { col = '#ffffff'; k = 0.75 + 0.25 * Math.sin(t * 14); }
    const sz = bw * (1 + 0.7 * pop);
    ctx.globalAlpha = a * k;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(ctx, x + bw / 2 - sz / 2 - 2, y - 2 + bw / 2 - sz / 2, sz + 4, sz + 4, 7); ctx.fill();
    ctx.fillStyle = col; roundRect(ctx, x + bw / 2 - sz / 2, y + bw / 2 - sz / 2, sz, sz, 6); ctx.fill();
    if (n === 23 && !won && cur === 23) { ctx.lineWidth = 3; ctx.strokeStyle = '#ffd23f'; roundRect(ctx, x - 3, y - 3, bw + 6, bw + 6, 8); ctx.stroke(); }
  }
  ctx.restore();
}

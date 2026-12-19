// Frame loop for "Loop 49: next time": picks the shot for time t, poses that
// set, renders it with bloom, then draws captions, stamps, cards and the end card.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildParty } from './story.js';
import { buildV4Town, buildMoon } from './story_v4.js';
import { drawCaption, wordTimes, drawVignette, drawFlash, drawReveal, drawStamp, stampKick, drawStatus } from './overlay.js';
import { seg, lerp, easeInOut, easeOut } from './lib.js';

const W = 1080, H = 1920;
const q = new URLSearchParams(location.search);
const SCALE = parseFloat(q.get('scale') || '1');
const NOCAP = q.get('nocap') === '1';

const cfg = await (await fetch('/config.json')).json();
const TL = await (await fetch('/timeline.json')).json();
let VO = null;
try { const r = await fetch('/out/vo_timing.json'); if (r.ok) VO = await r.json(); } catch (e) { /* captions fall back to timeline */ }

await Promise.all([
  document.fonts.load('92px "Lilita One"'), document.fonts.load('200px "Anton"'),
  document.fonts.load('800 40px "InterX"'), document.fonts.load('900 40px "InterX"'),
  document.fonts.load('800 40px "NotoDeva"', '\u0936\u0942\u0932\u093f\u0928\u0940'),
]);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(Math.round(W * SCALE), Math.round(H * SCALE), false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const rt = new THREE.WebGLRenderTarget(Math.round(W * SCALE), Math.round(H * SCALE), { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(1);
composer.setSize(Math.round(W * SCALE), Math.round(H * SCALE));
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 900);
const SETS = { town: buildV4Town(), moon: buildMoon(), party: buildParty(TL) };
const renderPass = new RenderPass(SETS.town.scene, camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SCALE / 2, H * SCALE / 2), 0.5, 0.5, 0.85);
composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());
const tgt = new THREE.Vector3();
const V = (a) => new THREE.Vector3(...a);
const B = TL.beats, C = TL.ctaTime, DUR = TL.duration, R = B.burst;
const DUSK = { atmos: 'dusk' };
const SHOTS = [
  [0, B.l2, 'town', 'v4hook', [12, 12, 10], [8, 7.5, 1], [3, 2.5, -9], [2.6, 3.0, -11], 62, 50, 0.7, { crash: B.manCrash }],
  [B.l2, B.l3, 'town', 'v4stare', [11, 10, -3], [7, 8, -7], [3.5, 2.5, -13], [-1.5, 4.0, -20], 54, 46, 0.5, { crash: B.bunCrash, stare: B.stare }],
  [B.l3, B.l4, 'town', 'v4env', [7, 7, -7], [5.5, 6.2, -9.5], [0.2, 4.2, -20], [0.4, 4.2, -20], 44, 40, 0.2, { ask: B.jake1 }],
  [B.l4, B.l5, 'town', 'v4hair', [8, 7.5, -6], [6.5, 6.5, -8.5], [0.8, 3.4, -20.5], [1.0, 3.4, -20.5], 50, 46, 0.35, { crash: B.hairCrash, stuff: B.stuff, back: B.back }],
  [B.l5, B.l6, 'town', 'v4gran', [-6, 8, -4], [-4.5, 6.5, -7.5], [1.5, 2.8, -21], [1.2, 2.6, -21], 54, 48, 0.35, { stop: B.ambStop, hand: B.granHand }],
  [B.l6, B.l7, 'town', 'v4dead', [5, 14, -8], [3.5, 11, -11], [-1.5, 1.5, -20], [-1.5, 2.0, -20.4], 54, 48, 0.25],
  [B.l7, B.l8, 'moon', 'moon', [-9, 7, 19], [-6, 6, 15], [1, 4, -1], [2, 4.5, -1], 46, 42, 0.25],
  [B.l8, B.l9, 'town', 'v4out', [2, 6, -10], [0.5, 5.2, -12.5], [-5.6, 2.6, -20], [-5.3, 3.0, -19.6], 48, 44, 0.15, DUSK],
  [B.l9, R, 'town', 'v4letter', [0, 6.5, -12], [-1.0, 6.0, -13.5], [-4.7, 3.4, -19.4], [-4.7, 3.4, -19.4], 46, 40, 0.15, Object.assign({ read: B.read, jake: B.jake2 }, DUSK)],
  [R, B.card, 'party', 'burst', [7, 11, 16], [6, 9.5, 13.5], [0, 3.8, 0], [0, 4.0, 0], 62, 56, 0.6],
  [B.card, B.jake3, 'party', 'cheer', [0, 11, 18], [0, 12.5, 21], [0, 5, -4], [0, 6, -4], 54, 56, 0.3],
  [B.jake3, B.l10, 'party', 'jake', [-0.8, 5.0, 11.2], [-1.0, 5.0, 10.4], [-1.8, 4.7, 6.4], [-1.8, 4.7, 6.4], 36, 33, 0.2],
  [B.l10, DUR + 1, 'party', 'found', [1.4, 5.2, 8.6], [1.1, 5.0, 7.6], [0.8, 4.3, 3.6], [0.8, 4.3, 3.6], 38, 30, 0.3],
];
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');
const BPS = TL.bpm / 60;
const IMPACTS = [B.manCrash, B.bunCrash, B.hairCrash, B.ambStop, R, B.busy];
const PUNCH = IMPACTS.map((x) => [x, 10]);
for (const line of TL.lines) { const wt = wordTimes(line, VO && VO[line.id]); line.cap.split(' ').forEach((w, i) => { if (line.hl && line.hl.includes(w)) PUNCH.push([wt[i], 5]); }); }
const CUTS = SHOTS.map((s) => s[0]);

function pickShot(t) { return SHOTS.find((r) => t >= r[0] && t < r[1]) || SHOTS[SHOTS.length - 1]; }
function setCamera(t) {
  const s = pickShot(t);
  const u = s === SHOTS[0] ? easeOut(0.18 + 0.82 * seg(t, s[0], s[1])) : easeOut(seg(t, s[0], s[1]));
  camera.position.lerpVectors(V(s[4]), V(s[5]), u); tgt.lerpVectors(V(s[6]), V(s[7]), u);
  let fov = lerp(s[8], s[9], u); const k = s[10];
  camera.position.x += k * (0.05 * Math.sin(t * 1.7) + 0.02 * Math.sin(t * 4.3));
  camera.position.y += k * (0.035 * Math.sin(t * 2.1 + 1.2) + 0.015 * Math.sin(t * 5.1));
  camera.lookAt(tgt);
  if (s[2] === 'party') { const bf = ((((t - R) * BPS) % 1) + 1) % 1; fov -= 2.4 * Math.exp(-bf * 7); }
  for (const [tp, amt] of PUNCH) { const d = t - tp; if (d >= 0 && d < 0.45) fov -= amt * Math.exp(-d * 11); }
  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
  return { cam: camera.position.clone(), scene: s[2], mode: s[3], opt: s[11] || {}, t0: s[0], t1: s[1], u: seg(t, s[0], s[1]), age: t - s[0], ts: t, first: s === SHOTS[0] };
}
function bubble(ctx, t, t0, t1, text, x, y) {
  if (t < t0 || t > t1) return;
  const k = easeOut(seg(t, t0, t0 + 0.12)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.05);
  ctx.font = '74px "Lilita One"'; const w = ctx.measureText(text).width + 70;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.roundRect(-w / 2, -70, w, 120, 40); ctx.moveTo(-30, 50); ctx.lineTo(-60, 110); ctx.lineTo(10, 50); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -8); ctx.restore();
}
function letter(ctx, t, t0, t1) {
  if (t < t0 || t > t1) return;
  const k = easeOut(seg(t, t0, t0 + 0.3)); ctx.save(); ctx.translate(W / 2, 1000 + 300 * (1 - k)); ctx.rotate(-0.04); ctx.globalAlpha = k;
  ctx.fillStyle = '#fff6df'; ctx.shadowColor = 'rgba(255,200,90,0.9)'; ctx.shadowBlur = 60; ctx.fillRect(-420, -300, 840, 600); ctx.shadowBlur = 0;
  ctx.strokeStyle = '#e3cf9f'; ctx.lineWidth = 3; for (let y = -200; y < 280; y += 90) { ctx.beginPath(); ctx.moveTo(-360, y + 40); ctx.lineTo(360, y + 40); ctx.stroke(); }
  ctx.fillStyle = '#1f3b70'; ctx.textAlign = 'left'; ctx.font = '58px "Lilita One"';
  const L = ['Past you booked', 'the EARLY BIRD.', "You'll say you're busy.", 'Go anyway.', '— You'];
  L.forEach((s, i) => { const a = seg(t, t0 + 0.25 + i * 0.22, t0 + 0.4 + i * 0.22); ctx.globalAlpha = k * a; ctx.fillStyle = i === 1 ? '#c8102e' : '#1f3b70'; ctx.fillText(s, i === 4 ? 120 : -350, -190 + i * 90); });
  ctx.restore();
}

window.renderFrame = (t) => {
  const shot = setCamera(t);
  const set = SETS[shot.scene];
  set.update(t, shot);
  renderPass.scene = set.scene;
  const [ex, bs, br, bth] = set.look;
  renderer.toneMappingExposure = shot.opt.atmos === 'dusk' ? 1.3 : ex; bloom.strength = bs; bloom.radius = br; bloom.threshold = bth;
  composer.render();
  // zoom-through transitions: the shot rushes in at its end, the next lands zoomed and twisted, then settles
  const ci = CUTS.reduce((a2, c2, i2) => (t >= c2 ? i2 : a2), 0), nc = CUTS[ci + 1] ?? 1e9, dn = nc - t, dc = t - CUTS[ci];
  const pre = dn < 0.14 ? Math.pow(1 - dn / 0.14, 2) : 0, post = ci > 0 && dc < 0.28 ? 1 - easeOut(dc / 0.28) : 0;
  let z = 1 + 0.28 * pre + 0.32 * post;
  const rot = (ci % 2 ? 1 : -1) * (0.05 * post) + (ci % 2 ? -1 : 1) * 0.03 * pre;
  for (const ti of IMPACTS) { const d = t - ti; if (d >= 0 && d < 0.3) z = Math.max(z, 1 + 0.05 * Math.exp(-d * 14)); }
  const sh = IMPACTS.reduce((a, ti) => { const d = t - ti; return d >= 0 && d < 0.35 ? a + 26 * Math.exp(-d * 12) : a; }, 0);
  const dx = sh * Math.sin(t * 97), dy = sh * Math.cos(t * 83);
  ctx.filter = 'saturate(1.18) contrast(1.05)';
  ctx.save(); ctx.translate(W / 2 + dx, H / 2 + dy); ctx.rotate(rot); ctx.drawImage(renderer.domElement, -W * z / 2, -H * z / 2, W * z, H * z); ctx.restore();
  ctx.filter = 'none';
  if (pre > 0.5 || post > 0.6) drawFlash(ctx, 0.25 * Math.max(pre, post), '255,255,255');
  drawVignette(ctx, shot.scene === 'party' ? 0.8 : 1);
  for (const ti of IMPACTS) { const d = t - ti; if (d >= 0 && d < 0.14) drawFlash(ctx, 0.45 * Math.exp(-d * 26), '255,255,255'); }
  if (t >= R && t < R + 0.25) drawFlash(ctx, 0.9 * (1 - seg(t, R, R + 0.25)), '255,250,235');
  if (t >= B.busy) drawFlash(ctx, 0.9 * seg(t, B.busy, DUR), '255,255,255');
  if (!NOCAP) {
    bubble(ctx, t, -0.2, B.manCrash + 0.6, "I'M DROWNING IN WORK!", 640, 1180);
    bubble(ctx, t, B.l2 - 0.05, B.bunCrash + 0.3, "I'M STARVING!", 700, 1180);
    const red = '#ff2e44';
    [['EXCUSE #1', B.l4, B.l5], ['EXCUSE #2', B.l5, B.l6], ['EXCUSE #3', B.l6, B.l7], ['EXCUSE #4', B.l7, B.l8]]
      .forEach(([s2, a2, b2]) => drawStamp(ctx, t, a2 + 0.05, b2 - 0.02, [s2], red, { y: 1460, rot: 0.06, scale: 0.7 }));
    drawStamp(ctx, t, B.l8 + 0.1, B.l9 - 0.02, ['EXCUSES LEFT: 0'], red, { y: 1460, rot: -0.05, scale: 0.7 });
    letter(ctx, t, B.read, R - 0.05);
    for (const line of TL.lines) if (line.cap) drawCaption(ctx, line, t, VO && VO[line.id]);
    if (t >= C && t < B.jake3) drawReveal(ctx, t, C, cfg);
  }
  return out.toDataURL('image/jpeg', 0.93);
};

window.__ready = true;

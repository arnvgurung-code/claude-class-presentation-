// Frame loop for "The disappearances": picks the shot for time t, poses that
// set, renders it with bloom, then draws captions, stamps, cards and the end card.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildTown } from './town.js';
import { buildClub } from './club.js';
import { buildRoom, buildRoof, buildRoad, makePoster } from './sets.js';
import { drawCaption, wordTimes, drawVignette, drawFlash, drawReveal, drawBinocular, drawStamp, stampKick, drawHud, drawStatus, drawPowerVision } from './overlay.js';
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
const SETS = {
  town: buildTown(cfg, TL), room: buildRoom(cfg, TL), roof: buildRoof(cfg, TL), road: buildRoad(cfg, TL), club: buildClub(cfg, TL),
};
{ const pt = makePoster(2.2); pt.position.set(-3.2, 4.2, 44); SETS.town.scene.add(pt);
  const pr = makePoster(1.0); pr.position.set(2.9, 3.4, 5.5); pr.rotation.y = Math.PI + 0.35; SETS.road.scene.add(pr); }
const renderPass = new RenderPass(SETS.town.scene, camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SCALE / 2, H * SCALE / 2), 0.85, 0.55, 0.82);
composer.addPass(renderPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// exposure and bloom per set: [exposure, strength, radius, threshold]
const LOOK = { town: [1.08, 0.85, 0.55, 0.82], room: [1.0, 0.32, 0.4, 0.9], roof: [1.06, 0.55, 0.45, 0.86], road: [1.08, 0.6, 0.5, 0.85], club: [1.0, 0.5, 0.45, 0.9] };

const out = document.createElement('canvas');
out.width = W; out.height = H;
document.body.appendChild(out);
const ctx = out.getContext('2d');

const V = (a) => new THREE.Vector3(...a);
const B = TL.beats, R = TL.revealTime, C = TL.ctaTime, DUR = TL.duration, BT = 60 / TL.bpm;
const L = Object.fromEntries(TL.lines.map((l) => [l.id, l]));
const CL = B.club;
// shot list: [start, end, set, camPos0, camPos1, target0, target1, fov0, fov1, shadowFocus(town), shake]
const SHOTS = [
  // bell: he jolts awake at the window. LOOP 47.
  [0, B.hookEnd, 'room', [0.5, 5.6, 21.5], [0.3, 5.3, 14.5], [0, 5.0, 6], [0, 5.0, 6], 58, 48, null, 0.5],
  // "I've lived this day 46 times": behind him, the EARLY BIRD poster by the window
  [B.hookEnd, B.m1, 'room', [0.5, 5.0, -1.2], [0.4, 4.95, -0.3], [1.2, 4.9, 4.6], [1.2, 4.9, 4.6], 54, 50, null, 0.4],
  // LOOP 3: stayed in (the poster again)
  [B.m1, B.m2, 'room', [-3.4, 6.2, -3.4], [-3.0, 6.0, -2.9], [1.6, 4.6, 5.0], [1.6, 4.6, 5.0], 52, 48, null, 0.3],
  // LOOP 9: slept through it, the town silent
  [B.m2, B.m3, 'town', [8, 22, 86], [7.4, 21.4, 83], [0.4, 3.4, 14], [-0.3, 3.8, 8], 40, 37, [0, 30, 40], 0.2],
  // LOOP 17: ran into the fog
  [B.m3, B.warn, 'road', [0.5, 4.6, -8.6], [0.4, 4.5, -7.6], [0, 3.7, 1.5], [0, 3.8, 1.5], 48, 46, null, 0.6],
  // SYSTEM WARNING over the whole town
  [B.warn, B.corridor, 'town', [0, 40, 118], [0, 38, 110], [0, 9, -40], [0, 9.5, -40], 48, 45, [0, -10, 70], 0.2],
  [B.corridor, B.chair, 'room', [3.6, 4.6, 0.4], [4.6, 4.4, 0.2], [10.5, 2.0, -0.3], [10.5, 2.0, -0.3], 50, 46, null, 0.3],
  [B.chair, B.c1, 'room', [5.8, 4.0, -1.6], [6.3, 3.8, -1.3], [10.3, 2.0, 0.6], [10.3, 2.0, 0.6], 42, 38, null, 0.2],
  // a light from the sky
  [B.c1, B.c2, 'town', [0, 30, 92], [0, 31, 88], [0, 14, -30], [0, 16, -30], 50, 48, [0, -10, 70], 0.2],
  // figures with pointed ears in the fog
  [B.c2, B.c3, 'road', [0.4, 4.5, -7.2], [0.3, 4.4, -6.4], [0, 3.8, 1.5], [0, 3.9, 1.5], 46, 44, null, 0.3],
  // tracks round the road sign
  [B.c3, B.c4, 'road', [0.4, 4.5, -7.2], [-2.6, 6.0, -17.5], [0, 3.8, 1.5], [-3.6, 3.6, 3.5], 46, 54, null, 0.3],
  // the hum
  [B.c4, B.follow, 'town', [8, 22, 86], [7.0, 20.5, 80], [0.4, 3.4, 14], [0, 4.4, 4], 44, 40, [0, 30, 40], 0.3],
  // LOOP 49 · FINAL: he follows the light
  [B.follow, B.cut0, 'road', [-7.5, 3.2, -2.6], [-6.9, 3.2, -2.3], [1.0, 3.8, 1.0], [0.0, 3.8, 1.0], 46, 44, null, 0.4],
  [B.cut0, B.count[0], 'town', [0, 40, 118], [0, 38.5, 113], [0, 9, -40], [0, 9, -40], 48, 46, [0, -10, 70], 0.2],
  [B.count[0], B.count[1], 'town', [1.2, 2.6, -4], [1.1, 2.6, -6], [0, 5.5, -38], [0, 5.6, -38], 46, 44, [0, -30, 24], 0.1],
  [B.count[1], B.count[2], 'town', [-3.0, 4.0, -18], [-2.8, 4.0, -19], [0, 6.5, -38], [0, 6.5, -38], 44, 42, [0, -30, 24], 0.1],
  [B.count[2], R, 'town', [0.2, 5.2, -27], [0.2, 5.2, -28], [0, 6.6, -38], [0, 6.8, -38], 44, 44, [0, -30, 24], 0],
  [R, CL, 'town', [0.4, 9.5, -16.5], [0.3, 9.6, -18.0], [0, 8.6, -38], [0, 8.8, -38], 50, 47, [0, -30, 24], 0.5],
  // elves. everybody.
  [CL, CL + 1.3, 'club', [0.3, 5.2, 11.5], [0.2, 5.3, 10.0], [0, 5.4, 1.8], [0, 5.5, 1.8], 62, 58, null, 0.4],
  [CL + 1.3, B.poster, 'club', [0.8, 10.5, -0.5], [0.6, 10.2, -1.5], [0, 4.4, -10.5], [0, 4.6, -10.5], 48, 46, null, 0.4, { beams: 0.12 }],
  // the poster from loop one: EARLY BIRD -> SOLD OUT
  [B.poster, B.loop, 'room', [1.9, 5.1, 0.6], [2.4, 5.1, 1.6], [3.4, 5.1, 5.85], [3.4, 5.1, 5.85], 50, 46, null, 0.2],
];
const tgt = new THREE.Vector3();
const BPS = TL.bpm / 60;

// zoom punches: every gold key word, every count, every stamp landing
const PUNCH = [];
for (const line of TL.lines) {
  const wt = wordTimes(line, VO && VO[line.id]);
  line.cap.split(' ').forEach((w, i) => { if (line.hl && line.hl.includes(w)) PUNCH.push([wt[i], line.size ? 7 : 4.5]); });
}
PUNCH.push([B.success + 0.12, 6], [B.stamp + 0.1, 7], [R, 8]);
PUNCH.sort((a, b) => a[0] - b[0]);
const IMPACTS = [B.success, B.stamp, B.warn].map((x) => x + 0.12).concat(B.count);

function pickShot(t) {
  // the last half second replays the opening shot, so the reel loops seamlessly
  if (t >= B.loop) return { s: SHOTS[0], ts: t - DUR };
  return { s: SHOTS.find((r) => t >= r[0] && t < r[1]) || SHOTS[SHOTS.length - 1], ts: t };
}

function setCamera(t) {
  const { s, ts } = pickShot(t);
  const u = easeInOut(seg(ts, s[0], s[1]));
  camera.position.lerpVectors(V(s[3]), V(s[4]), u);
  tgt.lerpVectors(V(s[5]), V(s[6]), u);
  let fov = lerp(s[7], s[8], u);
  const k = s[10];
  camera.position.x += k * (0.03 * Math.sin(t * 1.7) + 0.012 * Math.sin(t * 4.3));
  camera.position.y += k * (0.022 * Math.sin(t * 2.1 + 1.2) + 0.01 * Math.sin(t * 5.1));
  if (s === SHOTS[0]) {
    // binoculars: a slow handheld drift
    tgt.x += 0.35 * Math.sin(ts * 1.3 + 0.4) + 0.12 * Math.sin(ts * 3.7);
    tgt.y += 0.22 * Math.sin(ts * 1.9 + 1.0) + 0.08 * Math.sin(ts * 4.9);
  }
  camera.lookAt(tgt);
  // the beat hits the lens while there is a party on screen
  const bassOn = s[2] === 'club';
  if (bassOn) { const bf = ((((t - (s[2] === 'club' ? R : B.grid)) * BPS) % 1) + 1) % 1; fov -= (s[2] === 'club' ? 2.6 : 1.6) * Math.exp(-bf * 7); }
  for (const [tp, amt] of PUNCH) { const d = t - tp; if (d >= 0 && d < 0.45) fov -= amt * Math.exp(-d * 11); }
  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
  return { scene: s[2], shadow: s[9], camera, opt: s[11] || {}, age: ts - s[0], first: s === SHOTS[0] };
}

const STAMP_TIMES = [B.success, B.stamp, B.m1, B.m2, B.m3, B.follow];
window.renderFrame = (t) => {
  const shot = setCamera(t);
  const set = SETS[shot.scene];
  set.update(t, shot);
  renderPass.scene = set.scene;
  const [ex, bs, br, bth] = LOOK[shot.scene];
  renderer.toneMappingExposure = ex;
  bloom.strength = bs; bloom.radius = br; bloom.threshold = bth;
  if (shot.scene === 'town' && t >= R && t < CL) { bloom.strength = 0.5 + 0.2 * Math.exp(-(t - R) * 2); bloom.radius = 0.42; bloom.threshold = 0.86; }
  composer.render();

  // stamps and the explosion kick the frame; every cut lands with a small snap zoom
  let [dx, dy] = stampKick(t, STAMP_TIMES);
  let z = shot.first ? 1 : 1 + 0.06 * Math.exp(-shot.age * 22);
  if (dx || dy) z = Math.max(z, 1 + (2 * Math.max(Math.abs(dx), Math.abs(dy)) + 8) / W);
  ctx.filter = 'saturate(1.18) contrast(1.06)';
  ctx.drawImage(renderer.domElement, (W - W * z) / 2 + dx, (H - H * z) / 2 + dy, W * z, H * z);
  ctx.filter = 'none';
  // glitch resets between loops
  const GL = [B.m2, B.m3, B.warn];
  let gk = 0; for (const g of GL) { const d = t - g; if (d > -0.12 && d < 0.18) gk = Math.max(gk, 1 - Math.abs(d) / 0.18); }
  if (gk > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5 * gk;
    ctx.drawImage(renderer.domElement, (W - W * z) / 2 + 22 * gk, (H - H * z) / 2, W * z, H * z);
    ctx.drawImage(renderer.domElement, (W - W * z) / 2 - 22 * gk, (H - H * z) / 2 + 6, W * z, H * z);
    ctx.restore();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(${i % 2 ? '255,40,70' : '60,255,140'},${0.25 * gk})`; ctx.fillRect(0, ((i * 397 + Math.floor(t * 60) * 131) % H), W, 18 + (i * 37) % 60); }
  }
  // a light from the sky
  if (t >= B.c1 && t < B.c2) {
    const k = seg(t, B.c1, B.c1 + 0.3);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(90,255,140,${0.55 * k})`); g.addColorStop(1, 'rgba(90,255,140,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.beginPath();
    const cx = W / 2 + 60 * Math.sin(t * 1.4); ctx.moveTo(cx - 40, 0); ctx.lineTo(cx + 40, 0); ctx.lineTo(cx + 260, H * 0.72); ctx.lineTo(cx - 260, H * 0.72); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // figures with pointed ears, far off in the fog
  if (t >= B.c2 && t < B.c3) {
    const k = seg(t, B.c2, B.c2 + 0.4);
    ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.filter = 'blur(3px)'; ctx.fillStyle = '#0b1410';
    [[0.12, 0.62], [0.24, 0.7], [0.86, 0.66]].forEach(([fx, sc]) => {
      const x = W * fx, y = H * 0.5, s2 = 70 * sc;
      ctx.fillRect(x - s2 * 0.45, y - s2 * 1.2, s2 * 0.9, s2 * 1.5); ctx.fillRect(x - s2 * 0.38, y - s2 * 2.0, s2 * 0.76, s2 * 0.72);
      ctx.beginPath(); ctx.moveTo(x - s2 * 0.38, y - s2 * 1.8); ctx.lineTo(x - s2 * 0.85, y - s2 * 2.35); ctx.lineTo(x - s2 * 0.38, y - s2 * 1.55); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + s2 * 0.38, y - s2 * 1.8); ctx.lineTo(x + s2 * 0.85, y - s2 * 2.35); ctx.lineTo(x + s2 * 0.38, y - s2 * 1.55); ctx.fill();
    });
    ctx.restore();
  }
  drawVignette(ctx, shot.scene === 'club' ? 0.8 : 1);
  // the bell: black, then he jolts awake (and again at the loop)
  if (t < 0.4) { ctx.fillStyle = `rgba(0,0,0,${1 - seg(t, 0.12, 0.4)})`; ctx.fillRect(0, 0, W, H); }
  if (t >= B.loop - 0.25 && t < B.loop + 0.3) { const k = t < B.loop ? seg(t, B.loop - 0.25, B.loop) : 1 - seg(t, B.loop + 0.05, B.loop + 0.3); ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H); }
  if (t >= R && t < R + 0.2) drawFlash(ctx, 0.25 * (1 - seg(t, R, R + 0.15)), '220,255,230');
  for (const ti of IMPACTS) { const d = t - ti; if (d >= 0 && d < 0.12) drawFlash(ctx, 0.3 * Math.exp(-d * 30), '255,255,255'); }

  if (!NOCAP) {
    const red = '#ff2e44';
    drawStamp(ctx, t, 0.35, B.hookEnd, ['7:00 AM \u00B7 23 DEC'], '#ffffff', { y: 1660, rot: -0.04, scale: 0.7 });
    drawStamp(ctx, t, 0.5, B.m1, ['LOOP 47'], red, { y: 1250, rot: -0.12 });
    [['LOOP 3', B.m1, B.m2], ['LOOP 9', B.m2, B.m3], ['LOOP 17', B.m3, B.warn], ['LOOP 49 \u00B7 FINAL', B.follow, B.cut0]].forEach(([s2, a2, b2]) => drawStamp(ctx, t, a2, b2, [s2], red, { y: 1250, rot: 0.1 }));
    drawStatus(ctx, t, B.warn, B.corridor, 'SYSTEM WARNING', '2 LOOPS REMAINING', 'then you stay here. forever.', { y: 1150, color: red });
    drawStatus(ctx, t, B.success, CL, 'LOOP BROKEN', 'DEC 23 \u00B7 CLEARED', null, { y: 1520, color: '#3ee27a' });
    drawStamp(ctx, t, B.stamp, B.loop, ['SOLD OUT', 'FULL PRICE'], red, { y: 1250, rot: -0.16 });
    for (const line of TL.lines) drawCaption(ctx, line, t, VO && VO[line.id]);
    if (t >= C) drawReveal(ctx, t, C, cfg);
  }
  return out.toDataURL('image/jpeg', 0.93);
};

window.__ready = true;

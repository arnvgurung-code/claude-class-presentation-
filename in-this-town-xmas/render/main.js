// Frame loop for "The party experiment": picks the shot for time t, poses that
// set, renders it with bloom, then draws captions, stamps, cards and the end card.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildTown } from './town.js';
import { buildClub } from './club.js';
import { buildRoom, buildRoof, buildRoad } from './sets.js';
import { drawCaption, wordTimes, drawVignette, drawFlash, drawReveal, drawBinocular, drawStamp, stampKick, drawCard, drawHud } from './overlay.js';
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
  // the hook: binocular POV over the town, everybody heading out to party
  [0, L.l2.start, 'town', [8, 22, 86], [7.4, 21.4, 83], [0.4, 3.4, 14], [-0.3, 3.8, 8], 34, 31, [0, 30, 40], 0],
  // "...except me." push in on his window: the only lit one in the hostel
  [L.l2.start, 4.62, 'room', [0.5, 5.6, 21.5], [0.3, 5.3, 13.5], [0, 5.0, 6], [0, 5.0, 6], 58, 46, null, 0.5],
  // "so I did what any student would do." He turns round, clipboard, goggles
  [4.62, B.title, 'room', [0.5, 5.0, -1.2], [0.35, 4.95, -0.4], [0, 4.75, 4.6], [0, 4.8, 4.6], 52, 48, null, 0.4],
  // EXPERIMENT #1: a party in my room (wide, then low under the disco ball)
  [B.title, 8.35, 'room', [0.5, 5.3, 5.5], [0.35, 5.1, 4.8], [0.2, 4.4, -2.4], [0.2, 4.5, -2.4], 68, 64, null, 0.35],
  [8.35, B.scratch1, 'room', [3.6, 5.0, 4.2], [3.2, 5.0, 3.8], [-0.2, 4.6, -1.8], [-0.2, 4.7, -1.8], 58, 55, null, 0.35],
  // record scratch: punch in on the freeze
  [B.scratch1, B.door, 'room', [0.4, 5.1, 4.4], [0.4, 5.1, 4.3], [0.3, 4.65, -1.3], [0.3, 4.65, -1.3], 44, 43, null, 0],
  // ...the warden
  [B.door, B.roof, 'room', [0.6, 4.8, 2.6], [1.0, 4.8, 2.4], [7.3, 4.6, 0.1], [7.3, 4.7, 0.1], 46, 43, null, 0.3],
  // EXPERIMENT #2: the roof (wide, then round the dancers)
  [B.roof, 13.3, 'roof', [1.2, 7.4, 8.2], [0.8, 7.0, 7.4], [0, 3.8, -2.5], [0, 4.0, -2.5], 60, 57, null, 0.4],
  [13.3, B.scratch2, 'roof', [-4.8, 5.8, 7.6], [-4.0, 6.0, 7.0], [0, 4.0, -0.8], [0.2, 4.1, -0.8], 52, 50, null, 0.4],
  // ...the monkeys: freeze, the raid over the back wall, the heist up close
  [B.scratch2, B.monkeys, 'roof', [0.6, 5.6, 6.0], [0.6, 5.6, 5.8], [0, 4.6, -0.5], [0, 4.6, -0.5], 50, 49, null, 0],
  [B.monkeys, B.monkeys + 0.85, 'roof', [0.8, 10.5, 9.5], [0.7, 10.3, 9.0], [0.8, 2.4, -5.5], [0.8, 2.6, -5.5], 62, 60, null, 0.5],
  [B.monkeys + 0.85, B.road, 'roof', [8.6, 5.2, 2.2], [8.2, 5.0, 1.6], [4.2, 3.0, -3.6], [4.4, 3.0, -3.6], 52, 49, null, 0.5],
  // EXPERIMENT #3: wait for snow... (he looks up: a perfectly clear sky)
  [B.road, 18.2, 'road', [0.5, 4.6, -8.6], [0.4, 4.5, -7.6], [0, 3.7, 1.5], [0, 3.8, 1.5], 48, 46, null, 0.3],
  [18.2, L.r3.start, 'road', [0, 4.2, 4.3], [0, 4.2, 4.3], [10, 40, 32], [14, 41, 31], 64, 62, null, 0.2],
  // ...it never snows here (the leaf, then the pull-back finds the road sign)
  [L.r3.start, L.m1.start, 'road', [0.4, 4.5, -7.2], [-2.6, 6.0, -17.5], [0, 3.8, 1.5], [-3.6, 3.6, 3.5], 46, 54, null, 0.3],
  // EXPERIMENTS #4 to #22 (the cards move the camera per card, below)
  [L.m1.start, B.boom, 'room', [0.3, 5.0, -4.9], [0.3, 5.0, -4.6], [0, 4.5, 0.6], [0, 4.5, 0.6], 60, 58, null, 0],
  // BOOM. "Don't ask."
  [B.boom, B.final, 'room', [0.25, 5.05, -3.4], [0.2, 5.05, -3.0], [0, 4.95, 0.6], [0, 5.0, 0.6], 44, 41, null, 0.2],
  // EXPERIMENT #23. Final attempt.
  [B.final, B.cut0, 'room', [0.3, 5.0, -1.0], [0.1, 4.95, 1.2], [0, 4.8, 4.6], [0, 4.8, 4.6], 50, 44, null, 0.1],
  // the power cut runs down the hills and across the town
  [B.cut0, B.count[0], 'town', [0, 40, 118], [0, 38.5, 113], [0, 9, -40], [0, 9, -40], 48, 46, [0, -10, 70], 0.2],
  // 3 · 2 · 1 in the dark: the warden, the monkey, Santa, all looking up
  [B.count[0], B.count[1], 'room', [3.0, 4.8, -1.8], [3.2, 4.8, -1.6], [7.5, 5.3, 0.1], [7.5, 5.3, 0.1], 44, 42, null, 0.1],
  [B.count[1], B.count[2], 'roof', [-5.0, 6.9, -4.2], [-5.1, 6.9, -4.6], [-6.6, 6.6, -9.2], [-6.6, 6.6, -9.2], 44, 42, null, 0.1],
  [B.count[2], B.silence, 'road', [0.4, 5.4, -6.0], [0.3, 5.4, -5.6], [-0.4, 5.7, 1.0], [-0.4, 5.7, 1.0], 46, 44, null, 0.1],
  // silence: he looks up too
  [B.silence, R, 'room', [0.15, 4.6, 1.0], [0.15, 4.6, 1.2], [0, 5.3, 4.6], [0, 5.3, 4.6], 48, 48, null, 0],
  // THE REVEAL: one sign comes on in the whole dark town
  [R, CL, 'town', [0.4, 9.5, -16.5], [0.3, 9.6, -18.0], [0, 8.6, -38], [0, 8.8, -38], 50, 47, [0, -30, 24], 0.5],
  // inside: everybody's here (even the warden, even the monkeys)
  [CL, CL + 1.9, 'club', [0.3, 5.2, 11.5], [0.2, 5.3, 10.0], [0, 4.2, 1.8], [0, 4.3, 1.8], 62, 58, null, 0.4],
  [CL + 1.9, C, 'club', [0.8, 10.5, -0.5], [0.6, 10.2, -1.5], [0, 4.4, -10.5], [0, 4.6, -10.5], 48, 46, null, 0.4, { beams: 0.12 }],
  [C, B.loop, 'club', [0.6, 6.8, 16], [0.4, 7.0, 14], [0, 7.4, -5], [0, 7.6, -5], 60, 58, null, 0.3],
];
const tgt = new THREE.Vector3();
const BPS = TL.bpm / 60;

// zoom punches: every gold key word, every count, every stamp landing
const PUNCH = [];
for (const line of TL.lines) {
  const wt = wordTimes(line, VO && VO[line.id]);
  line.cap.split(' ').forEach((w, i) => { if (line.hl && line.hl.includes(w)) PUNCH.push([wt[i], line.size ? 7 : 4.5]); });
}
for (const tp of [B.fail1, B.fail2, B.fail3, B.success]) PUNCH.push([tp + 0.12, 6]);
PUNCH.push([B.title + 0.12, 5], [R, 8]);
PUNCH.sort((a, b) => a[0] - b[0]);
const IMPACTS = [B.fail1, B.fail2, B.fail3, B.success, B.title].map((x) => x + 0.12).concat(B.count);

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
  // montage: every card is its own snap framing
  const card = TL.montage.find((c) => t >= c.t0 && t < c.t1);
  if (card && s[2] === 'room') {
    const n = card.n;
    camera.position.x += 1.1 * Math.sin(n * 2.3); camera.position.y += 0.5 * Math.sin(n * 1.7);
    fov += 9 * Math.sin(n * 3.1);
    if (n === 11) { fov = 36 + 6 * seg(t, card.t0, card.t1); tgt.y += 0.4; }
  }
  camera.lookAt(tgt);
  // the beat hits the lens while there is a party on screen
  const party = (s[2] === 'room' && t >= B.title + 0.3 && t < B.scratch1) || (s[2] === 'roof' && t >= B.roof && t < B.scratch2) || s[2] === 'club';
  if (party) { const bf = ((((t - (s[2] === 'club' ? R : B.grid)) * BPS) % 1) + 1) % 1; fov -= 2.6 * Math.exp(-bf * 7); }
  for (const [tp, amt] of PUNCH) { const d = t - tp; if (d >= 0 && d < 0.45) fov -= amt * Math.exp(-d * 11); }
  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
  return { scene: s[2], shadow: s[9], camera, opt: s[11] || {}, age: ts - s[0], first: s === SHOTS[0] };
}

const STAMP_TIMES = [B.fail1, B.fail2, B.fail3, B.success, B.title];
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
  const bt = t - B.boom;
  if (bt >= 0 && bt < 0.45) { const e = Math.exp(-bt * 9); dx += 34 * e * Math.sin(bt * 83); dy += 28 * e * Math.cos(bt * 71); }
  let z = shot.first ? 1 : 1 + 0.06 * Math.exp(-shot.age * 22);
  if (dx || dy) z = Math.max(z, 1 + (2 * Math.max(Math.abs(dx), Math.abs(dy)) + 8) / W);
  ctx.filter = 'saturate(1.18) contrast(1.06)';
  ctx.drawImage(renderer.domElement, (W - W * z) / 2 + dx, (H - H * z) / 2 + dy, W * z, H * z);
  ctx.filter = 'none';
  drawVignette(ctx, shot.scene === 'club' ? 0.8 : 1);

  // binocular POV for the hook, and the iris back into it at the loop
  if (t < L.l2.start) drawBinocular(ctx, 1);
  if (t >= B.loop) drawBinocular(ctx, easeOut(seg(t, B.loop + 0.04, B.loop + 0.4)));

  // the explosion: white-orange flash
  if (bt >= 0 && bt < 0.5) drawFlash(ctx, 1 - seg(t, B.boom + 0.05, B.boom + 0.45), '255,228,190');
  // strobe hit when the sign comes on
  if (t >= R && t < R + 0.2) drawFlash(ctx, 0.25 * (1 - seg(t, R, R + 0.15)), '255,236,248');
  // impact frames: a white hit on every stamp and count
  for (const ti of IMPACTS) { const d = t - ti; if (d >= 0 && d < 0.12) drawFlash(ctx, 0.3 * Math.exp(-d * 30), '255,255,255'); }

  if (!NOCAP) {
    const card = TL.montage.find((c) => t >= c.t0 && t < c.t1);
    if (card) drawCard(ctx, card, t);
    drawHud(ctx, t, TL);
    drawStamp(ctx, t, B.title, B.title + 1.0, ['THE PARTY', 'EXPERIMENT'], '#ffd23f', { y: 1060, rot: -0.12, scale: 0.92 });
    drawStamp(ctx, t, B.fail1, B.roof, ['FAILED'], '#ff2e44', { y: 1240, rot: -0.2 });
    drawStamp(ctx, t, B.fail2, B.road, ['FAILED'], '#ff2e44', { y: 1240, rot: -0.2 });
    drawStamp(ctx, t, B.fail3, L.m1.start, ['FAILED'], '#ff2e44', { y: 1430, x: 470, rot: -0.2, scale: 0.78 });
    drawStamp(ctx, t, B.success, CL, ['SUCCESS'], '#3ee27a', { y: 1240, rot: -0.14 });
    for (const line of TL.lines) drawCaption(ctx, line, t, VO && VO[line.id]);
    if (t >= C && t < B.loop) drawReveal(ctx, t, C, cfg);
  }
  return out.toDataURL('image/jpeg', 0.93);
};

window.__ready = true;

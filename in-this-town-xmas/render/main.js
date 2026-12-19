// Frame loop for "The disappearances": picks the shot for time t, poses that
// set, renders it with bloom, then draws captions, stamps, cards and the end card.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildTown } from './town.js';
import { buildClub } from './club.js';
import { buildRoom, buildRoof, buildRoad } from './sets.js';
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
  // the hook: binocular POV over the town, everybody heading out (the answer, in plain sight)
  [0, B.hookEnd, 'town', [8, 22, 86], [7.4, 21.4, 83], [0.4, 3.4, 14], [-0.3, 3.8, 8], 34, 31, [0, 30, 40], 0],
  // "...people disappear." push in on his window
  [B.hookEnd, B.bed, 'room', [0.5, 5.6, 21.5], [0.3, 5.3, 13.5], [0, 5.0, 6], [0, 5.0, 6], 58, 46, null, 0.5],
  // the roommate: glitter on the empty pillow in front, him at the foot of the bed
  [B.bed, B.corridor, 'room', [-4.3, 5.0, -2.9], [-4.5, 4.8, -3.4], [-5.1, 2.5, -5.3], [-5.1, 2.5, -5.3], 46, 42, null, 0.3],
  // the whole floor: through the open door, from behind him, one party hat
  [B.corridor, B.chair, 'room', [3.6, 4.6, 0.4], [4.6, 4.4, 0.2], [10.5, 2.0, -0.3], [10.5, 2.0, -0.3], 50, 46, null, 0.3],
  // even the warden: his empty chair, cap and whistle
  [B.chair, B.legend, 'room', [5.8, 4.0, -1.6], [6.3, 3.8, -1.3], [10.3, 2.0, 0.6], [10.3, 2.0, 0.6], 42, 38, null, 0.2],
  // the legend: the hills at night, a faint glow far away
  [B.legend, B.case, 'town', [0, 40, 118], [0, 37, 104], [0, 9, -40], [0, 10, -40], 48, 44, [0, -10, 70], 0.2],
  // "so I unlocked a skill": turns round, clipboard, goggles
  [B.case, B.roof, 'room', [0.5, 5.0, -1.2], [0.35, 4.95, -0.4], [0, 4.75, 4.6], [0, 4.8, 4.6], 52, 48, null, 0.4],
  // clue #1: the roof (the party up here is over), the wristband
  [B.roof, B.band, 'roof', [0.8, 7.0, 7.4], [0.6, 6.6, 6.2], [0.6, 3.2, -9.0], [0.8, 3.0, -9.5], 56, 52, null, 0.4],
  [B.band, B.monkeys, 'roof', [2.6, 4.8, -8.6], [2.4, 4.5, -9.2], [1.5, 2.3, -12.5], [1.5, 2.3, -12.5], 30, 27, null, 0.15],
  // clue #2: up on the water tanks
  [B.monkeys, B.road, 'roof', [-2.0, 3.4, -2.6], [-2.7, 3.6, -3.7], [-8.4, 4.8, -9.4], [-8.4, 4.9, -9.4], 50, 46, null, 0.3],
  // clue #3: bass from the valley, then the pull-back finds the road sign
  [B.road, (B.road + 0.55 * (B.follow - B.road)), 'road', [0.5, 4.6, -8.6], [0.4, 4.5, -7.6], [0, 3.7, 1.5], [0, 3.8, 1.5], 48, 46, null, 0.3],
  [(B.road + 0.55 * (B.follow - B.road)), B.follow, 'road', [0.4, 4.5, -7.2], [-2.6, 6.0, -17.5], [0, 3.8, 1.5], [-3.6, 3.6, 3.5], 46, 54, null, 0.3],
  // "I followed it."
  [B.follow, B.cut0, 'road', [-7.5, 3.2, -2.6], [-6.9, 3.2, -2.3], [1.0, 3.8, 1.0], [0.0, 3.8, 1.0], 46, 44, null, 0.4],
  // the power cut runs down the hills and across the town
  [B.cut0, B.count[0], 'town', [0, 40, 118], [0, 38.5, 113], [0, 9, -40], [0, 9, -40], 48, 46, [0, -10, 70], 0.2],
  // 3 · 2 · 1: closer and closer to one dark door
  [B.count[0], B.count[1], 'town', [1.2, 2.6, -4], [1.1, 2.6, -6], [0, 5.5, -38], [0, 5.6, -38], 46, 44, [0, -30, 24], 0.1],
  [B.count[1], B.count[2], 'town', [-3.0, 4.0, -18], [-2.8, 4.0, -19], [0, 6.5, -38], [0, 6.5, -38], 44, 42, [0, -30, 24], 0.1],
  [B.count[2], R, 'town', [0.2, 5.2, -27], [0.2, 5.2, -28], [0, 6.6, -38], [0, 6.8, -38], 44, 44, [0, -30, 24], 0],
  // THE REVEAL: one sign comes on in the whole dark town
  [R, CL, 'town', [0.4, 9.5, -16.5], [0.3, 9.6, -18.0], [0, 8.6, -38], [0, 8.8, -38], 50, 47, [0, -30, 24], 0.5],
  // inside: everybody who "disappeared" (even the warden, even the monkeys)
  [CL, CL + 1.9, 'club', [0.3, 5.2, 11.5], [0.2, 5.3, 10.0], [0, 5.4, 1.8], [0, 5.5, 1.8], 62, 58, null, 0.4],
  [CL + 1.9, B.reframe, 'club', [0.8, 10.5, -0.5], [0.6, 10.2, -1.5], [0, 4.4, -10.5], [0, 4.6, -10.5], 48, 46, null, 0.4, { beams: 0.12 }],
  // "and I... was the only one who didn't": close on him
  [B.reframe, B.echo, 'club', [0.4, 5.9, 7.2], [0.3, 5.7, 5.9], [0, 5.2, 1.6], [0, 5.3, 1.6], 44, 40, null, 0.2],
  // the echo: his window, empty
  [B.echo, C, 'room', [0.5, 5.6, 21.5], [0.3, 5.3, 15.5], [0, 5.0, 6], [0, 5.0, 6], 58, 50, null, 0.3],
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
for (const tp of [B.missing1, B.missing2, B.success]) PUNCH.push([tp + 0.12, 6]);
PUNCH.push([B.casefile + 0.12, 5], [R, 8]);
PUNCH.sort((a, b) => a[0] - b[0]);
const IMPACTS = [B.missing1, B.missing2, B.success, B.casefile].concat(['clue1', 'clue2', 'clue3'].map((c) => L[c].start + 0.45 - 0.12)).map((x) => x + 0.12).concat(B.count);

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
  const bassOn = (s[2] === 'road' && t >= B.bass && t < B.cut0) || s[2] === 'club';
  if (bassOn) { const bf = ((((t - (s[2] === 'club' ? R : B.grid)) * BPS) % 1) + 1) % 1; fov -= (s[2] === 'club' ? 2.6 : 1.6) * Math.exp(-bf * 7); }
  for (const [tp, amt] of PUNCH) { const d = t - tp; if (d >= 0 && d < 0.45) fov -= amt * Math.exp(-d * 11); }
  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
  return { scene: s[2], shadow: s[9], camera, opt: s[11] || {}, age: ts - s[0], first: s === SHOTS[0] };
}

const CLUE_T = ['clue1', 'clue2', 'clue3'].map((c) => L[c].start + 0.45);
const STAMP_TIMES = [B.missing1, B.missing2, B.success, B.casefile];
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
  // the superpower: from SKILL UNLOCKED until the power cut he sees in power vision
  const pk = seg(t, B.casefile, B.casefile + 0.25) * (1 - seg(t, B.cut0, B.cut0 + 0.2));
  if (pk > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2 * pk;
    ctx.drawImage(renderer.domElement, (W - W * z) / 2 + dx + 9, (H - H * z) / 2 + dy, W * z, H * z);
    ctx.drawImage(renderer.domElement, (W - W * z) / 2 + dx - 9, (H - H * z) / 2 + dy, W * z, H * z);
    ctx.restore();
  }
  drawVignette(ctx, shot.scene === 'club' ? 0.8 : 1);

  // binocular POV for the hook, and the iris back into it at the loop
  if (t < B.hookEnd) drawBinocular(ctx, 1);
  if (t >= B.loop) drawBinocular(ctx, easeOut(seg(t, B.loop + 0.04, B.loop + 0.4)));

  // strobe hit when the sign comes on
  if (t >= R && t < R + 0.2) drawFlash(ctx, 0.25 * (1 - seg(t, R, R + 0.15)), '255,236,248');
  // impact frames: a white hit on every stamp and count
  for (const ti of IMPACTS) { const d = t - ti; if (d >= 0 && d < 0.12) drawFlash(ctx, 0.3 * Math.exp(-d * 30), '255,255,255'); }

  if (!NOCAP) {
    drawHud(ctx, t, TL);
    [['7:00 PM', B.bed, B.corridor], ['8:00 PM', B.corridor, B.chair], ['8:30 PM', B.chair, B.legend], ['8:59 PM', B.follow, B.cut0]].forEach(([s, a, b2]) => drawStamp(ctx, t, a, b2, [s], '#ffffff', { y: 1660, rot: -0.06, scale: 0.75 }));
    drawStamp(ctx, t, B.missing1, B.corridor, ['MISSING'], '#ff2e44', { y: 1240, rot: -0.18 });
    drawStamp(ctx, t, B.missing2, B.legend, ['MISSING'], '#ff2e44', { y: 1240, rot: 0.14 });
    drawPowerVision(ctx, t, pk, CLUE_T.concat([B.casefile]));
    drawStatus(ctx, t, B.casefile, B.casefile + 1.35, 'SKILL UNLOCKED', 'PARTY SENSE', "Lv.1 \u00B7 sees what others can't", { y: 1150 });
    ['WRISTBAND', 'MONKEY HATS', 'BASS'].forEach((c, i) => drawStatus(ctx, t, CLUE_T[i], CLUE_T[i] + 1.05, '+1 CLUE', c, null, { y: 1400, w: 680, color: '#ffd23f' }));
    drawStatus(ctx, t, B.success, CL, 'QUEST COMPLETE', 'FOUND 48/48', 'REWARD: EARLY BIRD TICKET', { y: 1520, color: '#3ee27a' });
    for (const line of TL.lines) drawCaption(ctx, line, t, VO && VO[line.id]);
    if (t >= C && t < B.loop) drawReveal(ctx, t, C, cfg);
  }
  return out.toDataURL('image/jpeg', 0.93);
};

window.__ready = true;

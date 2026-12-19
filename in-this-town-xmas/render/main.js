// Frame loop for "Loop 49: next time": picks the shot for time t, poses that
// set, renders it with bloom, then draws captions, stamps, cards and the end card.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildTownDay, buildRoom, buildParty } from './story.js';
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
const SETS = { town: buildTownDay(), room: buildRoom(TL), party: buildParty(TL) };
const renderPass = new RenderPass(SETS.town.scene, camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SCALE / 2, H * SCALE / 2), 0.5, 0.5, 0.85);
composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());

const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');
const V = (a) => new THREE.Vector3(...a);
const B = TL.beats, C = TL.ctaTime, DUR = TL.duration, R = B.burst;
const at = (a, b, f) => a + (b - a) * f;
const RS = [B.rs1, B.rs2, B.rs3, B.rs4, B.rs5];
const DAY = { atmos: 'day' }, NIGHT = { atmos: 'night' };
// [start, end, set, mode, cam0, cam1, tgt0, tgt1, fov0, fov1, shake, opt]
const BEDCAM = [[1.2, 4.6, 1.6], [1.6, 4.6, 0.6], [3.9, 4.3, -3], [3.9, 4.3, -3], 46, 40];
const SHOTS = [
  // everyone lives December 23rd once...
  [0, B.h1b, 'town', 'town', [0, 30, 46], [0, 17, 25], [0, 0, -14], [0, 2.5, -3], 50, 46, 0.2],
  // ...except me.
  [B.h1b, B.h2, 'town', 'town', [0, 5.0, 8.6], [0, 4.9, 7.3], [0, 4.5, 0], [0, 4.5, 0], 40, 36, 0.3],
  // say "next time" and you live it again. 46 times.
  [B.h2, B.f1, 'room', 'bedSit', [-1.5, 6.8, 7.5], [-0.8, 6.2, 5.6], [3, 4, -2.5], [3.2, 4.2, -2.8], 52, 46, 0.3, DAY],
  // LOOP 3: "assignment due." / due in March
  [B.f1, at(B.f1, B.rs1, 0.42), 'room', 'atDoor', [-0.5, 5.3, 6.6], [-1.1, 5.1, 5.8], [-3.6, 4.3, 2.4], [-3.6, 4.3, 2.4], 46, 42, 0.3, DAY],
  [at(B.f1, B.rs1, 0.42), B.rs1, 'room', 'desk', [-0.3, 6.6, -2.2], [-0.35, 5.6, -3.0], [-0.4, 3.0, -4.5], [-0.4, 3.0, -4.5], 44, 38, 0.2, DAY],
  [B.rs1, B.f2, 'room', 'reset', ...BEDCAM, 0.6, DAY],
  // LOOP 9: "I'm sleepy." 14 hours on the clock... still the 23rd
  [B.f2, at(B.f2, B.rs2, 0.62), 'room', 'clock', [2.5, 8.5, -2.6], [2.9, 8.6, -3.6], [3.6, 8.6, -5.75], [3.6, 8.6, -5.75], 44, 40, 0.2, DAY],
  [at(B.f2, B.rs2, 0.62), B.rs2, 'room', 'bedSit', [3.0, 6.0, -0.6], [3.5, 6.0, -0.6], [5.78, 6.0, -0.6], [5.78, 6.0, -0.6], 50, 42, 0.3, DAY],
  [B.rs2, B.f3, 'room', 'reset', ...BEDCAM, 0.6, DAY],
  // LOOP 17: "my cat is sick." / I don't have a cat. / the warden brought me one.
  [B.f3, at(B.f3, B.rs3, 0.33), 'room', 'atDoor', [-5.4, 5.1, 5.7], [-5.2, 5.0, 5.0], [-3, 4.3, 2.5], [-3, 4.3, 2.5], 52, 48, 0.3, DAY],
  [at(B.f3, B.rs3, 0.33), at(B.f3, B.rs3, 0.6), 'room', 'atDoor', [-5.2, 4.9, 3.4], [-5.0, 4.9, 3.2], [-3, 4.5, 2.5], [-3, 4.5, 2.5], 42, 38, 0.1, DAY],
  [at(B.f3, B.rs3, 0.6), B.rs3, 'room', 'cat', [-1.6, 5.4, 5.6], [-2.4, 5.2, 4.6], [-7, 4.3, 2.5], [-7.2, 4.3, 2.5], 44, 38, 0.3, { atmos: 'day', door: 1.2, warden: 'door' }],
  [B.rs3, B.f4, 'room', 'reset', ...BEDCAM, 0.6, DAY],
  // LOOP 30: the warden sighs. "again?"
  [B.f4, B.rs4, 'room', 'sigh', [-2.4, 5.6, 5.0], [-3.4, 5.4, 4.0], [-7.2, 4.8, 2.5], [-7.2, 4.8, 2.5], 42, 34, 0.2, { atmos: 'day', door: 1.2, warden: 'door' }],
  [B.rs4, B.sys_warn, 'room', 'reset', ...BEDCAM, 0.6, DAY],
  // SYSTEM WARNING: two loops left
  [B.sys_warn, B.gone, 'room', 'warn', [0, 7.5, 9.5], [1.0, 6.4, 6.0], [3, 3.6, -3], [3.4, 4.0, -3], 52, 44, 0.5, NIGHT],
  // at nine, everyone vanishes
  [B.gone, B.rj, 'room', 'gone', [3.0, 6.8, 8.5], [2.4, 6.5, 7.6], [-3.5, 3.4, -0.5], [-3.5, 3.4, -0.5], 54, 52, 0.2, { atmos: 'night', door: 1.2, warden: 'corr', dog: true, jakeUp: 1 }],
  [B.rj, B.rw, 'room', 'rollJake', [-1.0, 5.0, 1.2], [-1.3, 5.0, 0.8], [-3.9, 4.0, -3], [-3.9, 4.0, -3], 42, 38, 0.1, { atmos: 'night', door: 1.2, warden: 'corr', dog: true, jakeUp: 1 }],
  [B.rw, B.rd, 'room', 'rollWarden', [-3.4, 5.3, 3.2], [-3.8, 5.3, 2.9], [-9.5, 4.2, 1.4], [-9.5, 4.2, 1.4], 40, 36, 0.1, { atmos: 'night', door: 1.2, warden: 'corr', dog: true, jakeGone: true }],
  [B.rd, B.knock, 'room', 'rollDog', [-3.6, 3.6, 3.2], [-4.2, 3.5, 3.0], [-9.8, 2.0, 2.9], [-9.8, 2.0, 2.9], 40, 36, 0.1, { atmos: 'night', door: 1.2, dog: true, jakeGone: true, wardenGone: true }],
  // then something knocks. every time: "next time".
  [B.knock, at(B.knock, B.c1, 0.5), 'room', 'knock', [-0.6, 4.4, 5.4], [-1.6, 4.2, 4.6], [-6, 3.4, 2.5], [-6, 3.4, 2.5], 48, 42, 0.2, { atmos: 'night', jakeGone: true, knocks: [B.knock + 0.75, B.knock + 0.98, B.knock + 1.21] }],
  [at(B.knock, B.c1, 0.5), B.c1, 'room', 'closeHero', [1.6, 4.7, 0.4], [2.0, 4.6, -0.2], [3.9, 4.4, -3], [3.9, 4.4, -3], 40, 34, 0.1, { atmos: 'night', jakeGone: true }],
  // the clues
  [B.c1, B.c2, 'room', 'beam', [1.8, 5.4, 3.0], [1.2, 5.6, 2.2], [0.5, 7.5, -10], [0.5, 8.0, -10], 50, 46, 0.2, { atmos: 'night', jakeGone: true, green: true }],
  [B.c2, B.c3, 'room', 'ears', [0.3, 5.6, 1.6], [0.3, 5.8, 0.2], [0.4, 6.3, -6.5], [0.4, 6.4, -6.5], 46, 40, 0.2, { atmos: 'night', jakeGone: true, green: true }],
  [B.c3, B.c4, 'room', 'tracks', [2.6, 7.2, 5.4], [2.0, 6.2, 4.4], [-0.8, 0, -1.6], [-1.8, 0, 0.8], 54, 50, 0.2, { atmos: 'night', jakeGone: true, green: true }],
  [B.c4, B.last, 'room', 'hum', [-2.4, 5.6, 5.0], [-3.4, 5.4, 4.0], [-7.2, 4.8, 2.5], [-7.2, 4.8, 2.5], 42, 34, 0.3, { atmos: 'night', jakeGone: true, green: true, door: 1.2, warden: 'door' }],
  // LOOP 49. knock knock. I didn't say it.
  [B.last, B.open, 'room', 'last', [1.4, 5.4, 5.2], [0.4, 5.2, 4.6], [-6, 4.0, 2.5], [-6, 4.0, 2.5], 50, 44, 0.3, { atmos: 'night', jakeGone: true, knocks: [B.last + 0.9, B.last + 1.2] }],
  // I opened the door. ...no reset.
  [B.open, R, 'room', 'open', [0.4, 5.2, 4.6], [-1.0, 5.0, 3.6], [-6, 4.0, 2.5], [-6, 4.0, 2.5], 44, 40, 0.1, { atmos: 'night', jakeGone: true }],
  // elves. everybody.
  [R, B.jake, 'party', 'burst', [0, 5.6, 15], [0, 5.4, 13.0], [0, 4.4, 0], [0, 4.6, 0], 62, 56, 0.6],
  [B.jake, B.crowd, 'party', 'jake', [-0.8, 5.0, 11.2], [-1.0, 5.0, 10.4], [-1.8, 4.7, 6.4], [-1.8, 4.7, 6.4], 36, 33, 0.2],
  [B.crowd, B.found, 'party', 'cheer', [0, 12, 17], [0, 10.5, 15], [0, 3, -2], [0, 3.5, -2], 56, 52, 0.6],
  [B.found, B.head, 'party', 'found', [7, 6.5, 14], [-5, 7.5, 13], [0, 4, 0], [0, 4, -1], 54, 52, 0.4],
  [B.head, B.card, 'party', 'head', [0.3, 7.0, 3.2], [0.2, 6.8, 0.6], [0, 6.2, -6], [0, 6.3, -6], 42, 34, 0.3],
  [B.card, B.morn, 'party', 'found', [0, 11, 18], [0, 12.5, 21], [0, 5, -4], [0, 6, -4], 54, 56, 0.3],
  // next morning. December 24th. finally.
  [B.morn, at(B.morn, B.end, 0.5), 'room', 'morning', [-1.4, 6.1, 1.0], [-0.6, 6.1, 1.0], [5.78, 6.1, 1.0], [5.78, 6.1, 1.0], 64, 60, 0.2, { atmos: 'morning', cal24: true }],
  [at(B.morn, B.end, 0.5), B.end, 'room', 'morning', ...BEDCAM, 0.3, { atmos: 'morning', cal24: true }],
  // then Jake said "next time".
  [B.end, B.rs5, 'room', 'jakeYawn', [-1.2, 4.7, 1.6], [-1.6, 4.6, 0.6], [-3.9, 4.3, -3], [-3.9, 4.3, -3], 46, 40, 0.2, { atmos: 'morning', cal24: true }],
  [B.rs5, DUR + 1, 'room', 'jakeReset', [-1.2, 4.7, 1.6], [-1.6, 4.6, 0.6], [-3.9, 4.3, -3], [-3.9, 4.3, -3], 46, 40, 0.6, { atmos: 'day' }],
];
const tgt = new THREE.Vector3();
const BPS = TL.bpm / 60;
const PUNCH = [];
for (const line of TL.lines) {
  if (!line.cap) continue;
  const wt = wordTimes(line, VO && VO[line.id]);
  line.cap.split(' ').forEach((w, i) => { if (line.hl && line.hl.includes(w)) PUNCH.push([wt[i], 4]); });
}
RS.forEach((x) => PUNCH.push([x + 0.05, 8])); PUNCH.push([R, 9]);
const IMPACTS = RS.map((x) => x + 0.05).concat([R]);

function pickShot(t) {
  // after the last RESET the opening shot plays again: the reel loops on itself
  if (t >= B.loop) return { s: SHOTS[0], ts: t - DUR };
  return { s: SHOTS.find((r) => t >= r[0] && t < r[1]) || SHOTS[SHOTS.length - 1], ts: t };
}
function setCamera(t) {
  const { s, ts } = pickShot(t);
  const u = easeInOut(seg(ts, s[0], s[1]));
  camera.position.lerpVectors(V(s[4]), V(s[5]), u);
  tgt.lerpVectors(V(s[6]), V(s[7]), u);
  let fov = lerp(s[8], s[9], u);
  const k = s[10];
  camera.position.x += k * (0.03 * Math.sin(t * 1.7) + 0.012 * Math.sin(t * 4.3));
  camera.position.y += k * (0.022 * Math.sin(t * 2.1 + 1.2) + 0.01 * Math.sin(t * 5.1));
  camera.lookAt(tgt);
  if (s[2] === 'party') { const bf = ((((t - R) * BPS) % 1) + 1) % 1; fov -= 2.4 * Math.exp(-bf * 7); }
  for (const [tp, amt] of PUNCH) { const d = t - tp; if (d >= 0 && d < 0.45) fov -= amt * Math.exp(-d * 11); }
  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
  return { scene: s[2], mode: s[3], opt: s[11] || {}, t0: s[0], t1: s[1], u: seg(ts, s[0], s[1]), age: ts - s[0], ts, first: s === SHOTS[0] };
}

window.renderFrame = (t) => {
  const shot = setCamera(t);
  const set = SETS[shot.scene];
  set.update(shot.scene === 'town' ? shot.ts : t, shot);
  renderPass.scene = set.scene;
  const [ex, bs, br, bth] = set.look;
  renderer.toneMappingExposure = shot.opt.atmos === 'night' ? 1.45 : ex; bloom.strength = bs; bloom.radius = br; bloom.threshold = bth;
  if (shot.mode === 'open') { bloom.strength = 0.4 + 1.2 * seg(t, B.open + 0.3, R); bloom.threshold = 0.6; }
  composer.render();

  let [dx, dy] = stampKick(t, RS.concat([B.morn]));
  let z = shot.first ? 1 : 1 + 0.06 * Math.exp(-shot.age * 22);
  if (dx || dy) z = Math.max(z, 1 + (2 * Math.max(Math.abs(dx), Math.abs(dy)) + 8) / W);
  ctx.filter = 'saturate(1.15) contrast(1.05)';
  ctx.drawImage(renderer.domElement, (W - W * z) / 2 + dx, (H - H * z) / 2 + dy, W * z, H * z);
  ctx.filter = 'none';
  // RESET: the glitch
  let gk = 0; for (const g of RS) { const d = t - g; if (d > -0.12 && d < 0.3) gk = Math.max(gk, 1 - Math.abs(d) / 0.3); }
  if (gk > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.55 * gk;
    ctx.drawImage(renderer.domElement, (W - W * z) / 2 + 26 * gk, (H - H * z) / 2, W * z, H * z);
    ctx.drawImage(renderer.domElement, (W - W * z) / 2 - 26 * gk, (H - H * z) / 2 + 6, W * z, H * z);
    ctx.restore();
    for (let i = 0; i < 7; i++) { ctx.fillStyle = `rgba(${i % 2 ? '255,40,70' : '60,255,140'},${0.28 * gk})`; ctx.fillRect(0, ((i * 397 + Math.floor(t * 60) * 131) % H), W, 18 + (i * 37) % 60); }
  }
  // the warning: red pulse
  if (shot.mode === 'warn') { ctx.fillStyle = `rgba(255,0,30,${0.12 + 0.1 * Math.max(0, Math.sin(t * 7))})`; ctx.fillRect(0, 0, W, H); }
  // the clues: a green cast
  if (shot.opt.green) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(60,255,120,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // the door: white light floods in
  if (shot.mode === 'open') { const k = seg(t, B.open + 0.4, R); ctx.fillStyle = `rgba(255,248,230,${0.85 * k * k})`; ctx.fillRect(0, 0, W, H); }
  drawVignette(ctx, shot.scene === 'party' ? 0.8 : 1);
  for (const ti of IMPACTS) { const d = t - ti; if (d >= 0 && d < 0.14) drawFlash(ctx, 0.35 * Math.exp(-d * 26), '255,255,255'); }
  if (t >= R && t < R + 0.25) drawFlash(ctx, 0.9 * (1 - seg(t, R, R + 0.25)), '255,250,235');
  // a blink to black at the loop point

  if (!NOCAP) {
    const red = '#ff2e44';
    drawStamp(ctx, t, B.h2 + 0.1, B.f1, ['7:00 AM \u00B7 23 DEC'], '#ffffff', { y: 1660, rot: -0.04, scale: 0.7 });
    [['LOOP 47', B.h2, B.f1], ['LOOP 3', B.f1, B.rs1], ['LOOP 9', B.f2, B.rs2], ['LOOP 17', B.f3, B.rs3], ['LOOP 30', B.f4, B.rs4], ['LOOP 49 \u00B7 FINAL', B.last, B.open]]
      .forEach(([s2, a2, b2]) => drawStamp(ctx, t, a2 + 0.05, b2, [s2], red, { y: 1300, rot: 0.1, scale: 0.85 }));
    RS.forEach((x, i) => drawStamp(ctx, t, x, (i < 4 ? [B.f2, B.f3, B.f4, B.sys_warn][i] : DUR + 1) - 0.02, ['RESET'], red, { y: 980, rot: -0.07, scale: 1.45 }));
    drawStatus(ctx, t, B.sys_warn + 0.1, B.gone, 'SYSTEM WARNING', '2 LOOPS REMAINING', 'then you stay here. forever.', { y: 1150, color: red });
    drawStatus(ctx, t, B.morn, at(B.morn, B.end, 0.5), 'LOOP BROKEN', 'DEC 24 \u00B7 FINALLY', null, { y: 1500, color: '#3ee27a' });
    for (const line of TL.lines) if (line.cap) drawCaption(ctx, line, t, VO && VO[line.id]);
    if (t >= C && t < B.morn) drawReveal(ctx, t, C, cfg);
  }
  return out.toDataURL('image/jpeg', 0.93);
};

window.__ready = true;

// Frame loop: picks the shot for time t, poses everything, renders 3D with bloom,
// then composites captions / flash / end card on a 2D canvas.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildTown } from './town.js';
import { buildClub } from './club.js';
import { drawCaption, drawVignette, drawFlash, drawReveal, drawLocationTag } from './overlay.js';
import { seg, lerp, easeInOut, clamp } from './lib.js';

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
const town = buildTown(cfg, TL);
const club = buildClub(cfg, TL);
const renderPass = new RenderPass(town.scene, camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SCALE / 2, H * SCALE / 2), 0.85, 0.55, 0.82);
composer.addPass(renderPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const out = document.createElement('canvas');
out.width = W; out.height = H;
document.body.appendChild(out);
const ctx = out.getContext('2d');

const V = (a) => new THREE.Vector3(...a);
const D = TL.dropTime, B = TL.buildTime, R = TL.revealTime, C = TL.ctaTime, BT = 60 / TL.bpm;
// shot list: [start, end, scene, camPos0, camPos1, target0, target1, fov0, fov1, shadowFocus, shake]
const SHOTS = [
  [0.0, 2.7, 'town', [3, 30, 40], [2, 23, 26], [0, 3, -30], [0, 4.5, -34], 52, 48, [0, -10, 50], 0],
  [2.7, 4.2, 'town', [4.8, 4.2, 55.6], [4.7, 4.15, 54.6], [4.0, 3.2, 44], [4.0, 3.25, 44], 46, 44, [4, 44, 16], 1],
  [4.2, 6.2, 'town', [2.3, 1.1, 50.6], [2.6, 1.2, 50.0], [3.8, 3.3, 44], [3.8, 3.4, 44], 56, 54, [4, 44, 16], 1],
  [6.2, 8.2, 'town', [-0.2, 4.2, 61], [-0.1, 4.2, 60.2], [2.8, 3.3, 41], [2.6, 3.3, 41], 42, 42, [2, 46, 20], 1],
  [8.2, 10.2, 'town', [-0.8, 1.5, 64.5], [-0.7, 1.6, 63.5], [1.6, 2.4, 40], [1.4, 2.4, 39], 44, 44, [1, 46, 20], 1],
  [10.2, 12.6, 'town', [5.8, 3.4, 57.5], [5.0, 3.3, 57.0], [5.7, 2.8, 44.8], [3.0, 2.8, 44.5], 54, 56, [5, 46, 18], 1],
  [12.6, 14.8, 'town', [-1.5, 3.0, 30.5], [-1.3, 3.0, 31.0], [2.2, 4.0, 46], [2.0, 4.1, 45], 50, 50, [2, 40, 20], 1],
  [14.8, 16.62, 'town', [6.2, 7.2, 60], [5.9, 7.0, 58], [2.0, 4.6, 10], [1.8, 4.6, 8], 36, 34, [3, 30, 30], 0.6],
  [16.62, 18.2, 'town', [4.25, 4.6, 38.4], [4.2, 4.55, 39.2], [4.0, 4.35, 44], [4.0, 4.35, 44], 44, 42, [4, 44, 14], 0.8],
  [18.2, 19.7, 'town', [2.4, 3.2, -21.5], [1.2, 3.6, -22.0], [0, 5.6, -38], [0, 7.6, -38], 56, 57, [0, -32, 16], 0.8],
  [19.7, B, 'club', [0.4, 4.0, 10.0], [-1.6, 5.8, 14.0], [0, 4.6, 1.5], [0, 5.0, -2], 60, 56, null, 0.6],
  // the buildup: lights out, everyone looks up, a cut on every count
  [B, B + BT, 'club', [0.4, 2.9, -3.6], [0.35, 3.0, -3.1], [0, 4.9, 1.6], [0, 4.9, 1.6], 46, 43, null, 0.25],
  [B + BT, B + 2 * BT, 'club', [0.1, 6.0, -2.6], [0.0, 6.1, -3.3], [-0.9, 6.4, -11.4], [-0.9, 6.5, -11.4], 56, 52, null, 0.25],
  [B + 2 * BT, B + 3 * BT, 'club', [-1.4, 4.2, -2.4], [-1.5, 4.3, -2.0], [-3.5, 4.4, 2.8], [-3.5, 4.5, 2.8], 48, 45, null, 0.25],
  [B + 3 * BT, R, 'club', [0.6, 6.6, 11.6], [0.55, 6.8, 11.0], [0, 8.6, -13.9], [0, 8.7, -13.9], 58, 57, null, 0.2],
  // the payoff: the sign lights up
  [R, TL.duration + 0.1, 'club', [0.55, 6.8, 11.0], [0.3, 7.3, 8.2], [0, 8.7, -13.9], [0, 9.2, -13.9], 57, 53, null, 0.5],
];
const tgt = new THREE.Vector3();

function setCamera(t) {
  const s = SHOTS.find((r) => t >= r[0] && t < r[1]) || SHOTS[SHOTS.length - 1];
  const u = easeInOut(seg(t, s[0], s[1]));
  camera.position.lerpVectors(V(s[3]), V(s[4]), u);
  tgt.lerpVectors(V(s[5]), V(s[6]), u);
  const k = s[10];
  camera.position.x += k * (0.03 * Math.sin(t * 1.7) + 0.012 * Math.sin(t * 4.3));
  camera.position.y += k * (0.022 * Math.sin(t * 2.1 + 1.2) + 0.01 * Math.sin(t * 5.1));
  camera.lookAt(tgt);
  let fov = lerp(s[7], s[8], u);
  if (s[2] === 'club') { const bf = (((t - D) * TL.bpm / 60) % 1 + 1) % 1; fov -= 2.2 * Math.exp(-bf * 6); }
  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
  return { scene: s[2], shadow: s[9], camera };
}

window.renderFrame = (t) => {
  const shot = setCamera(t);
  if (shot.scene === 'town') {
    town.update(t, shot);
    renderPass.scene = town.scene;
    bloom.strength = 0.85; bloom.radius = 0.55; bloom.threshold = 0.82;
    renderer.toneMappingExposure = 1.08;
  } else {
    club.update(t);
    renderPass.scene = club.scene;
    bloom.strength = 0.7 + (t >= R ? 0.1 * Math.exp(-(t - R) * 1.5) : 0); bloom.radius = 0.5; bloom.threshold = 0.9;
    renderer.toneMappingExposure = 1.0;
  }
  if (shot.scene === 'town' && t > 18.6) { bloom.strength = 0.5; bloom.threshold = 0.95; }
  composer.render();
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  drawVignette(ctx, shot.scene === 'club' ? 0.8 : 1);
  if (!NOCAP) {
    for (const line of TL.lines) drawCaption(ctx, line, t, VO && VO[line.id]);
    // pops with the word "town," and leaves with the first caption
    drawLocationTag(ctx, t, 0.55, 2.8, cfg.locationTag, TL.tagY || 640);
    if (t >= C) drawReveal(ctx, t, C, cfg);
  }
  // door flash into the party
  drawFlash(ctx, seg(t, 19.42, 19.7) * (t < 19.7 ? 1 : 0) + (t >= 19.7 ? 1 - seg(t, 19.7, 19.98) : 0));
  // strobe hit when the sign comes on
  if (t >= R) drawFlash(ctx, 0.22 * (1 - seg(t, R, R + 0.15)), '255,236,248');
  return out.toDataURL('image/jpeg', 0.93);
};

window.__ready = true;

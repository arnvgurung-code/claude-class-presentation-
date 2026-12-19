// The experiments: the hostel room (#1, the montage, #23), the hostel roof (#2)
// and the dry hill road (#3, with the easter-egg road sign). Each set is its own
// scene with its own copy of the cast, posed as a pure function of time.
import * as THREE from 'three';
import * as U from './lib.js';
import {
  rbox, makeCharacter, resetPose, dance, idle, walk, santaHat, partyHat, goggles, setGoggles,
  binoculars, clipboard, whistle, wardenCap, makeMonkey, monkeyPose,
} from './characters.js';
import { nightSky, hills, pine, powerAt, barrier, asphalt, concrete, tex } from './env.js';

const { clamp, lerp, seg, easeInOut, easeOut, easeOutBack, easeOutBounce, mulberry32 } = U;
const P = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- the cast ----------
export function makeHero({ hat = false } = {}) {
  const c = makeCharacter({ skin: '#c48a5c', shirt: '#f3f5f8', torso: 'labcoat', accent: '#d7263d', pants: '#2b3550', shoes: '#f2f2f2', face: 'deadpan', hair: '#16110d', coat: '#f3f5f8' });
  c.head.material = c.head.material.clone();
  c.skin0 = c.head.material.color.clone();
  c.goggles = goggles(); c.neck.add(c.goggles); setGoggles(c.goggles, 0);
  c.hat = santaHat(); c.neck.add(c.hat); c.hat.visible = hat;
  c.binos = binoculars(); c.body.add(c.binos); c.binos.visible = false;
  c.board = clipboard(); c.armL.add(c.board); c.board.position.set(-0.05, -1.95, 0.5); c.board.rotation.set(-1.25, 0, 0.1); c.board.visible = false;
  c.frizz = new THREE.Group();
  const r = mulberry32(3);
  for (let i = 0; i < 11; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.7, 5), U.plastic('#0d0b0a', { rough: 0.9 })); sp.position.set(-0.5 + (i % 4) * 0.33, 1.42, -0.45 + Math.floor(i / 4) * 0.42); sp.rotation.set((r() - 0.5) * 1.2, 0, (r() - 0.5) * 1.4); c.frizz.add(sp); }
  c.frizz.visible = false; c.neck.add(c.frizz);
  c.root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return c;
}
// binoculars: k = 1 at the eyes, 0 lowered to the chest
function holdBinos(c, k) {
  c.binos.visible = true;
  c.binos.position.set(0, lerp(3.05, 4.72, k), lerp(1.2, 1.25, k));
  c.binos.rotation.set(lerp(1.15, 0, k), 0, 0);
  c.armL.rotation.x = lerp(-0.8, -1.95, k); c.armR.rotation.x = lerp(-0.8, -1.95, k);
  c.armL.rotation.z = lerp(-0.42, -0.36, k); c.armR.rotation.z = lerp(0.42, 0.36, k);
}
const FRIEND_A = { skin: '#f1c9a5', shirt: '#c0392b', torso: 'puffer', accent: '#7a1f17', pants: '#1f1f26', shoes: '#f2f2f2', hat: 'party', hat2: '#ffd23f', hat3: '#ff3d8b', face: 'happy', hair: '#2a1a10' };
const FRIEND_B = { skin: '#8d5a3b', shirt: '#6c3fa0', torso: 'hoodie', accent: '#ffd23f', pants: '#3b5b8c', shoes: '#111111', hat: 'party', hat2: '#2de0ff', hat3: '#ffd23f', face: 'grin', hair: '#0d0b0a' };
export function makeWarden({ party = false } = {}) {
  const c = makeCharacter({ skin: '#a8754f', shirt: '#5a6443', torso: 'jacket', accent: '#3a4230', pants: '#2b2b30', shoes: '#151515', face: party ? 'party' : 'stern', hat: party ? 'party' : 'cap', hat2: '#ff3d8b', hat3: '#ffd23f', moustache: '#17120e', torsoW: 2.3, hair: '#3b3836' });
  c.whistle = whistle(); c.whistle.position.set(0.12, 0.32, 0.86); c.neck.add(c.whistle);
  c.root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return c;
}

// ---------- textures ----------
const wallTex = () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#e4dcc2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4c7a66'; g.fillRect(0, h * 0.64, w, h * 0.36);
  g.fillStyle = '#2f4f42'; g.fillRect(0, h * 0.64 - 6, w, 6);
  const r = mulberry32(21);
  for (let i = 0; i < 60; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 10 + r() * 50); gr.addColorStop(0, 'rgba(60,50,30,0.08)'); gr.addColorStop(1, 'rgba(60,50,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
}, [2, 1]);
const kotaTex = () => tex(256, 256, (g, w, h) => {
  const r = mulberry32(4);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const v = 0.9 + r() * 0.15; g.fillStyle = `rgb(${Math.round(112 * v)},${Math.round(128 * v)},${Math.round(116 * v)})`; g.fillRect(x * 128, y * 128, 128, 128); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(30,40,35,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 3, 3); }
  g.strokeStyle = '#3b463f'; g.lineWidth = 4; for (const p of [0, 128, 256]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
}, [5, 4]);
const plasterTex = () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#cbbd9c'; g.fillRect(0, 0, w, h);
  const r = mulberry32(8);
  for (let i = 0; i < 26; i++) { const x = r() * w; const gr = g.createLinearGradient(x, 0, x + 30, h); gr.addColorStop(0, 'rgba(70,60,40,0.0)'); gr.addColorStop(0.5, 'rgba(70,60,40,0.14)'); gr.addColorStop(1, 'rgba(70,60,40,0.0)'); g.fillStyle = gr; g.fillRect(x, 0, 12 + r() * 30, h); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
}, [3, 2]);
function labelTex(lines, { w = 512, h = 256, bg = '#f4efe2', fg = '#1b1b1b', font = 'Lilita One', size = 64, border = null } = {}) {
  return tex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.lineWidth = 12; g.strokeStyle = border; g.strokeRect(10, 10, w - 20, h - 20); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { g.font = `${l.size || size}px "${l.font || font}"`; g.fillStyle = l.color || fg; g.fillText(l.text, w / 2, h * (i + 0.5) / lines.length + (l.dy || 0)); });
  });
}
// the EARLY BIRD poster, also hidden in the town and on the road (loops 9 and 17)
export function makePoster(scale = 1) {
  return new THREE.Mesh(new THREE.PlaneGeometry(1.9 * scale, 2.6 * scale), new THREE.MeshBasicMaterial({ map: labelTex([{ text: 'EARLY' }, { text: 'BIRD' }, { text: '23 DEC', size: 64, color: '#c8102e' }], { w: 380, h: 520, bg: '#ffd23f', fg: '#1b1b1b', size: 92, border: '#c8102e' }), color: new THREE.Color(0.85, 0.85, 0.85), side: THREE.DoubleSide }));
}
const periodicTex = () => tex(512, 320, (g, w, h) => {
  g.fillStyle = '#16203a'; g.fillRect(0, 0, w, h);
  const cols = ['#ff6b6b', '#ffd23f', '#4dd4ac', '#5aa9ff', '#c38bff', '#ff9f43'];
  const r = mulberry32(2);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 18; x++) {
    if (y === 0 && x > 0 && x < 17) continue; if ((y === 1 || y === 2) && x > 1 && x < 12) continue;
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(14 + x * 27, 30 + y * 38, 24, 34);
  }
  g.fillStyle = '#fff'; g.font = '22px "Lilita One"'; g.textAlign = 'center'; g.fillText('PERIODIC TABLE', w / 2, 22);
});

// lights that respond to the beat, die in the power cut
function partyLights(scene, pos, cols) {
  return cols.map((c, i) => { const L = new THREE.PointLight(c, 0, 26, 1.6); L.position.copy(pos); scene.add(L); return L; });
}

// =====================================================================
// THE HOSTEL ROOM
// =====================================================================
export function buildRoom(cfg, TL) {
  const B = TL.beats;
  const scene = new THREE.Scene();
  nightSky(scene, { moon: [70, 110, 330], moonSize: 60, seed: 4 });
  const hl = hills({ seed: 5, lights: 2600, width: 340, spread: 0.8, size: 4.2, bright: 1.25 }); hl.group.rotation.y = Math.PI; hl.group.position.set(0, -16, 95); scene.add(hl.group);

  const hemi = new THREE.HemisphereLight('#9fb2d6', '#3a3428', 0.55); scene.add(hemi);
  const tube = new THREE.PointLight('#eaf2ff', 24, 32, 1.5); tube.position.set(0, 7.6, -3.8); scene.add(tube);
  const moon = new THREE.DirectionalLight('#9fb4ff', 0.9); moon.position.set(5, 16, 34); moon.target.position.set(0, 3, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.camera.left = -9; moon.shadow.camera.right = 9; moon.shadow.camera.top = 10; moon.shadow.camera.bottom = -4; moon.shadow.camera.near = 10; moon.shadow.camera.far = 60; moon.shadow.bias = -0.001;
  scene.add(moon, moon.target);
  const corridorL = new THREE.PointLight('#fff1d6', 0, 16, 1.5); corridorL.position.set(9.5, 7, 0); scene.add(corridorL);
  const torch = new THREE.SpotLight('#fff3dc', 0, 12, 0.6, 0.5, 1.0); scene.add(torch, torch.target);
  const darkFill = new THREE.PointLight('#8ea6ff', 0, 10, 1.6); darkFill.position.set(0, 6.2, 1.6); scene.add(darkFill);

  // ---- shell ----
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex(), roughness: 0.9 });
  const addWall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
  addWall(14, 9.5, 0, 4.75, -6, 0);                                  // back
  addWall(12, 9.5, -7, 4.75, 0, Math.PI / 2);                        // left
  addWall(4.4, 9.5, 7, 4.75, -3.8, -Math.PI / 2);                    // right, around the door
  addWall(4.4, 9.5, 7, 4.75, 3.8, -Math.PI / 2);
  addWall(3.2, 2.5, 7, 8.25, 0, -Math.PI / 2);
  // front wall (window side), inside faces
  addWall(4.7, 9.5, -4.65, 4.75, 6, Math.PI); addWall(4.7, 9.5, 4.65, 4.75, 6, Math.PI);
  addWall(4.6, 3.0, 0, 1.5, 6, Math.PI); addWall(4.6, 2.3, 0, 8.35, 6, Math.PI);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), new THREE.MeshStandardMaterial({ map: kotaTex(), roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), U.plastic('#d9d5ca', { rough: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 9.5; scene.add(ceil);
  // outside face of the front wall: plaster, a sunshade over the window
  const extM = new THREE.MeshStandardMaterial({ map: plasterTex(), roughness: 0.95 });
  for (const [w, h, x, y] of [[13.7, 26, -9.15, 3], [13.7, 26, 9.15, 3], [4.6, 9, 0, -1.5], [4.6, 8.8, 0, 11.6]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), extM); m.position.set(x, y, 6.26); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  }
  const chajja = new THREE.Mesh(rbox(6.2, 0.3, 1.5, 0.05), U.plastic('#b9ab8a', { rough: 0.9 })); chajja.position.set(0, 7.75, 7.1); chajja.castShadow = true; scene.add(chajja);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 26, 10), U.plastic('#3d4a45', { rough: 0.6 })); pipe.position.set(3.6, 3, 6.7); scene.add(pipe);
  // neighbours' windows: dark (everybody's out)
  for (const [x, y] of [[-7.5, 5.1], [7.5, 5.1], [0, 14.6], [0, -4.2], [-7.5, 14.6], [7.5, 14.6], [-7.5, -4.2], [7.5, -4.2]]) {
    const dw = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), U.plastic('#0b0f18', { rough: 0.2, metal: 0.3 })); dw.position.set(x, y, 6.52); scene.add(dw);
    const fr = new THREE.Mesh(rbox(4.1, 4.1, 0.2, 0.04), U.plastic('#2f5d4a', { rough: 0.6 })); fr.position.set(x, y, 6.45); scene.add(fr);
    const sh = new THREE.Mesh(rbox(5.2, 0.25, 1.2, 0.04), U.plastic('#b9ab8a', { rough: 0.9 })); sh.position.set(x, y + 2.55, 6.95); scene.add(sh);
  }
  // window frame + grill
  const frM = U.plastic('#2f5d4a', { rough: 0.55, metal: 0.2 });
  for (const [w, h, x, y] of [[4.9, 0.25, 0, 3.0], [4.9, 0.25, 0, 7.2], [0.25, 4.45, -2.33, 5.1], [0.25, 4.45, 2.33, 5.1]]) { const b = new THREE.Mesh(rbox(w, h, 0.6, 0.03), frM); b.position.set(x, y, 6.25); b.castShadow = true; scene.add(b); }
  for (let x = -1.84; x <= 1.85; x += 0.46) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.2, 6), frM); bar.position.set(x, 5.1, 6.42); bar.castShadow = true; scene.add(bar); }
  const hb = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.09, 0.09), frM); hb.position.set(0, 5.1, 6.42); scene.add(hb);

  // ---- furniture ----
  const bedM = U.plastic('#2d4a3d', { rough: 0.5, metal: 0.4 });
  const bed = new THREE.Group();
  const bedFrame = new THREE.Mesh(rbox(3.4, 1.1, 6.6, 0.06), bedM); bedFrame.position.y = 0.95;
  const sheet = tex(256, 256, (g, w, h) => { g.fillStyle = '#3c6fb0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < w; i += 32) { g.fillRect(i, 0, 12, h); g.fillRect(0, i, w, 12); } });
  const mattress = new THREE.Mesh(rbox(3.2, 0.6, 6.4, 0.15), new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.9 })); mattress.position.y = 1.75;
  const pillow = new THREE.Mesh(rbox(2.4, 0.45, 1.1, 0.2), U.plastic('#f0ede4', { rough: 0.95 })); pillow.position.set(0, 2.25, -2.6);
  const blanket = new THREE.Mesh(rbox(3.0, 0.5, 1.6, 0.2), U.plastic('#8c2a35', { rough: 0.95 })); blanket.position.set(0, 2.2, 2.0);
  for (const [x, z] of [[-1.6, -3.2], [1.6, -3.2], [-1.6, 3.2], [1.6, 3.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), bedM); l.position.set(x, 0.9, z); bed.add(l); }
  bed.add(bedFrame, mattress, pillow, blanket); bed.position.set(-5.1, 0, -2.6); scene.add(bed);
  const deskM = U.plastic('#7a5534', { rough: 0.6 });
  const desk = new THREE.Group();
  const top = new THREE.Mesh(rbox(4.2, 0.22, 2.0, 0.04), deskM); top.position.y = 2.7;
  for (const [x, z] of [[-1.9, -0.85], [1.9, -0.85], [-1.9, 0.85], [1.9, 0.85]]) { const l = new THREE.Mesh(rbox(0.2, 2.6, 0.2, 0.03), deskM); l.position.set(x, 1.3, z); desk.add(l); }
  desk.add(top);
  const bookCols = ['#c0392b', '#2c3e70', '#e3b21d', '#1f8a3b', '#6c3fa0', '#e05a8a'];
  bookCols.forEach((c, i) => { const b = new THREE.Mesh(rbox(0.32, 1.1 + (i % 3) * 0.15, 0.9, 0.03), U.plastic(c, { rough: 0.7 })); b.position.set(-1.75 + i * 0.34, 3.35 + (i % 3) * 0.07, -0.45); desk.add(b); });
  const lap = new THREE.Mesh(rbox(1.5, 0.08, 1.0, 0.02), U.plastic('#9aa1aa', { rough: 0.3, metal: 0.6 })); lap.position.set(0.5, 2.86, 0.2); desk.add(lap);
  const scrM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.6, 1.4) });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), scrM); scr.position.set(0.5, 3.35, -0.3); scr.rotation.x = -0.2; desk.add(scr);
  const maggi = new THREE.Mesh(rbox(0.7, 0.5, 0.18, 0.03), U.plastic('#f2c230', { rough: 0.6 })); maggi.position.set(1.6, 3.06, 0.4); maggi.rotation.set(-0.3, 0.4, 0); desk.add(maggi);
  desk.position.set(3.6, 0, -4.8); scene.add(desk);
  // the speaker
  const spk = new THREE.Group();
  const box = new THREE.Mesh(rbox(1.0, 1.4, 0.8, 0.08), U.plastic('#121216', { rough: 0.4 }));
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.2, 0.7) });
  const cone = new THREE.Mesh(new THREE.CircleGeometry(0.33, 20), U.plastic('#26262c', { rough: 0.3 })); cone.position.set(0, -0.15, 0.41);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.4, 24), ringM); ring.position.set(0, -0.15, 0.415);
  spk.add(box, cone, ring); spk.position.set(5.3, 3.5, -4.7); scene.add(spk);
  // disco ball on a stand
  const discoTex = U.canvasTexture(256, 128, (g, w, h) => { const r = mulberry32(4); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const v = 140 + r() * 115; g.fillStyle = `rgb(${v},${v},${v + 10})`; g.fillRect(x, y, 7, 7); } });
  const disco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 2), new THREE.MeshStandardMaterial({ map: discoTex, emissiveMap: discoTex, emissive: new THREE.Color(0.5, 0.5, 0.6), metalness: 0.7, roughness: 0.2, flatShading: true }));
  disco.position.set(0, 8.4, -0.8); scene.add(disco);
  // steel almirah
  const alm = new THREE.Group();
  const almM = U.plastic('#8b939b', { rough: 0.35, metal: 0.6 });
  const ab = new THREE.Mesh(rbox(2.6, 6.4, 1.6, 0.05), almM); ab.position.y = 3.2; alm.add(ab);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 6.0, 0.05), U.plastic('#4a5058')); seam.position.set(0, 3.2, 0.81); alm.add(seam);
  const hdl = new THREE.Mesh(rbox(0.1, 0.7, 0.12, 0.03), U.plastic('#d6dbe0', { rough: 0.2, metal: 0.9 })); hdl.position.set(0.25, 3.4, 0.86); alm.add(hdl);
  alm.position.set(-6.15, 0, 3.0); alm.rotation.y = Math.PI / 2; scene.add(alm);
  // posters and the notice
  const post = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), new THREE.MeshStandardMaterial({ map: periodicTex(), roughness: 0.8 })); post.position.set(-4.6, 6.4, -5.98); scene.add(post);
  const post2 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.6), new THREE.MeshStandardMaterial({ map: labelTex([{ text: 'STUDY', size: 92, color: '#ffd23f' }, { text: 'HARD', size: 92, color: '#ffffff' }], { w: 256, h: 340, bg: '#1d1d26' }), roughness: 0.8 })); post2.position.set(1.0, 6.6, -5.98); scene.add(post2);
  const tubeFix = new THREE.Mesh(rbox(3.9, 0.3, 0.3, 0.05), U.plastic('#e8e6df', { rough: 0.5 })); tubeFix.position.set(0, 8.1, -5.82); scene.add(tubeFix);
  const tubeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.6, 1.7) });
  const tubeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.5, 8), tubeM); tubeBar.rotation.z = Math.PI / 2; tubeBar.position.set(0, 7.95, -5.66); scene.add(tubeBar);
  // ceiling fan
  const fan = new THREE.Group();
  const fanM = U.plastic('#cdc6b4', { rough: 0.5, metal: 0.2 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 8), fanM); rod.position.y = 0.5; fan.add(rod);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.42, 16), fanM); fan.add(hub);
  for (let i = 0; i < 3; i++) { const bl = new THREE.Mesh(rbox(3.0, 0.05, 0.55, 0.02), fanM); bl.position.set(Math.cos(i * 2.094) * 1.7, -0.05, Math.sin(i * 2.094) * 1.7); bl.rotation.y = -i * 2.094; fan.add(bl); }
  fan.position.set(0.8, 8.5, -1.2); scene.add(fan);
  // door (opens into the room) with the rules notice, and the bright corridor behind it
  const doorPiv = new THREE.Group(); doorPiv.position.set(6.95, 0, 1.6);
  const doorM = U.plastic('#6b4a2e', { rough: 0.55 });
  const door = new THREE.Mesh(rbox(0.2, 7.0, 3.2, 0.04), doorM); door.position.set(0, 3.5, -1.6); doorPiv.add(door);
  const rules = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshStandardMaterial({ map: labelTex([{ text: 'HOSTEL RULES', size: 40 }, { text: '1. NO PARTIES', size: 46, color: '#c0392b' }, { text: '2. NO PARTIES', size: 46, color: '#c0392b' }, { text: '3. SEE RULE 1', size: 40 }], { w: 384, h: 480, border: '#1b1b1b' }), roughness: 0.8 }));
  rules.position.set(-0.12, 4.6, -1.6); rules.rotation.y = -Math.PI / 2; doorPiv.add(rules);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), U.plastic('#c9a227', { rough: 0.3, metal: 0.9 })); knob.position.set(-0.2, 3.4, -2.9); doorPiv.add(knob);
  scene.add(doorPiv);
  const corrM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.2) });
  const corr = new THREE.Mesh(new THREE.PlaneGeometry(8, 9.5), corrM); corr.position.set(12, 4.75, 0); corr.rotation.y = -Math.PI / 2; scene.add(corr);
  const corrFloor = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), U.plastic('#7c8a7a', { rough: 0.6 })); corrFloor.rotation.x = -Math.PI / 2; corrFloor.position.set(9.5, 0.01, 0); scene.add(corrFloor);
  for (const z of [-1.7, 1.7]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(5, 9.5), U.plastic('#cfc6aa', { rough: 0.9 })); s.position.set(9.5, 4.75, z); s.rotation.y = z > 0 ? Math.PI : 0; scene.add(s); }

  // ---- cast + the clues ----
  const hero = makeHero();
  scene.add(hero.root);
  const party = partyLights(scene, P(0, 6.5, 0), ['#ff2d8b', '#2de0ff', '#ffc43d']);
  disco.visible = false;
  // the roommate's bed: blanket thrown back, glitter all over the pillow
  blanket.position.set(0.5, 2.2, 1.2); blanket.rotation.set(0.1, 0.5, 0.35);
  const gr = mulberry32(31), GN = 260;
  const glPos = new Float32Array(GN * 3), glCol = new Float32Array(GN * 3), glBase = [], glPh = [];
  for (let i = 0; i < GN; i++) {
    const trail = gr() < 0.35;
    glPos.set([-5.1 + (gr() - 0.5) * (trail ? 2.6 : 2.3), (trail ? 2.37 : 2.49) + gr() * 0.04, trail ? -4.5 + gr() * 2.6 : -5.2 + (gr() - 0.5) * 1.05], i * 3);
    glBase.push(new THREE.Color(U.XMAS[i % 5]).multiplyScalar(1.6)); glPh.push(gr() * 6.28);
  }
  const glGeo = new THREE.BufferGeometry();
  glGeo.setAttribute('position', new THREE.BufferAttribute(glPos, 3)); glGeo.setAttribute('color', new THREE.BufferAttribute(glCol, 3));
  const glitter = new THREE.Points(glGeo, new THREE.PointsMaterial({ size: 0.075, vertexColors: true, map: U.softDotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(glitter);
  // the corridor: one party hat on the floor
  const lostHat = new THREE.Group(); { const ph = partyHat(); ph.position.y = -1.85; lostHat.add(ph); } lostHat.scale.setScalar(1.15); scene.add(lostHat);
  glitter.visible = false; lostHat.visible = false;   // Loop 49: no party hints before the drop
  // the EARLY BIRD poster, on the wall in every loop (rewatchers can find it)
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.6), new THREE.MeshBasicMaterial({ map: labelTex([{ text: 'EARLY' }, { text: 'BIRD' }, { text: '23 DEC', size: 64, color: '#c8102e' }], { w: 380, h: 520, bg: '#ffd23f', fg: '#1b1b1b', size: 92, border: '#c8102e' }), color: new THREE.Color(0.9, 0.9, 0.9) }));
  poster.position.set(3.4, 5.1, 5.85); poster.rotation.y = Math.PI; scene.add(poster);
  // the warden's chair: cap and whistle left on the seat
  const chair = new THREE.Group();
  const chM = U.plastic('#e9e6dc', { rough: 0.45 });
  const seat = new THREE.Mesh(rbox(1.6, 0.16, 1.5, 0.05), chM); seat.position.y = 1.75; chair.add(seat);
  const cback = new THREE.Mesh(rbox(1.6, 1.9, 0.16, 0.05), chM); cback.position.set(0, 2.75, -0.7); cback.rotation.x = -0.12; chair.add(cback);
  for (const [x, z] of [[-0.7, -0.65], [0.7, -0.65], [-0.7, 0.65], [0.7, 0.65]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.75, 6), chM); l.position.set(x, 0.87, z); chair.add(l); }
  const cap = wardenCap(); cap.position.set(0.1, 0.66, 0.15); cap.rotation.set(0, 0.6, 0); chair.add(cap);
  const wh = whistle(); wh.position.set(-0.45, 1.86, 0.45); wh.rotation.set(0, 1.0, Math.PI / 2); chair.add(wh);
  chair.position.set(10.3, 0, 0.6); chair.rotation.y = -Math.PI / 2; scene.add(chair);
  chair.traverse((m) => { if (m.isMesh) m.castShadow = true; });

  const BPS = TL.bpm / 60;
  function update(t, shot) {
    const dark = t >= B.cut0;
    const flick = powerAt(t, B.cut0, 0.4);
    const dip = B.m2 !== undefined && t > B.m2 - 0.45 && t < B.m2 + 0.05 ? 0.03 : 1;   // LOOP 3: the lights die
    tube.intensity = 24 * flick * dip;
    tubeM.color.setRGB(1.5, 1.6, 1.7).multiplyScalar(flick * dip);
    party.forEach((L) => (L.intensity = 0));
    ringM.color.setRGB(1, 0.2, 0.7).multiplyScalar(dark ? 0 : 0.6);
    scrM.color.setRGB(0.35, 0.6, 1.4).multiplyScalar(dark ? 0 : 1);
    fan.rotation.y = dark ? 2.0 : t * 4.2;
    hl.update(t, (p) => B.cut0 + 0.6 * clamp((p.z - 90) / 160, 0, 1));
    moon.intensity = dark ? 1.5 : 0.9;
    darkFill.intensity = dark ? 5 : 0;
    hemi.intensity = dark ? 0.3 : 0.5;
    // glitter twinkle
    for (let i = 0; i < GN; i++) { const k = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 7 + glPh[i] * 3), 6); glCol[i * 3] = glBase[i].r * k; glCol[i * 3 + 1] = glBase[i].g * k; glCol[i * 3 + 2] = glBase[i].b * k; }
    glGeo.attributes.color.needsUpdate = true;
    // the corridor: door wide open, the lost hat rocking on the floor
    const corrOpen = t >= B.corridor && t < B.case;
    doorPiv.rotation.y = corrOpen ? 1.62 : 0;
    corrM.color.setRGB(1.5, 1.4, 1.2).multiplyScalar(dark ? 0 : 1);
    corridorL.intensity = corrOpen && !dark ? 22 : 0;
    torch.intensity = 0;
    const rock = Math.sin((t - B.corridor) * 3.2) * Math.exp(-Math.max(0, t - B.corridor) * 0.6);
    lostHat.position.set(9.2, 0.55, -0.4); lostHat.rotation.set(0, 0.5 + 0.35 * rock, Math.PI / 2 - 0.12);

    const h = hero;
    resetPose(h); h.root.visible = true;
    h.setFace('deadpan'); h.binos.visible = false; h.board.visible = false; h.frizz.visible = false; h.hat.visible = false;
    h.head.material.color.copy(h.skin0); h.acc.hair.visible = true;
    setGoggles(h.goggles, 0);
    if (t < B.bed) {
      // at the window with binoculars; lowers them on "...disappear"
      h.root.position.set(0, 0, 5.05); h.root.rotation.y = 0;
      idle(h, t, 0.4);
      // Loop 49: no binoculars. The bell: he jolts awake, then stares out, hollow.
      h.binos.visible = false;
      h.root.position.y = 0.35 * Math.exp(-Math.max(0, t - 0.15) * 9) * (t > 0.15 ? 1 : 0);
      h.armL.rotation.x = h.armR.rotation.x = -0.9 * Math.exp(-Math.max(0, t - 0.15) * 5);
      h.neck.rotation.x = 0.18;
      h.setFace(t < 0.9 ? 'wow' : 'deadpan');
    } else if (t < B.corridor) {
      // at the foot of the empty bed, staring at the pillow
      h.root.position.set(-2.7, 0, 0.9); h.root.rotation.y = -2.75;
      idle(h, t, 0.5);
      h.neck.rotation.x = 0.3;
      h.setFace(t > B.missing1 - 0.15 ? 'sad' : 'wow');
      h.armL.rotation.x = -0.25; h.armR.rotation.x = -0.25;
    } else if (t < B.case) {
      h.root.visible = false;
    } else {
      // back at the window: turns round, clipboard, goggles snap down
      const o = t - B.case + 4.62;
      const turn = easeInOut(seg(o, 4.62, 4.95));
      h.root.position.set(0, 0, 5.05 - 0.6 * turn); h.root.rotation.y = Math.PI * turn;
      h.board.visible = o > 4.95;
      h.armL.rotation.x = -1.1 * easeOut(seg(o, 4.95, 5.2));
      const pull = seg(o, 5.75, 6.0);
      h.armR.rotation.x = -2.75 * Math.sin(Math.PI * Math.min(1, pull)) * (o < 6.15 ? 1 : 0);
      setGoggles(h.goggles, easeOutBounce(seg(o, 5.92, 6.12)));
      h.setFace(o > 6.0 ? 'smirk' : 'deadpan');
      idle(h, t);
    }
    // the echo: his window, empty. This year he disappeared too.
    if (B.echo !== undefined && t >= B.echo) h.root.visible = false;
  }
  return { scene, update, hero };
}

// =====================================================================
// THE HOSTEL ROOF
// =====================================================================
export function buildRoof(cfg, TL) {
  const B = TL.beats;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(new THREE.Color('#121a31'), 0.004);
  nightSky(scene, { moon: [-120, 150, -300], seed: 6 });
  const hl = hills({ seed: 9, lights: 2800, width: 420, spread: 0.85, size: 4, bright: 1.2 }); hl.group.position.set(0, -24, -110); scene.add(hl.group);
  const hl2 = hills({ seed: 13, width: 500, lights: 900 }); hl2.group.position.set(-120, -24, 0); hl2.group.rotation.y = Math.PI / 2; scene.add(hl2.group);
  const hemi = new THREE.HemisphereLight('#6a7fbf', '#24222a', 0.8); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#aebfff', 1.2); moon.position.set(-20, 30, 15); moon.target.position.set(0, 0, -2);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); moon.shadow.bias = -0.001;
  scene.add(moon, moon.target);
  const warm = new THREE.PointLight('#ffb978', 50, 30, 1.6); warm.position.set(0, 7, -2); scene.add(warm);

  const roofM = new THREE.MeshStandardMaterial({ map: concrete('#77746d', [5, 4]), roughness: 0.92 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(28, 1, 22), roofM); slab.position.set(0, -0.5, -2); slab.receiveShadow = true; scene.add(slab);
  const parM = U.plastic('#cbbd9c', { rough: 0.9 });
  for (const [w, d, x, z] of [[28, 0.5, 0, -12.75], [0.5, 22, -13.75, -2], [0.5, 22, 13.75, -2], [28, 0.5, 0, 8.75]]) {
    const p = new THREE.Mesh(rbox(w, 2.2, d, 0.05), parM); p.position.set(x, 1.1, z); p.castShadow = true; p.receiveShadow = true; scene.add(p);
  }
  // below the parapet: the building drops away into the town
  const fac = new THREE.Mesh(new THREE.BoxGeometry(28, 30, 22), new THREE.MeshStandardMaterial({ map: concrete('#9f9480', [3, 4]), roughness: 0.95 })); fac.position.set(0, -16, -2); scene.add(fac);
  // water tanks on a stand, the stair cabin, a dish
  const tankM = U.plastic('#141518', { rough: 0.5 });
  const ribTex = tex(64, 128, (g, w, h) => { g.fillStyle = '#16171a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 5); });
  const tankTex = new THREE.MeshStandardMaterial({ map: ribTex, roughness: 0.45 });
  const stand = new THREE.Mesh(rbox(7.6, 1.4, 3.6, 0.06), U.plastic('#8a5a44', { rough: 0.9 })); stand.position.set(-8.4, 0.7, -9.4); stand.castShadow = true; scene.add(stand);
  const tanks = [];
  for (const x of [-10.2, -6.6]) {
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 3.2, 22), tankTex); tk.position.set(x, 3.0, -9.4); tk.castShadow = true; scene.add(tk);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14), tankM); lid.position.set(x, 4.75, -9.4); scene.add(lid);
    tanks.push(tk);
  }
  const cabin = new THREE.Mesh(rbox(5.4, 6.2, 5.0, 0.06), parM); cabin.position.set(9.6, 3.1, -9.2); cabin.castShadow = true; cabin.receiveShadow = true; scene.add(cabin);
  const cdoor = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.2), U.plastic('#3d2a1c', { rough: 0.7 })); cdoor.position.set(8.6, 2.1, -6.68); scene.add(cdoor);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 8, 0, Math.PI * 2, 0, 0.9), U.plastic('#d9d9d9', { rough: 0.5 })); dish.position.set(10.6, 7.1, -9.6); dish.rotation.x = -1.0; scene.add(dish);
  // fairy lights zig-zagging over the party
  const bulbs = [];
  const poles = [[-12.8, 7.6], [12.8, 7.6], [-12.8, -11.8], [12.8, -11.8]];
  for (const [x, z] of poles) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 7, 8), U.plastic('#2a2a30')); p.position.set(x, 3.5, z); scene.add(p); }
  const strands = [[P(-12.8, 6.9, 7.6), P(12.8, 6.9, -11.8)], [P(12.8, 6.9, 7.6), P(-12.8, 6.9, -11.8)], [P(-12.8, 6.9, -11.8), P(12.8, 6.9, -11.8)]];
  strands.forEach(([a, b], k) => U.wirePoints(a, b, 44, 1.4).forEach((p, i) => bulbs.push({ p, c: U.XMAS[(i + k) % 5] })));
  const bulbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), bulbs.length);
  const m4 = new THREE.Matrix4(), cc = new THREE.Color(), base = [];
  bulbs.forEach((b, i) => { m4.makeTranslation(b.p.x, b.p.y, b.p.z); bulbMesh.setMatrixAt(i, m4); cc.set(b.c); base.push(cc.clone()); bulbMesh.setColorAt(i, cc); });
  scene.add(bulbMesh);
  // the snack table and the speaker
  const tblM = U.plastic('#e8e4da', { rough: 0.6 });
  const tbl = new THREE.Mesh(rbox(4.6, 0.16, 2.2, 0.04), tblM); tbl.position.set(4.2, 2.4, -3.4); tbl.castShadow = true; scene.add(tbl);
  for (const [x, z] of [[2.2, -4.3], [6.2, -4.3], [2.2, -2.5], [6.2, -2.5]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), U.plastic('#555')); l.position.set(x, 1.2, z); scene.add(l); }
  const snackCols = ['#2f6bff', '#ff6b2d', '#2fbf4f', '#f2c230'];
  const snacks = snackCols.map((c, i) => { const s = new THREE.Mesh(rbox(0.6, 0.85, 0.22, 0.05), U.plastic(c, { rough: 0.4 })); s.position.set(2.8 + i * 0.75, 2.9, -3.3 + (i % 2) * 0.4); s.rotation.set(-0.2, (i - 1.5) * 0.3, 0); s.castShadow = true; scene.add(s); return s; });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 0.35, 16), U.plastic('#c0392b', { rough: 0.4 })); bowl.position.set(4.6, 2.66, -2.7); scene.add(bowl);
  const spk = new THREE.Group();
  const sbox = new THREE.Mesh(rbox(1.1, 1.5, 0.85, 0.08), U.plastic('#121216', { rough: 0.4 }));
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.9, 1) });
  const sring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.42, 24), ringM); sring.position.set(0, -0.15, 0.44);
  spk.add(sbox, sring); spk.position.set(6.2, 3.25, -4.0); scene.add(spk);

  // ---- cast + clue #1 (the wristband) + clue #2 (monkeys in party hats) ----
  const hero = makeHero(); scene.add(hero.root);
  const monkeys = [0, 1, 2].map((i) => {
    const m = makeMonkey({ scale: 0.8 + (i % 2) * 0.08, fur: ['#8b6d50', '#7a5f46', '#94775a'][i] }); scene.add(m.root);
    const ph = partyHat(['#ff3d8b', '#2de0ff', '#ffd23f'][i], ['#ffd23f', '#ff3d8b', '#2de0ff'][i]); ph.scale.setScalar(0.62); ph.position.set(0.05, 0.12, 0); ph.rotation.z = [0.25, -0.2, 0.1][i]; m.neck.add(ph);
    return m;
  });
  const bandTex = tex(512, 64, (g, w, h) => {
    g.fillStyle = '#ff2d8b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff2fa'; g.font = '900 40px "InterX"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k < 2; k++) g.fillText('\u2605 23 DEC \u2605', w * (0.25 + 0.5 * k), h / 2 + 2);
  });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 40, 1, true), new THREE.MeshStandardMaterial({ map: bandTex, emissiveMap: bandTex, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 0.3, side: THREE.DoubleSide, roughness: 0.4 }));
  band.position.set(1.5, 2.32, -12.5); band.rotation.set(0.5, 1.75, 0.08); scene.add(band);
  const bandGlow = new THREE.PointLight('#ff3d9a', 0, 5, 1.6); bandGlow.position.set(1.5, 2.9, -12.1); scene.add(bandGlow);

  const BPS = TL.bpm / 60;
  function update(t, shot) {
    const beat = (t - B.grid) * BPS;
    const pulse = Math.exp(-((((beat % 1) + 1) % 1)) * 5);
    const dark = t >= B.cut0;
    // the party up here is over: the lights were left on
    for (let i = 0; i < bulbs.length; i++) { const k = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.3); cc.copy(base[i]).multiplyScalar((dark ? 0 : 1.3) * k); bulbMesh.setColorAt(i, cc); }
    bulbMesh.instanceColor.needsUpdate = true;
    warm.intensity = dark ? 0 : 30;
    hemi.intensity = dark ? 0.35 : 0.8;
    hl.update(t, (p) => B.cut0 + 0.6 * clamp((-p.z - 110) / 160, 0, 1)); hl2.update(t, (p) => B.cut0 + 0.3);
    ringM.color.setRGB(0.2, 0.9, 1).multiplyScalar(0.3);
    spk.visible = false;
    band.material.emissiveIntensity = 0.28 + 0.08 * Math.sin(t * 5);
    bandGlow.intensity = t >= B.band ? 1.6 : 3;

    const h = hero;
    resetPose(h); setGoggles(h.goggles, 1); h.binos.visible = false; h.board.visible = false; h.hat.visible = false; h.frizz.visible = false;
    h.root.visible = true;
    if (t < B.monkeys) {
      // walks to the back wall, stops at the wristband
      const u = seg(t, B.roof, B.band - 0.1);
      h.root.position.set(lerp(-1.5, -0.6, u), 0, lerp(2.0, -9.0, easeOut(u))); h.root.rotation.y = Math.PI;
      if (u < 1) walk(h, (t - B.roof) * 9, 0.9); else { idle(h, t, 0.4); h.neck.rotation.x = 0.45; h.setFace('wow'); }
    } else {
      // looking up at the water tanks
      h.root.position.set(-2.8, 0, -6.8); h.root.rotation.y = -2.0;
      idle(h, t, 0.4); h.neck.rotation.x = -0.42; h.setFace(t > B.monkeys + 0.9 ? 'deadpan' : 'wow');
    }
    // monkeys on the tanks, party hats on, bobbing to a beat only they can hear
    const MP = [[-10.2, 4.9, -9.2, 0.25], [-6.6, 4.9, -9.2, -0.2], [-8.4, 1.4, -7.9, 0.05]];
    monkeys.forEach((m, i) => {
      m.root.visible = t >= B.monkeys - 0.05 && t < B.road;
      if (!m.root.visible) return;
      m.acc.shades.visible = i === 1;
      m.root.position.set(MP[i][0], MP[i][1], MP[i][2]); m.root.rotation.y = MP[i][3];
      monkeyPose(m, 'sit');
      m.neck.rotation.x = 0.18 * pulse - 0.05; m.neck.rotation.z = 0.12 * Math.sin(beat * Math.PI + i);
      m.setFace(['mkgrin', 'mkgrin', 'mkO'][i]);
    });
  }
  return { scene, update };
}

// =====================================================================
// THE DRY HILL ROAD (experiment #3, and the easter egg)
// =====================================================================
function roadSignTex() {
  return tex(1024, 600, (g, w, h) => {
    g.fillStyle = '#0f6b3a'; g.fillRect(0, 0, w, h);
    g.lineWidth = 16; g.strokeStyle = '#f4f4f4'; g.beginPath(); g.roundRect(22, 22, w - 44, h - 44, 30); g.stroke();
    g.fillStyle = '#f4f4f4'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 190px "NotoDeva"'; g.fillText('\u0936\u0942\u0932\u093f\u0928\u0940', w * 0.4, h * 0.33);
    g.font = '800 150px "InterX"'; g.fillText('SHOOLINI', w * 0.4, h * 0.72);
    g.font = '800 120px "InterX"'; g.fillText('2', w * 0.85, h * 0.6);
    g.font = '800 60px "InterX"'; g.fillText('km', w * 0.85, h * 0.8);
    // arrow
    g.beginPath(); g.moveTo(w * 0.85, h * 0.1); g.lineTo(w * 0.92, h * 0.27); g.lineTo(w * 0.875, h * 0.27); g.lineTo(w * 0.875, h * 0.44); g.lineTo(w * 0.825, h * 0.44); g.lineTo(w * 0.825, h * 0.27); g.lineTo(w * 0.78, h * 0.27); g.closePath(); g.fill();
  });
}
function makeSled(red = '#b3262d') {
  const g = new THREE.Group();
  const wood = U.plastic(red, { rough: 0.6 }), run = U.plastic('#c9a227', { rough: 0.3, metal: 0.8 });
  for (const sx of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([P(sx * 0.9, 0.12, 1.9), P(sx * 0.9, 0.08, -1.4), P(sx * 0.9, 0.35, -2.0), P(sx * 0.9, 0.85, -1.9), P(sx * 0.9, 0.7, -1.5)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.07, 6), run));
    for (const z of [1.2, -0.9]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), run); s.position.set(sx * 0.9, 0.35, z); g.add(s); }
  }
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(rbox(2.2, 0.12, 0.42, 0.03), wood); s.position.set(0, 0.62, 1.5 - i * 0.52); g.add(s); }
  const back = new THREE.Mesh(rbox(2.2, 0.9, 0.14, 0.04), wood); back.position.set(0, 1.0, 1.75); g.add(back);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
export function buildRoad(cfg, TL) {
  const B = TL.beats;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(new THREE.Color('#121a31'), 0.006);
  nightSky(scene, { moon: [70, 120, 280], moonSize: 64, seed: 12 });
  // the valley below the road, full of lights
  const hl = hills({ seed: 21, lights: 3400, width: 420, spread: 0.85, size: 4.4, bright: 1.35 }); hl.group.position.set(0, -42, 100); hl.group.rotation.y = Math.PI; scene.add(hl.group);
  const hemi = new THREE.HemisphereLight('#6a7fbf', '#2a2620', 0.85); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#b4c3ff', 1.2); moon.position.set(14, 30, 24); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 }); moon.shadow.bias = -0.001;
  scene.add(moon, moon.target);
  const lampL = new THREE.PointLight('#ffb36b', 70, 26, 1.6); lampL.position.set(6.5, 7.0, 4.2); scene.add(lampL);

  // the road runs along x. The camera stands on the hill side looking out (+z):
  // the hero, the black-and-yellow barrier, then the valley full of lights.
  const road = new THREE.Mesh(new THREE.PlaneGeometry(140, 9), new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.9 })); road.material.map.repeat.set(24, 2);
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);
  const lineM = U.plastic('#e3b21d', { rough: 0.7 }), whiteM = U.plastic('#dedbd0', { rough: 0.7 });
  for (let x = -70; x < 70; x += 4) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.2), lineM); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.02, 0); scene.add(d); }
  for (const z of [-4.2, 4.2]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(140, 0.16), whiteM); e.rotation.x = -Math.PI / 2; e.position.set(0, 0.02, z); scene.add(e); }
  const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(140, 30), U.plastic('#433c32', { rough: 0.95 })); shoulder.rotation.x = -Math.PI / 2; shoulder.position.set(0, -0.01, -19.5); scene.add(shoulder);
  const edgeM = U.plastic('#4a4237', { rough: 0.95 });
  const lip = new THREE.Mesh(new THREE.BoxGeometry(140, 8, 2.2), edgeM); lip.position.set(0, -4.0, 6.0); scene.add(lip);
  const rp = mulberry32(17);
  for (let i = 0; i < 14; i++) { const p = pine(8 + rp() * 6, i % 2 ? '#16331f' : '#1b3a25'); p.position.set(-58 + i * 9 + rp() * 3, -9 - rp() * 4, 11 + rp() * 6); scene.add(p); }
  // valley side: the barrier and a street lamp leaning over the road
  scene.add(barrier(-70, 70, 4.9));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7.6, 8), U.plastic('#2a2d33', { metal: 0.5, rough: 0.4 })); pole.position.set(6.5, 3.8, 5.6); scene.add(pole);
  const armM = new THREE.Mesh(rbox(1.6, 0.14, 0.14, 0.04), U.plastic('#2a2d33')); armM.position.set(6.5, 7.5, 4.9); armM.rotation.y = Math.PI / 2; scene.add(armM);
  const lampBulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb36b').multiplyScalar(5) });
  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.8), lampBulbM); lampHead.position.set(6.5, 7.38, 4.3); scene.add(lampHead);
  const fill = new THREE.DirectionalLight('#8fa2d8', 0.55); fill.position.set(-6, 9, -25); scene.add(fill);
  // THE SIGN (the easter egg: never mentioned, just there)
  const sign = new THREE.Group();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 3.0), new THREE.MeshStandardMaterial({ map: roadSignTex(), roughness: 0.55 }));
  const back = new THREE.Mesh(rbox(5.3, 3.2, 0.12, 0.03), U.plastic('#8f969e', { rough: 0.4, metal: 0.6 })); back.position.z = -0.08;
  for (const sx of [-1.7, 1.7]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.4, 8), U.plastic('#8f969e', { rough: 0.4, metal: 0.6 })); p.position.set(sx, -2.2, -0.15); sign.add(p); }
  sign.add(board, back); sign.position.set(-7.8, 4.4, 5.9); sign.rotation.y = Math.PI + 0.22; scene.add(sign);
  // the sled, the hero, a leaf, and Santa (for the blackout)
  const sled = makeSled(); sled.position.set(0, 0, 0.9); scene.add(sled);
  const sled2 = makeSled('#7a1d22'); sled2.position.set(-2.8, 0, 1.4); sled2.rotation.y = 0.4; scene.add(sled2);
  const hero = makeHero({ hat: true }); scene.add(hero.root);
  const santa = makeCharacter({ skin: '#f0c4a6', shirt: '#c8102e', torso: 'santa', pants: '#c8102e', shoes: '#141414', hat: 'santa', beard: true, face: 'santa', torsoW: 2.5, scale: 1.12 });
  scene.add(santa.root);
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, -0.5); leafShape.quadraticCurveTo(0.42, -0.05, 0, 0.55); leafShape.quadraticCurveTo(-0.42, -0.05, 0, -0.5);
  const leaf = new THREE.Mesh(new THREE.ShapeGeometry(leafShape), new THREE.MeshStandardMaterial({ color: '#a8692c', roughness: 0.8, side: THREE.DoubleSide }));
  leaf.castShadow = true; scene.add(leaf);
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Array(240 * 3).fill(0), 3)), new THREE.PointsMaterial({ color: new THREE.Color(0.6, 0.55, 0.48), size: 0.09, transparent: true, opacity: 0.7, depthWrite: false }));
  dust.frustumCulled = false; scene.add(dust);
  const rd = mulberry32(5), dseed = Array.from({ length: 240 }, () => [rd(), rd(), rd()]);

  sled.visible = false; sled2.visible = false; leaf.visible = false; dust.visible = false; santa.root.visible = false;
  // clue #3: somewhere down in the valley, something is pulsing to a beat
  const src = new THREE.Sprite(new THREE.SpriteMaterial({ map: U.softDotTexture(), color: new THREE.Color(0.25, 1.0, 0.45), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  src.position.set(-26, -30, 118); scene.add(src);
  const BPS = TL.bpm / 60;
  function update(t) {
    const dark = t >= B.cut0;
    const beat = (t - B.grid) * BPS;
    const pulse = Math.exp(-((((beat % 1) + 1) % 1)) * 6);
    lampL.intensity = dark ? 0 : 60; lampBulbM.color.set('#ffb36b').multiplyScalar(dark ? 0.05 : 5);
    hl.update(t, (p) => B.cut0 + 0.5 * clamp((-p.z - 95) / 160, 0, 1));
    hemi.intensity = dark ? 0.4 : 0.85;
    const heard = seg(t, B.bass - 0.2, B.bass + 0.3);
    src.scale.setScalar((22 + 16 * pulse) * (0.4 + 0.6 * heard)); src.material.opacity = dark ? 0 : (0.25 + 0.6 * pulse) * (0.35 + 0.65 * heard);
    const h = hero;
    resetPose(h);
    h.root.visible = t < B.cut0;
    h.hat.visible = true; h.binos.visible = false; h.board.visible = false; h.frizz.visible = false;
    setGoggles(h.goggles, 1);
    if (B.m3 !== undefined && t >= B.m3 && t < B.warn) {
      // LOOP 17: he runs off into the fog
      const u = t - B.m3;
      h.root.position.set(1.5 - u * 7.5, 0, 1.6); h.root.rotation.y = -Math.PI / 2;
      walk(h, u * 16, 1.5); h.setFace('wow');
    } else if (t < B.follow) {
      // at the barrier, looking out over the valley; the head starts going with the bass
      h.root.position.set(0, 0, 2.6); h.root.rotation.y = 0;
      idle(h, t, 0.4);
      h.neck.rotation.x = 0.12 + 0.1 * pulse * heard;
      h.neck.rotation.y = -0.25 * easeInOut(seg(t, B.bass, B.bass + 0.5));
      h.setFace(t > B.bass + 0.3 ? 'smirk' : 'deadpan');
    } else {
      // follows it along the road
      const u = t - B.follow;
      h.root.position.set(3.0 - u * 2.2, 0, 1.0); h.root.rotation.y = -Math.PI / 2;
      walk(h, u * 9.5, 1.0); h.setFace('smirk');
    }
  }
  // Loop 49: tiny pointed tracks circling the road sign (elf shoes, on a rewatch)
  { const sh = new THREE.Shape(); sh.moveTo(0, 0.42); sh.quadraticCurveTo(0.16, 0.05, 0.1, -0.22); sh.quadraticCurveTo(0, -0.3, -0.1, -0.22); sh.quadraticCurveTo(-0.16, 0.05, 0, 0.42);
    const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.6, 0.6), transparent: true, opacity: 0.95 });
    for (let i = 0; i < 12; i++) { const u = i / 11, side = i % 2 ? 0.28 : -0.28;
      const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), fm); f.scale.setScalar(1.7); f.rotation.x = -Math.PI / 2; f.rotation.z = Math.atan2(-6, 5.5) + Math.PI;
      f.position.set(-0.5 - 6.0 * u + side * 0.7, 0.04, -0.5 + 5.5 * u + side * 0.7); scene.add(f); } }
  return { scene, update, sign };
}

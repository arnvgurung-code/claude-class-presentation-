// The experiments: the hostel room (#1, the montage, #23), the hostel roof (#2)
// and the dry hill road (#3, with the easter-egg road sign). Each set is its own
// scene with its own copy of the cast, posed as a pure function of time.
import * as THREE from 'three';
import * as U from './lib.js';
import {
  rbox, makeCharacter, resetPose, dance, idle, walk, santaHat, partyHat, goggles, setGoggles,
  binoculars, clipboard, whistle, makeMonkey, monkeyPose,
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

  // ---- cast ----
  const hero = makeHero();
  const fa = makeCharacter(FRIEND_A), fb = makeCharacter(FRIEND_B);
  const warden = makeWarden();
  [hero, fa, fb, warden].forEach((c) => scene.add(c.root));
  const party = partyLights(scene, P(0, 6.5, 0), ['#ff2d8b', '#2de0ff', '#ffc43d']);
  // smoke puffs after the explosion
  const puffTex = U.cloudTexture();
  const puffs = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, color: new THREE.Color(0.55, 0.55, 0.58) })); s.visible = false; scene.add(s); return s; });

  const BPS = TL.bpm / 60;
  const MONT = TL.montage;
  function update(t, shot) {
    const beat = (t - B.grid) * BPS;
    const pulse = Math.exp(-((((beat % 1) + 1) % 1)) * 5);
    const dark = t >= B.cut0;                     // the power cut reaches the room
    const flick = powerAt(t, B.cut0, 0.4);
    // ---- lights ----
    const partying = t >= B.title + 0.3 && t < B.scratch1;
    tube.intensity = 24 * flick * (partying ? 0.15 : 1);
    tubeM.color.setRGB(1.5, 1.6, 1.7).multiplyScalar(flick * (partying ? 0.2 : 1));
    party.forEach((L, i) => {
      const a = t * 1.7 + i * 2.1;
      L.position.set(Math.cos(a) * 4, 6 + Math.sin(t * 2.3 + i), Math.sin(a) * 3.5 - 1);
      L.intensity = partying ? 14 + 20 * pulse : 0;
    });
    disco.rotation.y = t * 1.6;
    disco.material.emissive.setScalar(partying ? 0.6 + 0.5 * pulse : dark ? 0.05 : 0.25);
    ringM.color.setRGB(1, 0.2, 0.7).multiplyScalar(partying ? 1 + 2 * pulse : dark ? 0 : 0.6);
    scrM.color.setRGB(0.35, 0.6, 1.4).multiplyScalar(dark ? 0 : 1);
    spk.scale.setScalar(partying ? 1 + 0.06 * pulse : 1);
    fan.rotation.y = dark ? 2.0 : t * 4.2;
    hl.update(t, (p) => B.cut0 + 0.6 * clamp((p.z - 90) / 160, 0, 1));
    moon.intensity = dark ? 1.5 : 0.9;
    darkFill.intensity = dark ? 5 : 0;
    hemi.intensity = dark ? 0.3 : 0.5;
    // montage: a different colour wash per card
    const card = MONT.find((c) => t >= c.t0 && t < c.t1);
    if (card) { const L = party[card.n % 3]; L.position.set(-2 + (card.n % 4), 6.5, -1.5); L.intensity = 30; tube.intensity = 8; }
    // door + corridor
    const doorOpen = t >= B.door && t < B.roof ? easeOutBack(seg(t, B.door, B.door + 0.32)) : 0;
    const wardenDark = t >= B.count[0] - 0.3 && t < B.count[1];
    doorPiv.rotation.y = wardenDark ? 1.45 : 1.62 * doorOpen;
    corrM.color.setRGB(1.5, 1.4, 1.2).multiplyScalar(wardenDark || dark ? 0 : 1);
    corridorL.intensity = doorOpen > 0.05 && !dark ? 22 : 0;
    torch.intensity = wardenDark ? 70 : 0;

    // ---- hero ----
    const h = hero;
    resetPose(h); h.root.visible = true;
    h.setFace('deadpan'); h.binos.visible = false; h.board.visible = false; h.frizz.visible = false; h.hat.visible = false;
    h.head.material.color.copy(h.skin0); h.acc.hair.visible = true;
    setGoggles(h.goggles, 0);
    if (t < B.title) {
      if (t < 4.62) {
        // at the window, watching through binoculars; lowers them on "...except me"
        h.root.position.set(0, 0, 5.05); h.root.rotation.y = 0;
        idle(h, t, 0.4);
        holdBinos(h, 1 - easeInOut(seg(t, 2.95, 3.55)));
        h.neck.rotation.x = 0.05;
      } else {
        // turns round, clipboard, goggles snap down
        const turn = easeInOut(seg(t, 4.62, 4.95));
        h.root.position.set(0, 0, 5.05 - 0.6 * turn); h.root.rotation.y = Math.PI * turn;
        h.board.visible = t > 4.95;
        h.armL.rotation.x = -1.1 * easeOut(seg(t, 4.95, 5.2));
        const pull = seg(t, 5.95, 6.2);
        h.armR.rotation.x = -2.75 * Math.sin(Math.PI * Math.min(1, pull * 1.0)) * (t < 6.35 ? 1 : 0);
        setGoggles(h.goggles, easeOutBounce(seg(t, 6.12, 6.32)));
        if (t > 6.2) h.setFace('smirk');
        idle(h, t);
      }
    } else if (t < B.roof) {
      // EXPERIMENT #1: the room party, then the warden
      h.root.position.set(0.3, 0, -1.3);
      setGoggles(h.goggles, 1);
      if (t < B.scratch1) { h.root.rotation.y = -0.25; dance(h, beat, 'robot', 1); h.setFace('smirk'); }
      else {
        const look = easeInOut(seg(t, B.door + 0.05, B.door + 0.3));
        h.root.rotation.y = lerp(-0.25, -1.25, look);
        h.armL.rotation.x = -1.57; h.armR.rotation.x = 0;      // frozen mid-robot
        h.setFace(t > B.door + 0.15 ? 'sad' : 'smirk');
      }
    } else if (t < B.road) {
      h.root.visible = false;
    } else if (t < B.boom) {
      // experiments #4..#22: scribbling, then the montage poses
      h.root.position.set(0, 0, 0.6); h.root.rotation.y = Math.PI;
      setGoggles(h.goggles, 1);
      h.board.visible = true;
      h.armL.rotation.x = -1.15; h.armR.rotation.x = -1.0 + 0.18 * Math.sin(t * 30);
      h.setFace('deadpan');
      if (card) {
        resetPose(h);
        const k = card.n;
        h.root.rotation.y = Math.PI + 0.5 * Math.sin(k * 1.7);
        dance(h, k * 0.37, ['robot', 'hands', 'side', 'jump', 'pump', 'twist'][k % 6], 1.2);
        h.setFace(['wow', 'sad', 'deadpan', 'grin'][k % 4]);
        h.hat.visible = k === 15 || k === 19;
        h.board.visible = false;
      }
    } else if (t < B.final) {
      // after #22: blackened, hair blown up, smoking
      h.root.position.set(0, 0, 0.6); h.root.rotation.y = Math.PI;
      setGoggles(h.goggles, 0);
      h.head.material.color.copy(h.skin0).multiplyScalar(0.45);
      h.acc.hair.visible = false; h.frizz.visible = true;
      h.setFace('soot');
      const blink = ((t - B.boom) % 1.7) < 0.09;
      if (blink) h.setFace('deadpan');
      h.body.position.y = -0.03;
      h.armL.rotation.z = 0.12; h.armR.rotation.z = -0.12;
      h.neck.rotation.z = 0.04 * Math.sin(t * 2);
    } else {
      // EXPERIMENT #23: at the window, goggles up, looks straight at you
      h.root.position.set(0, 0, 4.6); h.root.rotation.y = Math.PI;
      setGoggles(h.goggles, 1 - easeInOut(seg(t, B.final + 0.45, B.final + 0.75)));
      if (t > B.final + 0.42 && t < B.final + 0.78) { h.armR.rotation.x = -2.9; h.armR.rotation.z = 0.2; }
      h.neck.rotation.x = 0.06;
      h.setFace(t > B.final + 0.75 ? 'smirk' : 'deadpan');
      idle(h, t, 0.5);
      if (t >= B.silence) { h.neck.rotation.x = -0.35; h.setFace('wow'); }
    }
    // smoke after the boom
    puffs.forEach((s) => (s.visible = false));
    if (t >= B.boom && t < B.final) {
      h.root.updateMatrixWorld(true);
      puffs.forEach((s, i) => {
        const a = ((t - B.boom) * 0.8 + i / puffs.length) % 1;
        const p = h.neck.localToWorld(P(-0.5 + (i % 3) * 0.5, 1.6 + a * 2.6, -0.2 + (i % 2) * 0.3));
        s.position.copy(p); s.scale.setScalar(0.6 + a * 1.8); s.material.opacity = 0.5 * (1 - a); s.visible = true;
      });
    }

    // ---- friends (room party) ----
    [fa, fb].forEach((f, i) => {
      resetPose(f);
      f.root.visible = t >= B.title && t < B.roof;
      if (!f.root.visible) return;
      f.root.position.set([-2.1, 2.4][i], 0, [-3.4, -3.0][i]);
      if (t < B.scratch1) { f.root.rotation.y = [0.5, -0.6][i]; dance(f, beat + i * 0.3, ['hands', 'pump'][i], 1.1); f.setFace(['happy', 'grin'][i]); }
      else {
        const look = easeInOut(seg(t, B.door + 0.1, B.door + 0.4));
        f.root.rotation.y = lerp([0.5, -0.6][i], [-1.1, -1.4][i], look);
        f.armL.rotation.x = -2.6; f.armR.rotation.x = [-2.6, -0.4][i];
        f.setFace(t > B.door + 0.2 ? 'wow' : ['happy', 'grin'][i]);
      }
    });

    // ---- the warden ----
    resetPose(warden);
    warden.root.visible = (t >= B.door - 0.1 && t < B.roof) || wardenDark;
    if (warden.root.visible) {
      warden.root.position.set(8.4, 0, 0.1); warden.root.rotation.y = -Math.PI / 2;
      if (!wardenDark) {
        const step = easeOut(seg(t, B.door + 0.2, B.door + 0.6));
        warden.root.position.x = 8.4 - 1.0 * step;
        warden.armL.rotation.x = -0.3; warden.armR.rotation.x = -0.3;
        if (t > B.door + 0.55) { warden.armR.rotation.x = -2.3; warden.armR.rotation.z = 0.35; warden.neck.rotation.x = -0.05; } // whistle!
        warden.setFace('stern');
      } else {
        // the blackout: torch under the chin, looking up
        warden.root.position.set(7.6, 0, 0.1);
        warden.armR.rotation.x = -1.0; warden.armR.rotation.z = 0.5;
        warden.neck.rotation.x = -0.42; warden.setFace('wow');
        warden.root.updateMatrixWorld(true);
        torch.position.copy(warden.root.localToWorld(P(0.4, 3.1, 1.2)));
        torch.target.position.copy(warden.root.localToWorld(P(0, 5.0, 0.5)));
      }
    }
    if (shot && shot.shadow) { /* fixed shadow frustum for the room */ }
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

  // ---- cast ----
  const hero = makeHero();
  const fa = makeCharacter(FRIEND_A), fb = makeCharacter(FRIEND_B);
  [hero, fa, fb].forEach((c) => scene.add(c.root));
  const monkeys = [0, 1, 2, 3].map((i) => { const m = makeMonkey({ scale: 0.8 + (i % 2) * 0.08, fur: ['#8b6d50', '#7a5f46', '#94775a', '#6f5640'][i] }); scene.add(m.root); return m; });
  const chips = new THREE.Mesh(rbox(0.6, 0.85, 0.22, 0.05), U.plastic('#ff6b2d', { rough: 0.4 })); scene.add(chips);

  const BPS = TL.bpm / 60;
  // monkey paths: [start x,z] over the back parapet -> target
  const MK = [
    { from: P(1.5, 2.2, -13.2), to: P(3.2, 2.6, -3.6), delay: 0.0, act: 'grab' },
    { from: P(5.5, 2.2, -13.2), to: P(6.1, 2.6, -4.2), delay: 0.18, act: 'speaker' },
    { from: P(-6.6, 2.2, -13.2), to: P(-6.6, 4.75, -9.4), delay: 0.3, act: 'tank' },
    { from: P(-3.0, 2.2, -13.2), to: P(-1.6, 0, -1.2), delay: 0.42, act: 'screech' },
  ];
  function update(t, shot) {
    const beat = (t - B.grid) * BPS;
    const pulse = Math.exp(-((((beat % 1) + 1) % 1)) * 5);
    const dark = t >= B.cut0;
    const partying = t < B.scratch2;
    for (let i = 0; i < bulbs.length; i++) { const k = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.3); cc.copy(base[i]).multiplyScalar((dark ? 0 : 1.9) * k); bulbMesh.setColorAt(i, cc); }
    bulbMesh.instanceColor.needsUpdate = true;
    warm.intensity = dark ? 0 : 50;
    hemi.intensity = dark ? 0.35 : 0.8;
    hl.update(t, (p) => B.cut0 + 0.6 * clamp((-p.z - 110) / 160, 0, 1)); hl2.update(t, (p) => B.cut0 + 0.3);
    ringM.color.setRGB(0.2, 0.9, 1).multiplyScalar(partying ? 1 + 2 * pulse : 0.3);

    // hero + friends: party, then frozen staring at the monkeys
    const freeze = t >= B.scratch2;
    [[hero, P(0, 0, 0.2), 'robot', 0.1], [fa, P(-2.8, 0, -1.6), 'hands', 0.35], [fb, P(2.7, 0, -1.3), 'pump', -0.35]].forEach(([c, p, st, ry], i) => {
      resetPose(c); c.root.position.copy(p);
      if (c === hero) { setGoggles(hero.goggles, 1); hero.binos.visible = false; hero.board.visible = false; hero.hat.visible = false; hero.frizz.visible = false; }
      if (!freeze) { c.root.rotation.y = ry; dance(c, beat + i * 0.3, st, 1.1); c.setFace(['smirk', 'happy', 'grin'][i]); }
      else {
        // frozen facing us while the raid happens behind them; then the slow head turn
        c.root.rotation.y = ry;
        c.armL.rotation.x = -1.4; c.armR.rotation.x = [0, -2.6, -1.4][i];
        c.setFace(t > B.monkeys + 0.25 ? ['wow', 'wow', 'wow'][i] : ['smirk', 'happy', 'grin'][i]);
        c.neck.rotation.y = [1.0, -0.9, 0.9][i] * easeInOut(seg(t, B.monkeys + 0.9 + i * 0.12, B.monkeys + 1.25 + i * 0.12));
      }
    });
    // snacks + speaker get stolen
    const steal = (k) => t >= B.monkeys + MK[k].delay + 0.62;
    snacks[0].visible = !steal(0); snacks[2].visible = !steal(0);
    spk.visible = true; chips.visible = false;
    // monkeys
    monkeys.forEach((m, i) => {
      const M = MK[i];
      const t0 = B.monkeys + M.delay;
      const countdown = t >= B.count[1] - 0.25 && t < B.count[2];
      m.root.visible = (t >= t0 && t < B.road) || (countdown && i === 2);
      if (!m.root.visible) return;
      m.acc.shades.visible = false;
      if (countdown) {
        // the blackout: perched on the tank, a stolen chip packet, looking up
        m.root.position.set(-6.6, 4.75, -9.2); m.root.rotation.y = 0.15;
        monkeyPose(m, 'eat', t * 2); m.neck.rotation.x = -0.45; m.setFace('mkO');
        return;
      }
      const u = seg(t, t0, t0 + 0.62);
      const pos = M.from.clone().lerp(M.to, easeOut(u));
      pos.y += Math.sin(u * Math.PI) * 1.8;
      m.root.position.copy(pos);
      m.root.rotation.y = Math.atan2(M.to.x - M.from.x, M.to.z - M.from.z);
      if (u < 1) { monkeyPose(m, 'hop', u * Math.PI); m.setFace('mkO'); return; }
      const dt = t - t0 - 0.62;
      if (M.act === 'grab') { monkeyPose(m, 'eat', dt * 3); m.setFace('mkgrin'); m.root.rotation.y = 0.3; m.root.position.y = 2.5; }
      else if (M.act === 'speaker') {
        // grabs the speaker and runs off along the parapet
        monkeyPose(m, 'carry', dt * 14); m.setFace('mkO');
        const run = Math.max(0, dt - 0.15);
        m.root.position.set(6.1 + run * 6.0, 2.5 + Math.abs(Math.sin(run * 9)) * 0.4, -4.2 + run * 1.5);
        m.root.rotation.y = 1.3;
        m.root.updateMatrixWorld(true);
        spk.position.copy(m.root.localToWorld(P(0, 4.6, 0.3)));
        spk.rotation.set(0.2 * Math.sin(dt * 10), 1.3, 0.3 * Math.sin(dt * 7));
      } else if (M.act === 'tank') { monkeyPose(m, 'sit'); m.setFace('mk'); m.root.rotation.y = 0.5; m.neck.rotation.y = 0.4 * Math.sin(dt * 3); }
      else { monkeyPose(m, 'hop', dt * 9); m.setFace('mkO'); m.root.rotation.y = 0.2; }
    });
    if (!(t >= B.monkeys + MK[1].delay + 0.77)) { spk.position.set(6.2, 3.25, -4.0); spk.rotation.set(0, 0, 0); }
    // the stolen chip packet in the countdown monkey's hand
    if (t >= B.count[1] - 0.25 && t < B.count[2]) {
      chips.visible = true; monkeys[2].root.updateMatrixWorld(true);
      chips.position.copy(monkeys[2].armR.localToWorld(P(0, -1.6, 0.3))); chips.rotation.set(0.4, 0.3, 0.2);
    }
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

  function update(t) {
    const dark = t >= B.cut0;
    lampL.intensity = dark ? 0 : 60; lampBulbM.color.set('#ffb36b').multiplyScalar(dark ? 0.05 : 5);
    hl.update(t, (p) => B.cut0 + 0.5 * clamp((-p.z - 95) / 160, 0, 1));
    hemi.intensity = dark ? 0.4 : 0.85;
    const h = hero;
    resetPose(h);
    h.root.visible = t < B.cut0;
    // sitting on the sled, hat on, waiting for snow
    h.root.position.set(0, 0.72, 1.55); h.root.rotation.y = Math.PI;
    h.body.position.y = -1.32; h.legL.rotation.x = -1.48; h.legR.rotation.x = -1.48;
    h.armL.rotation.x = -0.75; h.armR.rotation.x = -0.75; h.armL.rotation.z = -0.15; h.armR.rotation.z = 0.15;
    h.hat.visible = true; h.binos.visible = false; h.board.visible = false; h.frizz.visible = false;
    setGoggles(h.goggles, 0);
    const lookUp = t < B.leaf ? easeInOut(seg(t, B.road + 0.3, B.road + 0.9)) : 1 - easeInOut(seg(t, B.leaf + 0.9, B.leaf + 1.3));
    h.neck.rotation.x = -0.5 * lookUp;
    h.setFace(t < B.leaf + 0.9 ? 'smile' : 'deadpan');
    if (t > B.leaf + 1.6) h.setFace('sad');
    // the leaf skitters past (no snow, just one dry leaf)
    const lt = t - B.leaf;
    leaf.visible = lt > -0.2 && lt < 2.6;
    if (leaf.visible) {
      const x = 9 - lt * 7.5;
      leaf.position.set(x, 0.35 + 0.3 * Math.abs(Math.sin(lt * 7)) + 0.6 * Math.max(0, Math.sin(lt * 2.2)), -1.6 + 0.4 * Math.sin(lt * 3));
      leaf.rotation.set(lt * 9, lt * 6, lt * 11);
    }
    const da = dust.geometry.attributes.position.array;
    dseed.forEach(([a, b, c], i) => {
      const u = lt * (1.5 + a) + b * 3;
      da[i * 3] = 9 - ((u * 5) % 18) + (c - 0.5);
      da[i * 3 + 1] = 0.05 + 0.6 * a * Math.abs(Math.sin(u * 2 + c * 6));
      da[i * 3 + 2] = -3.2 + c * 3.5;
    });
    dust.geometry.attributes.position.needsUpdate = true;
    dust.material.opacity = lt > 0 && lt < 2.4 ? 0.6 * Math.sin(Math.PI * lt / 2.4) : 0;
    // Santa: also waiting for snow (the blackout cut)
    resetPose(santa);
    santa.root.visible = t >= B.count[2] - 0.25 && t < B.silence;
    if (santa.root.visible) {
      santa.root.position.set(-0.4, 0, 1.0); santa.root.rotation.y = Math.PI - 0.25;
      santa.neck.rotation.x = -0.45; santa.setFace('santa');
      santa.armL.rotation.x = -0.4; santa.armR.rotation.x = -0.4;
    }
  }
  return { scene, update, sign };
}

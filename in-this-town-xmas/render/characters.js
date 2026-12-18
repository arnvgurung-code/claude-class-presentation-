// Blocky R6-style characters (Roblox-like), built from rounded boxes,
// with procedural poses: walk, dribble, dance, conga, strut.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, plastic, clamp } from './lib.js';

const GEO = {};
export function rbox(w, h, d, r = 0.07, s = 2) {
  const k = [w, h, d, r, s].join('_');
  if (!GEO[k]) GEO[k] = new RoundedBoxGeometry(w, h, d, s, r);
  return GEO[k];
}

// ---------- faces ----------
const FACE = {};
export function faceTex(kind) {
  if (FACE[kind]) return FACE[kind];
  FACE[kind] = canvasTexture(256, 256, (g) => {
    const ink = '#151515';
    g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
    const eye = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
    const shine = (x, y) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fill(); g.fillStyle = ink; };
    switch (kind) {
      case 'smile':
        eye(94, 96, 14, 25); eye(162, 96, 14, 25); shine(98, 86); shine(166, 86);
        g.lineWidth = 11; g.beginPath(); g.arc(128, 116, 56, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
        break;
      case 'deadpan':
        eye(94, 104, 13, 17); eye(162, 104, 13, 17);
        g.lineWidth = 10; g.beginPath(); g.moveTo(76, 90); g.lineTo(112, 91); g.moveTo(144, 91); g.lineTo(180, 90); g.stroke();
        g.lineWidth = 10; g.beginPath(); g.moveTo(104, 174); g.lineTo(152, 174); g.stroke();
        break;
      case 'sad':
        eye(94, 104, 13, 19); eye(162, 104, 13, 19);
        g.lineWidth = 9; g.beginPath(); g.moveTo(76, 84); g.lineTo(110, 94); g.moveTo(146, 94); g.lineTo(180, 84); g.stroke();
        g.lineWidth = 10; g.beginPath(); g.arc(128, 196, 26, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
        break;
      case 'smirk':
        eye(94, 100, 13, 23); eye(162, 100, 13, 23);
        g.lineWidth = 10; g.beginPath(); g.moveTo(98, 170); g.quadraticCurveTo(140, 182, 168, 152); g.stroke();
        break;
      case 'grin':
        eye(94, 90, 14, 25); eye(162, 90, 14, 25); shine(98, 80); shine(166, 80);
        g.beginPath(); g.moveTo(72, 138); g.quadraticCurveTo(128, 226, 184, 138); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(80, 141); g.lineTo(176, 141); g.lineTo(170, 156); g.lineTo(86, 156); g.closePath(); g.fill();
        break;
      case 'happy':
        g.lineWidth = 11;
        g.beginPath(); g.arc(94, 110, 18, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
        g.beginPath(); g.arc(162, 110, 18, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
        g.beginPath(); g.moveTo(80, 140); g.quadraticCurveTo(128, 212, 176, 140); g.closePath(); g.fill();
        break;
      case 'cool': // eyes hidden by shades
        g.lineWidth = 10; g.beginPath(); g.moveTo(100, 168); g.quadraticCurveTo(136, 186, 168, 156); g.stroke();
        break;
      case 'coolgrin':
        g.beginPath(); g.moveTo(80, 146); g.quadraticCurveTo(128, 218, 176, 146); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.fillRect(88, 148, 80, 13);
        break;
      case 'santa':
        eye(96, 92, 12, 19); eye(160, 92, 12, 19); shine(99, 85); shine(163, 85);
        break;
      case 'wow':
        eye(94, 92, 15, 26); eye(162, 92, 15, 26); shine(98, 82); shine(166, 82);
        g.beginPath(); g.ellipse(128, 170, 18, 24, 0, 0, Math.PI * 2); g.fill();
        break;
      case 'stern': // the warden: heavy brows, flat mouth (the moustache sits on top)
        eye(94, 106, 12, 15); eye(162, 106, 12, 15);
        g.lineWidth = 14; g.beginPath(); g.moveTo(70, 80); g.lineTo(114, 96); g.moveTo(142, 96); g.lineTo(186, 80); g.stroke();
        g.lineWidth = 9; g.beginPath(); g.moveTo(102, 196); g.lineTo(154, 196); g.stroke();
        break;
      case 'party': // the warden at the party
        g.lineWidth = 11;
        g.beginPath(); g.arc(94, 104, 16, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
        g.beginPath(); g.arc(162, 104, 16, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
        g.beginPath(); g.moveTo(86, 176); g.quadraticCurveTo(128, 230, 170, 176); g.closePath(); g.fill();
        break;
      case 'soot': { // after experiment #22: blackened face, white blinking eyes
        g.fillStyle = 'rgba(20,16,14,0.88)';
        for (const [x, y, r] of [[128, 120, 118], [60, 70, 50], [200, 190, 60], [80, 200, 46]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#fff';
        g.beginPath(); g.ellipse(94, 104, 17, 15, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(162, 104, 17, 15, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink; g.beginPath(); g.arc(96, 106, 6, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(160, 106, 6, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#e9e1d6'; g.lineWidth = 8; g.beginPath(); g.moveTo(106, 178); g.lineTo(150, 178); g.stroke();
        break;
      }
      case 'mk': case 'mkO': case 'mkgrin': { // monkey: close-set eyes, nostrils, mouth
        eye(104, 92, 11, 14); eye(152, 92, 11, 14); shine(107, 86); shine(155, 86);
        g.beginPath(); g.ellipse(118, 140, 5, 7, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(138, 140, 5, 7, 0, 0, Math.PI * 2); g.fill();
        if (kind === 'mkO') { g.beginPath(); g.ellipse(128, 190, 26, 30, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(108, 166, 40, 9); g.fillRect(108, 205, 40, 9); }
        else if (kind === 'mkgrin') { g.beginPath(); g.moveTo(92, 178); g.quadraticCurveTo(128, 222, 164, 178); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(98, 180, 60, 10); }
        else { g.lineWidth = 8; g.beginPath(); g.moveTo(108, 186); g.quadraticCurveTo(128, 194, 148, 186); g.stroke(); }
        break;
      }
    }
  });
  return FACE[kind];
}

// ---------- torso designs (front decal) ----------
const TORSO = {};
function torsoTex(kind, base, accent, extra = '') {
  const k = [kind, base, accent, extra].join('|');
  if (TORSO[k]) return TORSO[k];
  TORSO[k] = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    switch (kind) {
      case 'jersey': {
        g.fillStyle = accent;
        g.beginPath(); g.moveTo(66, 0); g.quadraticCurveTo(128, 96, 190, 0); g.lineTo(168, 0); g.quadraticCurveTo(128, 64, 88, 0); g.closePath(); g.fill();
        g.fillRect(0, 0, 18, h); g.fillRect(w - 18, 0, 18, h);
        g.font = '150px "Anton"'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 10; g.strokeStyle = '#111'; g.strokeText(extra || '7', 128, 160);
        g.fillStyle = accent; g.fillText(extra || '7', 128, 160);
        break;
      }
      case 'puffer': {
        g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 6;
        for (let y = 40; y < h; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,0.10)';
        for (let y = 10; y < h; y += 52) g.fillRect(0, y, w, 14);
        g.fillStyle = '#d9d9d9'; g.fillRect(124, 0, 8, h);
        g.fillStyle = accent; g.fillRect(0, 0, w, 26);
        break;
      }
      case 'hoodie': {
        g.fillStyle = 'rgba(0,0,0,0.18)';
        g.beginPath(); g.moveTo(60, 160); g.lineTo(196, 160); g.lineTo(214, 236); g.lineTo(42, 236); g.closePath(); g.fill();
        g.strokeStyle = '#f0f0f0'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(108, 8); g.lineTo(104, 92); g.moveTo(148, 8); g.lineTo(152, 92); g.stroke();
        g.fillStyle = accent; g.font = '64px "Lilita One"'; g.textAlign = 'center'; g.fillText(extra || '', 128, 140);
        break;
      }
      case 'jacket': {
        g.fillStyle = accent; g.fillRect(0, 0, w, 30);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(125, 0, 6, h);
        g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(40, 150, 60, 8); g.fillRect(156, 150, 60, 8);
        break;
      }
      case 'santa': {
        g.fillStyle = '#f4f4f4'; g.fillRect(108, 0, 40, h);
        g.fillStyle = '#141414'; g.fillRect(0, 158, w, 40);
        g.fillStyle = '#f2c230'; g.fillRect(100, 150, 56, 56);
        g.fillStyle = '#141414'; g.fillRect(114, 164, 28, 28);
        break;
      }
      case 'elf': {
        g.fillStyle = accent; // collar points
        for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(i * 52, 0); g.lineTo(i * 52 + 52, 0); g.lineTo(i * 52 + 26, 52); g.closePath(); g.fill(); }
        g.fillStyle = '#3a2412'; g.fillRect(0, 170, w, 30);
        g.fillStyle = '#f2c230'; g.fillRect(108, 166, 40, 38);
        break;
      }
      case 'labcoat': { // white coat open over a red tee, pocket with pens, buttons
        g.fillStyle = accent;
        g.beginPath(); g.moveTo(86, 0); g.lineTo(170, 0); g.lineTo(150, 120); g.lineTo(106, 120); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(86, 0); g.lineTo(118, 132); g.lineTo(118, h); g.moveTo(170, 0); g.lineTo(138, 132); g.lineTo(138, h); g.stroke();
        g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(118, 132, 20, h - 132);
        g.fillStyle = '#b9c0c9'; [150, 190, 230].forEach((y) => { g.beginPath(); g.arc(150, y, 7, 0, Math.PI * 2); g.fill(); });
        g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 4; g.strokeRect(176, 64, 54, 50);
        g.fillStyle = '#2f6bff'; g.fillRect(186, 40, 9, 34); g.fillStyle = '#d7263d'; g.fillRect(202, 46, 9, 28); g.fillStyle = '#222'; g.fillRect(216, 42, 7, 32);
        break;
      }
      case 'sparkle': {
        let s = 99;
        const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.5})`; g.fillRect(r() * w, r() * h, 4, 4); }
        g.fillStyle = accent; g.fillRect(0, 0, w, 18);
        break;
      }
      default: {
        g.fillStyle = accent; g.fillRect(0, 0, w, 20);
      }
    }
  });
  return TORSO[k];
}

function stripeTex(c1, c2) {
  return canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h);
    g.fillStyle = c2;
    for (let i = -h; i < w; i += 32) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 16, h); g.lineTo(i + 16 + h, 0); g.lineTo(i + h, 0); g.closePath(); g.fill(); }
  });
}

// ---------- accessories (children of neck; neck-space y=0 is the neck joint) ----------
export function santaHat(red = '#c8102e') {
  const g = new THREE.Group();
  const fur = plastic('#f4f4f4', { rough: 0.95 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.3, 24), fur);
  brim.position.y = 1.3;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.4, 24), plastic(red, { rough: 0.85 }));
  cone.position.set(0, 2.0, -0.08); cone.rotation.x = -0.38;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), fur);
  pom.position.set(0, 2.62, -0.36);
  g.add(brim, cone, pom);
  return g;
}
export function partyHat(c1 = '#ff3d8b', c2 = '#ffd23f') {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.15, 20), new THREE.MeshStandardMaterial({ map: stripeTex(c1, c2), roughness: 0.5 }));
  cone.position.set(0, 1.85, 0); cone.rotation.z = 0.16;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), plastic(c2, { rough: 0.6 }));
  pom.position.set(-0.09, 2.42, 0);
  g.add(cone, pom);
  return g;
}
export function elfHat() {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.26, 20), plastic('#c8102e', { rough: 0.8 }));
  band.position.y = 1.3;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.8, 20), plastic('#1f8a3b', { rough: 0.8 }));
  cone.position.set(0, 2.15, -0.15); cone.rotation.x = -0.55;
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), plastic('#f2c230', { rough: 0.25, metal: 0.8 }));
  bell.position.set(0, 2.82, -0.62);
  g.add(band, cone, bell);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.55, 10), null);
    ear.userData.skinEar = true;
    ear.position.set(s * 0.78, 0.78, 0); ear.rotation.z = -s * 1.3;
    g.add(ear);
  }
  return g;
}
export function antlers() {
  const g = new THREE.Group();
  const m = plastic('#6b4423', { rough: 0.8 });
  const band = new THREE.Mesh(rbox(1.32, 0.14, 1.32, 0.06), plastic('#1a1a1a'));
  band.position.y = 1.2;
  g.add(band);
  for (const s of [-1, 1]) {
    const main = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.0, 8), m);
    main.position.set(s * 0.42, 1.7, 0); main.rotation.z = -s * 0.45;
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.45, 8), m);
    t1.position.set(s * 0.5, 1.95, 0); t1.rotation.z = s * 0.6;
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.4, 8), m);
    t2.position.set(s * 0.78, 2.05, 0); t2.rotation.z = -s * 1.0;
    g.add(main, t1, t2);
  }
  return g;
}
export function headband(color = '#f4f4f4', stripe = '#d7263d') {
  const g = new THREE.Group();
  const b = new THREE.Mesh(rbox(1.31, 0.22, 1.31, 0.33, 4), plastic(color, { rough: 0.9 }));
  b.position.y = 1.02;
  const s = new THREE.Mesh(rbox(1.33, 0.07, 1.33, 0.33, 4), plastic(stripe, { rough: 0.9 }));
  s.position.y = 1.02;
  g.add(b, s);
  return g;
}
export function shades() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: '#08080b', roughness: 0.1, metalness: 0.6 });
  const lensGeo = rbox(0.46, 0.27, 0.08, 0.035);
  const l = new THREE.Mesh(lensGeo, m); l.position.x = 0.26;
  const r = new THREE.Mesh(lensGeo, m); r.position.x = -0.26;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), m);
  bridge.position.y = 0.06;
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.2) }));
  glint.position.set(0.34, 0.07, 0.045); glint.rotation.z = 0.5;
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.72), m); tl.position.set(0.66, 0.05, -0.33);
  const tr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.72), m); tr.position.set(-0.66, 0.05, -0.33);
  g.add(l, r, bridge, glint, tl, tr);
  g.userData.rest = new THREE.Vector3(0, 0.72, 0.68);
  g.position.copy(g.userData.rest);
  return g;
}
export function wardenCap() {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.7, 0.5, 24), plastic('#24304a', { rough: 0.7 }));
  crown.position.y = 1.42;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.715, 0.715, 0.14, 24), plastic('#111318', { rough: 0.5 }));
  band.position.y = 1.24;
  const visor = new THREE.Mesh(rbox(1.0, 0.07, 0.5, 0.03), plastic('#0c0d10', { rough: 0.25 }));
  visor.position.set(0, 1.2, 0.72); visor.rotation.x = 0.22;
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), plastic('#d4af37', { rough: 0.3, metal: 0.8 }));
  badge.position.set(0, 1.45, 0.745);
  g.add(crown, band, visor, badge);
  return g;
}
// Lab goggles: set k = 0 for pushed up on the forehead, 1 for over the eyes.
export function goggles() {
  const g = new THREE.Group();
  const rub = plastic('#26303d', { rough: 0.5 });
  const band = new THREE.Mesh(rbox(1.35, 0.17, 1.35, 0.32, 4), rub);
  g.add(band);
  const lensM = new THREE.MeshStandardMaterial({ color: '#a8dcff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.5 });
  for (const sx of [-1, 1]) {
    const fr = new THREE.Mesh(rbox(0.5, 0.38, 0.17, 0.1), rub); fr.position.set(sx * 0.27, 0, 0.67);
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), lensM); lens.position.set(sx * 0.27, 0, 0.758);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.035), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.4) }));
    gl.position.set(sx * 0.27 + 0.08, 0.07, 0.762); gl.rotation.z = 0.5;
    g.add(fr, lens, gl);
  }
  g.userData.lensM = lensM;
  return g;
}
export function setGoggles(gg, k) {
  gg.position.set(0, lerpN(1.14, 0.72, k), lerpN(-0.04, 0, k));
  gg.rotation.x = lerpN(-0.42, 0, k);
}
const lerpN = (a, b, t) => a + (b - a) * t;
export function binoculars() {
  const g = new THREE.Group();
  const m = plastic('#17191e', { rough: 0.45 });
  const trim = plastic('#5b616b', { rough: 0.3, metal: 0.6 });
  const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.18, 0.32, 0.55) });
  for (const sx of [-1, 1]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.78, 16), m); barrel.rotation.x = Math.PI / 2; barrel.position.set(sx * 0.27, 0, 0.1);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.08, 16), trim); ring.rotation.x = Math.PI / 2; ring.position.set(sx * 0.27, 0, 0.47);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), glass); lens.position.set(sx * 0.27, 0, 0.515);
    const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.18, 12), m); eye.rotation.x = Math.PI / 2; eye.position.set(sx * 0.27, 0, -0.36);
    g.add(barrel, ring, lens, eye);
  }
  const bridge = new THREE.Mesh(rbox(0.34, 0.16, 0.5, 0.05), m); bridge.position.set(0, 0.04, 0.05);
  g.add(bridge);
  return g;
}
export function clipboard() {
  const g = new THREE.Group();
  const board = new THREE.Mesh(rbox(0.95, 1.25, 0.06, 0.03), plastic('#8a5a2b', { rough: 0.7 }));
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.02), new THREE.MeshStandardMaterial({ map: canvasTexture(128, 160, (c, w, h) => {
    c.fillStyle = '#f7f4ea'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7aa0d8'; c.lineWidth = 2; for (let y = 30; y < h; y += 14) { c.beginPath(); c.moveTo(8, y); c.lineTo(w - 8, y); c.stroke(); }
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 3; for (let y = 30; y < h - 20; y += 28) { c.beginPath(); c.moveTo(14, y - 3); c.lineTo(14 + 40 + ((y * 7) % 50), y - 3); c.stroke(); }
    c.strokeStyle = '#d7263d'; c.lineWidth = 4; c.beginPath(); c.moveTo(80, 120); c.lineTo(110, 150); c.moveTo(110, 120); c.lineTo(80, 150); c.stroke();
  }), roughness: 0.8 }));
  paper.position.set(0, -0.08, 0.035);
  const clip = new THREE.Mesh(rbox(0.42, 0.14, 0.1, 0.03), plastic('#c9ced6', { rough: 0.25, metal: 0.8 })); clip.position.set(0, 0.56, 0.05);
  g.add(board, paper, clip);
  return g;
}
export function whistle() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 12), plastic('#cfd5dd', { rough: 0.15, metal: 0.9 }));
  body.rotation.x = Math.PI / 2;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), plastic('#cfd5dd', { rough: 0.15, metal: 0.9 })); ball.position.set(0, -0.04, 0.12);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 6, 24), plastic('#d7263d', { rough: 0.6 })); cord.rotation.x = Math.PI / 2 - 0.25; cord.position.set(0, -0.42, -0.42);
  g.add(body, ball, cord);
  return g;
}

// ---------- monkeys (the roof thieves, later the DJ) ----------
export function makeMonkey(o = {}) {
  const opt = Object.assign({ fur: '#8b6d50', face: '#e3a38c', belly: '#bfa284', scale: 0.85, face0: 'mk' }, o);
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const furM = plastic(opt.fur, { rough: 0.85 }), faceM = plastic(opt.face, { rough: 0.6 });
  const torso = new THREE.Mesh(rbox(1.18, 1.4, 0.98, 0.3, 3), furM); torso.position.y = 1.85; torso.rotation.x = 0.18;
  const belly = new THREE.Mesh(rbox(0.78, 0.95, 0.1, 0.2, 3), plastic(opt.belly, { rough: 0.8 })); belly.position.set(0, 1.78, 0.5); belly.rotation.x = 0.18;
  body.add(torso, belly);
  const neck = new THREE.Group(); neck.position.set(0, 2.55, 0.22); body.add(neck);
  const head = new THREE.Mesh(rbox(1.02, 0.94, 0.92, 0.34, 4), furM); head.position.y = 0.44;
  const muzzle = new THREE.Mesh(rbox(0.8, 0.66, 0.3, 0.24, 3), faceM); muzzle.position.set(0, 0.36, 0.42);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(opt.face0), transparent: true, alphaTest: 0.04, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66), faceMat); face.position.set(0, 0.38, 0.575);
  neck.add(head, muzzle, face);
  for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), faceM); ear.position.set(sx * 0.56, 0.52, 0); ear.scale.set(0.6, 1, 1); neck.add(ear); }
  const mkArm = (x) => {
    const piv = new THREE.Group(); piv.position.set(x, 2.35, 0.1);
    const a = new THREE.Mesh(rbox(0.36, 1.5, 0.36, 0.12, 2), furM); a.position.y = -0.7;
    const hd = new THREE.Mesh(rbox(0.34, 0.26, 0.38, 0.1, 2), faceM); hd.position.y = -1.48;
    piv.add(a, hd); body.add(piv); return piv;
  };
  const armL = mkArm(0.74), armR = mkArm(-0.74);
  const mkLeg = (x) => {
    const piv = new THREE.Group(); piv.position.set(x, 1.15, 0);
    const l = new THREE.Mesh(rbox(0.44, 1.0, 0.44, 0.14, 2), furM); l.position.y = -0.5;
    const ft = new THREE.Mesh(rbox(0.42, 0.18, 0.62, 0.07, 2), faceM); ft.position.set(0, -1.02, 0.12);
    piv.add(l, ft); body.add(piv); return piv;
  };
  const legL = mkLeg(0.34), legR = mkLeg(-0.34);
  const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.25, -0.45), new THREE.Vector3(0, 0.9, -1.1), new THREE.Vector3(0, 1.3, -1.7), new THREE.Vector3(0, 2.1, -1.75), new THREE.Vector3(0, 2.4, -1.35)]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 20, 0.09, 6), furM); body.add(tail);
  const acc = { shades: shades() }; acc.shades.scale.setScalar(0.8); acc.shades.userData.rest = new THREE.Vector3(0, 0.56, 0.6); acc.shades.position.copy(acc.shades.userData.rest); acc.shades.visible = false; neck.add(acc.shades);
  if (opt.headphones) { acc.headphones = headphones(); acc.headphones.scale.setScalar(0.8); acc.headphones.position.y = -0.08; neck.add(acc.headphones); }
  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  face.castShadow = false;
  root.scale.setScalar(opt.scale);
  return { root, body, neck, head, face, faceMat, armL, armR, legL, legR, tail, acc, monkey: true,
    setFace(kind) { if (faceMat.map !== faceTex(kind)) faceMat.map = faceTex(kind); } };
}
export function monkeyPose(m, mode, ph = 0) {
  m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0);
  for (const p of [m.armL, m.armR, m.legL, m.legR, m.neck]) p.rotation.set(0, 0, 0);
  const s = Math.sin(ph);
  if (mode === 'sit') {
    m.legL.rotation.x = -1.3; m.legR.rotation.x = -1.3; m.body.position.y = -0.85;
    m.armL.rotation.x = -0.5; m.armR.rotation.x = -0.5;
  } else if (mode === 'run') { // knuckle-run on all fours
    m.body.rotation.x = 0.95; m.body.position.y = -0.55 + 0.18 * Math.abs(s); m.body.position.z = 0.2;
    m.neck.rotation.x = -0.85;
    m.armL.rotation.x = -0.75 + 0.6 * s; m.armR.rotation.x = -0.75 - 0.6 * s;
    m.legL.rotation.x = -0.6 - 0.5 * s; m.legR.rotation.x = -0.6 + 0.5 * s;
  } else if (mode === 'hop') {
    const k = Math.abs(Math.sin(ph));
    m.body.position.y = 1.1 * k; m.armL.rotation.x = -2.6 * k; m.armR.rotation.x = -2.6 * k;
    m.armL.rotation.z = 0.5; m.armR.rotation.z = -0.5; m.legL.rotation.x = -0.5 * k; m.legR.rotation.x = -0.5 * k;
  } else if (mode === 'carry') { // upright, both arms up holding something overhead
    m.armL.rotation.x = -2.85; m.armR.rotation.x = -2.85; m.armL.rotation.z = -0.2; m.armR.rotation.z = 0.2;
    m.legL.rotation.x = 0.45 * s; m.legR.rotation.x = -0.45 * s; m.body.position.y = 0.12 * Math.abs(s);
  } else if (mode === 'dj') {
    m.armR.rotation.x = -2.7 + 0.35 * Math.cos(ph); m.armL.rotation.x = -1.2; m.armL.rotation.z = -0.3 + 0.1 * Math.sin(ph * 2);
    m.neck.rotation.x = -0.2 * Math.cos(ph); m.body.position.y = 0.16 * Math.abs(Math.sin(ph / 2));
  } else if (mode === 'eat') {
    m.legL.rotation.x = -1.3; m.legR.rotation.x = -1.3; m.body.position.y = -0.85;
    m.armR.rotation.x = -2.0 + 0.25 * Math.max(0, Math.sin(ph * 3)); m.armL.rotation.x = -1.4;
  }
}

export function headphones() {
  const g = new THREE.Group();
  const m = plastic('#16161a', { rough: 0.35 });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.07, 8, 24, Math.PI), m);
  arc.position.y = 0.66;
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 18), m);
    cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.72, 0.62, 0);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 18), plastic('#ff2d6f', { emissive: '#ff2d6f', ei: 1.6 }));
    pad.rotation.z = Math.PI / 2; pad.position.set(s * 0.84, 0.62, 0);
    g.add(cup, pad);
  }
  g.add(arc);
  return g;
}

// ---------- the character ----------
export function makeCharacter(o = {}) {
  const opt = Object.assign({
    skin: '#e0ac7e', shirt: '#2c3e70', pants: '#22222a', shoes: '#f2f2f2', sleeves: 'shirt',
    torso: 'plain', accent: '#ffffff', extra: '', hat: null, face: 'smile', scale: 1,
    shorts: false, beard: false, torsoW: 2, shades: false, headband: false, headphones: false,
    hair: null, coat: null, moustache: null,
  }, o);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const skinM = plastic(opt.skin, { rough: 0.5 });
  const shirtM = plastic(opt.shirt, { rough: 0.6 });
  const pantsM = plastic(opt.pants, { rough: 0.65 });
  const shoeM = plastic(opt.shoes, { rough: 0.4 });
  const tw = opt.torsoW;

  const torso = new THREE.Mesh(rbox(tw, 2, 1, 0.08), shirtM);
  torso.position.y = 3;
  const deco = new THREE.Mesh(new THREE.PlaneGeometry(tw - 0.12, 1.88),
    new THREE.MeshStandardMaterial({ map: torsoTex(opt.torso, opt.shirt, opt.accent, opt.extra), roughness: 0.6 }));
  deco.position.set(0, 3, 0.503);
  body.add(torso, deco);

  const mkLeg = (x) => {
    const piv = new THREE.Group(); piv.position.set(x, 2, 0);
    if (opt.shorts) {
      const up = new THREE.Mesh(rbox(1.0, 0.95, 1.0, 0.06), pantsM); up.position.y = -0.47;
      const lo = new THREE.Mesh(rbox(0.9, 1.1, 0.9, 0.06), skinM); lo.position.y = -1.4;
      piv.add(up, lo);
    } else {
      const leg = new THREE.Mesh(rbox(0.98, 2.0, 0.98, 0.07), pantsM); leg.position.y = -1.0;
      piv.add(leg);
    }
    const shoe = new THREE.Mesh(rbox(1.04, 0.36, 1.16, 0.08), shoeM); shoe.position.set(0, -1.82, 0.07);
    piv.add(shoe);
    if (opt.coat) { // coat tails ride on the legs so they never clip
      const tail = new THREE.Mesh(rbox(1.06, 1.05, 1.06, 0.06), plastic(opt.coat, { rough: 0.6 })); tail.position.y = -0.5;
      piv.add(tail);
    }
    body.add(piv);
    return piv;
  };
  const legL = mkLeg(0.5), legR = mkLeg(-0.5);

  const mkArm = (x) => {
    const piv = new THREE.Group(); piv.position.set(x, 3.85, 0);
    if (opt.sleeves === 'short') {
      const sl = new THREE.Mesh(rbox(1.02, 0.8, 1.02, 0.07), shirtM); sl.position.y = -0.25;
      const ar = new THREE.Mesh(rbox(0.94, 1.3, 0.94, 0.07), skinM); ar.position.y = -1.18;
      piv.add(sl, ar);
    } else {
      const arm = new THREE.Mesh(rbox(0.98, 2.0, 0.98, 0.07), opt.sleeves === 'skin' ? skinM : shirtM);
      arm.position.y = -0.85;
      piv.add(arm);
      if (opt.sleeves !== 'skin') {
        const hand = new THREE.Mesh(rbox(0.9, 0.32, 0.9, 0.06), skinM); hand.position.y = -1.72;
        piv.add(hand);
      }
    }
    body.add(piv);
    return piv;
  };
  const armL = mkArm(tw / 2 + 0.5), armR = mkArm(-(tw / 2 + 0.5));

  const neck = new THREE.Group(); neck.position.y = 4.0; body.add(neck);
  const head = new THREE.Mesh(rbox(1.25, 1.25, 1.25, 0.32, 4), skinM); head.position.y = 0.66;
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(opt.face), transparent: true, alphaTest: 0.04, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), faceMat);
  face.position.set(0, 0.6, 0.629);
  neck.add(head, face);

  const acc = {};
  if (opt.hair) {
    const hm = plastic(opt.hair, { rough: 0.8 });
    const top = new THREE.Mesh(rbox(1.33, 0.34, 1.33, 0.16), hm); top.position.y = 1.2;
    const fr = new THREE.Mesh(rbox(1.33, 0.26, 0.24, 0.08), hm); fr.position.set(0, 1.06, 0.57); fr.rotation.z = 0.06;
    const bk = new THREE.Mesh(rbox(1.33, 0.75, 0.26, 0.1), hm); bk.position.set(0, 0.86, -0.56);
    const sdL = new THREE.Mesh(rbox(0.22, 0.5, 1.0, 0.06), hm); sdL.position.set(0.58, 0.98, -0.08);
    const sdR = sdL.clone(); sdR.position.x = -0.58;
    acc.hair = new THREE.Group(); acc.hair.add(top, fr, bk, sdL, sdR); neck.add(acc.hair);
  }
  if (opt.moustache) {
    const mm = plastic(opt.moustache, { rough: 0.85 });
    const mus = new THREE.Mesh(rbox(0.74, 0.2, 0.16, 0.07), mm); mus.position.set(0, 0.38, 0.66);
    const tipL = new THREE.Mesh(rbox(0.2, 0.14, 0.14, 0.05), mm); tipL.position.set(0.41, 0.33, 0.64); tipL.rotation.z = -0.5;
    const tipR = tipL.clone(); tipR.position.x = -0.41; tipR.rotation.z = 0.5;
    neck.add(mus, tipL, tipR);
  }
  if (opt.beard) {
    const fur = plastic('#f4f4f4', { rough: 0.95 });
    const beard = new THREE.Mesh(rbox(1.2, 0.95, 0.42, 0.18), fur); beard.position.set(0, 0.25, 0.52);
    const mus = new THREE.Mesh(rbox(0.78, 0.2, 0.22, 0.08), fur); mus.position.set(0, 0.5, 0.74);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), plastic('#e79a8f')); nose.position.set(0, 0.62, 0.7);
    neck.add(beard, mus, nose);
  }
  const addHat = (kind) => {
    let h = null;
    if (kind === 'santa') h = santaHat();
    else if (kind === 'party') h = partyHat(opt.hat2 || '#ff3d8b', opt.hat3 || '#ffd23f');
    else if (kind === 'elf') h = elfHat();
    else if (kind === 'antlers') h = antlers();
    else if (kind === 'cap') h = wardenCap();
    if (h) {
      h.traverse((m) => { if (m.userData && m.userData.skinEar) m.material = skinM; });
      neck.add(h);
    }
    return h;
  };
  if (opt.hat) acc.hat = addHat(opt.hat);
  if (opt.headband) { acc.headband = headband(); neck.add(acc.headband); }
  if (opt.headphones) { acc.headphones = headphones(); neck.add(acc.headphones); }
  acc.shades = shades(); neck.add(acc.shades); acc.shades.visible = !!opt.shades;

  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  face.castShadow = false; deco.castShadow = false;
  root.scale.setScalar(opt.scale);

  const ch = {
    opt, root, body, torso, neck, head, face, faceMat, armL, armR, legL, legR, acc, addHat,
    setFace(kind) { if (faceMat.map !== faceTex(kind)) faceMat.map = faceTex(kind); },
  };
  return ch;
}

// ---------- poses ----------
export function resetPose(c) {
  c.body.position.set(0, 0, 0); c.body.rotation.set(0, 0, 0);
  for (const p of [c.armL, c.armR, c.legL, c.legR, c.neck]) p.rotation.set(0, 0, 0);
}
export function idle(c, t, amt = 1) {
  const s = Math.sin(t * 1.7);
  c.body.position.y = 0.03 * s * amt;
  c.armL.rotation.z = 0.05 + 0.02 * s; c.armR.rotation.z = -0.05 - 0.02 * s;
}
export function walk(c, phase, amt = 1, swing = 0.62) {
  const s = Math.sin(phase);
  c.legL.rotation.x = s * swing * amt; c.legR.rotation.x = -s * swing * amt;
  c.armL.rotation.x = -s * swing * 0.85 * amt; c.armR.rotation.x = s * swing * 0.85 * amt;
  c.body.position.y = (1 - Math.abs(s)) * 0.13 * amt;
}
export function strut(c, phase) { // Santa's walk with a shoulder shimmy
  walk(c, phase, 1, 0.5);
  c.body.rotation.y = 0.14 * Math.sin(phase * 2);
  c.body.rotation.z = 0.05 * Math.sin(phase);
  c.armL.rotation.z = 0.25 + 0.1 * Math.sin(phase * 2); c.armR.rotation.z = -0.25 - 0.1 * Math.sin(phase * 2);
}
export function wave(c, t, arm = 'L') {
  const a = arm === 'L' ? c.armL : c.armR, s = arm === 'L' ? 1 : -1;
  a.rotation.x = -2.6; a.rotation.z = s * (0.35 + 0.35 * Math.sin(t * 14));
}
// beat: musical beats (float). Body dips on each beat.
export function dance(c, beat, style = 'pump', energy = 1) {
  const ph = beat * Math.PI * 2;
  const bounce = Math.abs(Math.sin(beat * Math.PI));
  const e = energy;
  c.body.position.y = 0.24 * bounce * e;
  c.neck.rotation.x = -0.12 * Math.cos(ph) * e;
  switch (style) {
    case 'pump':
      c.armR.rotation.x = -2.75 + 0.35 * Math.cos(ph);
      c.armL.rotation.x = -0.5 + 0.25 * Math.cos(ph); c.armL.rotation.z = 0.2;
      c.legL.rotation.x = 0.12 * Math.sin(ph / 2); c.legR.rotation.x = -0.12 * Math.sin(ph / 2);
      break;
    case 'hands':
      c.armL.rotation.x = -2.85; c.armR.rotation.x = -2.85;
      c.armL.rotation.z = 0.3 + 0.3 * Math.sin(ph / 2); c.armR.rotation.z = -0.3 + 0.3 * Math.sin(ph / 2);
      c.body.position.x = 0.18 * Math.sin(ph / 2);
      c.body.rotation.z = -0.06 * Math.sin(ph / 2);
      break;
    case 'twist':
      c.body.rotation.y = 0.5 * Math.sin(ph / 2) * e;
      c.armL.rotation.x = -1.35; c.armR.rotation.x = -1.35;
      c.armL.rotation.z = 0.35 * Math.sin(ph / 2); c.armR.rotation.z = 0.35 * Math.sin(ph / 2);
      c.legL.rotation.z = 0.1 * Math.sin(ph / 2); c.legR.rotation.z = 0.1 * Math.sin(ph / 2);
      break;
    case 'jump': {
      const j = Math.max(0, Math.sin((beat % 2) * Math.PI / 2 * 2));
      c.body.position.y = 0.85 * Math.pow(Math.abs(Math.sin(beat * Math.PI / 2)), 1.4) * e;
      c.armL.rotation.x = -2.9; c.armR.rotation.x = -2.9;
      c.armL.rotation.z = 0.5; c.armR.rotation.z = -0.5;
      c.legL.rotation.x = -0.25 * j; c.legR.rotation.x = -0.25 * j;
      break;
    }
    case 'side':
      c.body.position.x = 0.38 * Math.sin(ph / 2);
      c.body.rotation.z = 0.08 * Math.sin(ph / 2);
      c.armL.rotation.x = -0.9 + 0.6 * Math.sin(ph); c.armR.rotation.x = -0.9 - 0.6 * Math.sin(ph);
      c.legL.rotation.z = 0.18 * Math.max(0, Math.sin(ph / 2)); c.legR.rotation.z = 0.18 * Math.min(0, Math.sin(ph / 2));
      break;
    case 'robot': {
      const q = Math.floor(beat) % 4;
      const ups = [[-1.57, 0], [0, -1.57], [-1.57, -1.57], [-0.6, -0.6]][q];
      c.armL.rotation.x = ups[0]; c.armR.rotation.x = ups[1];
      c.neck.rotation.y = [0.4, -0.4, 0, 0][q];
      break;
    }
    case 'dj':
      c.armR.rotation.x = -2.8 + 0.3 * Math.cos(ph);
      c.armL.rotation.x = -1.1; c.armL.rotation.z = -0.25 + 0.08 * Math.sin(ph * 2);
      c.neck.rotation.x = -0.18 * Math.cos(ph);
      break;
  }
}
export function conga(c, beat) {
  c.armL.rotation.x = -1.42; c.armR.rotation.x = -1.42;
  c.armL.rotation.z = -0.08; c.armR.rotation.z = 0.08;
  c.body.rotation.z = 0.13 * Math.sin(beat * Math.PI);
  c.body.position.y = 0.12 * Math.abs(Math.sin(beat * Math.PI));
  const b = ((beat % 4) + 4) % 4;
  const kick = b >= 3 ? Math.sin((b - 3) * Math.PI) : 0;
  const side = Math.floor(beat / 4) % 2 ? 1 : -1;
  c.legL.rotation.z = side > 0 ? 0.75 * kick : 0;
  c.legR.rotation.z = side < 0 ? -0.75 * kick : 0;
  const step = b < 3 ? Math.sin(b * Math.PI) : 0;
  c.legL.rotation.x = 0.35 * step * (side > 0 ? 1 : -1);
  c.legR.rotation.x = -0.35 * step * (side > 0 ? 1 : -1);
}

// ---------- dribbling (right hand, at local -x) ----------
// p: dribble phase in cycles; ground contact at p = n + 0.5.
const _v = new THREE.Vector3();
export function dribble(c, p, { crouch = 0.18, lean = 0.12 } = {}) {
  const f = ((p % 1) + 1) % 1;
  const d = Math.abs(2 * f - 1);              // 1 = in hand, 0 = on the ground
  const h = 1 - Math.pow(1 - d, 2);
  const a = 0.45 + 0.3 * h;                   // arm forward angle
  c.armR.rotation.x = -a; c.armR.rotation.z = 0.0;
  c.armL.rotation.x = -0.35; c.armL.rotation.z = 0.18;
  c.body.position.y = -crouch + 0.04 * h;
  c.body.rotation.x = lean;
  c.legL.rotation.x = -0.22; c.legR.rotation.x = 0.12;
  // ball position in root space
  const sx = c.armR.position.x;
  const handY = c.armR.position.y - 1.9 * Math.cos(a);
  const handZ = 1.9 * Math.sin(a);
  // account for body lean (rotation about x at body origin)
  const hy = handY * Math.cos(lean) - handZ * Math.sin(lean) + c.body.position.y;
  const hz = handY * Math.sin(lean) + handZ * Math.cos(lean);
  const ballY = 0.47 + (hy - 0.47 - 0.47) * h;
  return { local: _v.set(sx, ballY, hz + 0.1 * (1 - h)), h, contact: d < 0.04 };
}

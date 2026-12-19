// "Loop 49: next time" staging, built fresh for the new script.
// Three sets: a sunny town with a crowd, the hostel room (door, corridor, window,
// clock, calendar, both beds) and the elf party hall. Each set poses its cast as a
// pure function of time and the shot's mode.
import * as THREE from 'three';
import * as U from './lib.js';
import { rbox, makeCharacter, resetPose, idle, walk, dance, elfHat, wave } from './characters.js';
import { makeWarden, makePoster } from './sets.js';
import { pine } from './env.js';

const { clamp, lerp, seg, easeInOut, easeOut, easeOutBack, mulberry32 } = U;
const pl = (c, o) => U.plastic(c, o);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));

function label(lines, { w = 512, h = 512, bg = '#ffffff', fg = '#1b1b1b', size = 90, border = null } = {}) {
  return U.canvasTexture(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.lineWidth = 14; g.strokeStyle = border; g.strokeRect(12, 12, w - 24, h - 24); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l) => {
      if (l.bar) { g.fillStyle = l.bar; g.fillRect(0, l.y - l.bh / 2, w, l.bh); }
      g.font = `${l.size || size}px "${l.font || 'Lilita One'}"`; g.fillStyle = l.color || fg; g.fillText(l.text, w / 2, l.y);
    });
  });
}
const plane = (w, h, map, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial(Object.assign({ map, roughness: 0.8 }, o)));

// ---------- cast ----------
export function makeHero() {
  return makeCharacter({ skin: '#c48a5c', shirt: '#2f6fd6', torso: 'hoodie', accent: '#ffd23f', pants: '#2b3550', shoes: '#f2f2f2', face: 'deadpan', hair: '#16110d' });
}
export function makeJake(elf = false) {
  const c = makeCharacter({ skin: '#e8b98f', shirt: elf ? '#1f8a3b' : '#e67e22', torso: elf ? 'elf' : 'jersey', accent: '#ffffff', extra: '7', pants: '#3b5b8c', shoes: '#111111', face: 'smile', hair: '#7a4a22', hat: elf ? 'elf' : null });
  return c;
}
export function makeDog() {
  const g = new THREE.Group(), m = pl('#b07a3f', { rough: 0.8 }), d = pl('#5a3a1c', { rough: 0.8 });
  const body = new THREE.Mesh(rbox(1.2, 1.1, 2.4, 0.2), m); body.position.y = 1.5;
  const head = new THREE.Mesh(rbox(1.1, 1.0, 1.0, 0.2), m); head.position.set(0, 2.3, 1.4);
  const snout = new THREE.Mesh(rbox(0.6, 0.45, 0.5, 0.12), pl('#e0c49a')); snout.position.set(0, 2.1, 2.0);
  const nose = new THREE.Mesh(rbox(0.22, 0.16, 0.12, 0.05), basic('#111')); nose.position.set(0, 2.25, 2.26);
  const eyes = [-0.25, 0.25].map((x) => { const e = new THREE.Mesh(rbox(0.12, 0.16, 0.05, 0.03), basic('#111')); e.position.set(x, 2.5, 1.91); return e; });
  const ears = [-1, 1].map((s) => { const e = new THREE.Mesh(rbox(0.3, 0.6, 0.15, 0.06), d); e.position.set(0.55 * s, 2.55, 1.3); e.rotation.z = 0.4 * s; return e; });
  const legs = [[-0.4, 0.8], [0.4, 0.8], [-0.4, -0.8], [0.4, -0.8]].map(([x, z]) => { const l = new THREE.Mesh(rbox(0.32, 1.0, 0.32, 0.08), m); l.position.set(x, 0.5, z); return l; });
  const tail = new THREE.Mesh(rbox(0.18, 0.18, 0.8, 0.06), m); tail.position.set(0, 2.0, -1.4); tail.rotation.x = 0.7;
  g.add(body, head, snout, nose, ...eyes, ...ears, ...legs, tail);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { root: g, tail, head };
}
export function makeCat() {
  const g = new THREE.Group(), m = pl('#8c8f96', { rough: 0.85 });
  const body = new THREE.Mesh(rbox(0.9, 0.7, 1.3, 0.2), m);
  const head = new THREE.Mesh(rbox(0.8, 0.7, 0.7, 0.18), m); head.position.set(0, 0.45, 0.65);
  const ears = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 4), m); e.position.set(0.24 * s, 0.9, 0.65); return e; });
  const eyes = [-0.17, 0.17].map((x) => { const e = new THREE.Mesh(rbox(0.12, 0.14, 0.04, 0.03), basic('#d6f25a')); e.position.set(x, 0.52, 1.01); return e; });
  const tail = new THREE.Mesh(rbox(0.14, 0.14, 0.9, 0.05), m); tail.position.set(0.2, 0.1, -0.8); tail.rotation.y = 0.5;
  g.add(body, head, ...ears, ...eyes, tail);
  return g;
}
const OUTFITS = [
  ['#e74c3c', 'puffer'], ['#27ae60', 'hoodie'], ['#8e44ad', 'jacket'], ['#f1c40f', 'plain'], ['#16a085', 'jersey'],
  ['#d35400', 'hoodie'], ['#2c3e50', 'jacket'], ['#e84393', 'plain'], ['#0984e3', 'puffer'], ['#6c5ce7', 'jersey'],
];
const SKINS = ['#f1c9a5', '#e0ac7e', '#c48a5c', '#8d5a3b', '#f5d6b8', '#a8754f'];
const HAIRS = ['#16110d', '#3b2a1a', '#7a4a22', '#0d0b0a', '#c9a15a'];
function townsfolk(r, elf = false) {
  const [shirt, torso] = OUTFITS[Math.floor(r() * OUTFITS.length)];
  return makeCharacter({
    skin: SKINS[Math.floor(r() * SKINS.length)], shirt: elf ? (r() < 0.5 ? '#1f8a3b' : '#c8102e') : shirt, torso: elf ? 'elf' : torso,
    accent: '#ffffff', pants: ['#22222a', '#3b5b8c', '#5a4632'][Math.floor(r() * 3)], shoes: '#f2f2f2',
    face: ['smile', 'grin', 'happy'][Math.floor(r() * 3)], hair: elf ? null : HAIRS[Math.floor(r() * HAIRS.length)], hat: elf ? 'elf' : null,
  });
}
function shadowed(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

// =====================================================================
// THE TOWN, by day: everyone out, one guy standing still
// =====================================================================
export function buildTownDay() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8ccbff');
  scene.fog = new THREE.Fog('#bfe1ff', 70, 230);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#6f8f5a', 1.25));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.4); sun.position.set(-30, 60, 40); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.far = 200; sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), pl('#7fb35a', { rough: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 400), pl('#4a4d55', { rough: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; scene.add(road);
  for (let z = -190; z < 200; z += 8) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 3.5), basic('#f2f2f2')); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.04, z); scene.add(d); }
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 400), pl('#c9c3b5')); w.position.set(s * 8.5, 0.15, 0); w.receiveShadow = true; scene.add(w); }
  const r = mulberry32(11);
  const COLS = ['#f6d6a8', '#f4b6a5', '#bfe0d0', '#f8e7a1', '#cdd7f7', '#f2c6de', '#e8d2b8'];
  const winTex = U.canvasTexture(256, 256, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 256); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = '#5c7fa8'; g.fillRect(30 + x * 120, 40 + y * 110, 76, 70); g.fillStyle = '#ffffff'; g.fillRect(30 + x * 120, 40 + y * 110, 76, 8); } });
  for (const s of [-1, 1]) for (let z = -160; z < 40; z += 13) {
    const h = 7 + r() * 6, w = 9 + r() * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 10), pl(COLS[Math.floor(r() * COLS.length)], { rough: 0.8 })); b.position.set(s * (17 + r() * 2), h / 2, z); shadowed(b); scene.add(b);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 4, 4), pl(['#c0392b', '#8e5a3a', '#34495e'][Math.floor(r() * 3)])); roof.rotation.y = Math.PI / 4; roof.position.set(b.position.x, h + 2, z); shadowed(roof); scene.add(roof);
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.7), new THREE.MeshBasicMaterial({ map: winTex, transparent: true })); wf.position.set(b.position.x - s * 5.02, h * 0.5, z); wf.rotation.y = -s * Math.PI / 2; scene.add(wf);
    if (r() < 0.6) { const t = pine(6 + r() * 3, '#2e7d32'); t.position.set(s * 11.5, 0, z + 6); shadowed(t); scene.add(t); }
  }
  for (let i = 0; i < 9; i++) { const hl = new THREE.Mesh(new THREE.SphereGeometry(40 + r() * 30, 16, 10), pl(['#6aa84f', '#7fb36a', '#5b9446'][i % 3])); hl.scale.y = 0.45; hl.position.set(-200 + i * 50, -5, -230 - r() * 40); scene.add(hl); }
  const poster = makePoster(1.6); poster.position.set(-12.4, 4.2, 4); poster.rotation.y = Math.PI / 2; scene.add(poster);   // hidden EARLY BIRD, for rewatchers

  // signs on posts, facing the road
  const sign = (text, x, z, bg = '#1f3b70', fg = '#ffffff', w = 7) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    for (const dz of [-w / 2 + 0.4, w / 2 - 0.4]) { const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8, 0.3), pl('#3a3a3a')); p2.position.set(0, 4, dz); g.add(p2); }
    const b = plane(w, 1.8, label([{ text, y: 128, size: 120, color: fg }], { w: 1024, h: 256, bg, border: fg }), { emissive: '#ffffff', emissiveIntensity: 0.12 });
    b.position.set(0.2, 7.4, 0); b.rotation.y = Math.PI / 2; g.add(b); shadowed(g); scene.add(g); return g;
  };
  sign('HOSTEL', -10.6, 0, '#7a1f17'); sign('BAKERY', -10.6, -14, '#b5651d'); sign("WARDEN'S OFFICE", -10.6, -28, '#2c3e50', '#ffd23f', 9);
  sign('BUS STOP', -10.6, -42, '#1f8a3b');
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 5), pl('#8a5a3a')); bench.position.set(-8.6, 0.6, -42); shadowed(bench); scene.add(bench);
  // chalk outline in the road (loop 40)
  const chalk = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ transparent: true, map: U.canvasTexture(512, 600, (g) => {
    g.clearRect(0, 0, 512, 600); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(206, 40); g.lineTo(306, 40); g.lineTo(306, 130); g.lineTo(400, 120); g.lineTo(470, 200); g.lineTo(440, 230); g.lineTo(370, 175); g.lineTo(340, 330);
    g.lineTo(340, 560); g.lineTo(270, 560); g.lineTo(256, 360); g.lineTo(242, 560); g.lineTo(172, 560); g.lineTo(172, 330); g.lineTo(142, 175); g.lineTo(72, 230); g.lineTo(42, 200); g.lineTo(112, 120); g.lineTo(206, 130); g.closePath(); g.stroke();
  }) }));
  chalk.rotation.x = -Math.PI / 2; chalk.position.set(0, 0.06, -61.3); scene.add(chalk);
  // dusk: lamps, glowing windows, the beam and the rooftop figure
  const lamps = [];
  for (const s2 of [-1, 1]) for (let z = -70; z < 30; z += 18) {
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 9, 8), pl('#2d2d33')); p2.position.set(s2 * 6.6, 4.5, z); scene.add(p2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), basic('#ffd88a')); bulb.position.set(s2 * 6.6, 9.1, z); scene.add(bulb); lamps.push(bulb);
  }
  const lampL = [-1, 1].flatMap((s2) => [-56, -28, 0].map((z) => { const L = new THREE.PointLight('#ffcf7a', 0, 26, 1.4); L.position.set(s2 * 6, 8.5, z); scene.add(L); return L; }));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2, 9, 70, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#5dff9a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(-24, 35, -90); scene.add(beam);
  const ufo = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 12), basic('#c8ffe0')); ufo.scale.y = 0.28; ufo.position.set(-24, 70, -90); ufo.visible = false; scene.add(ufo);
  const roofFig = makeCharacter({ face: 'deadpan' }); roofFig.root.traverse((m) => { if (m.isMesh) m.material = basic('#05070c'); });
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 8), basic('#05070c')); e.position.set(0.78 * sx, 0.75, 0); e.rotation.z = -1.0 * sx; roofFig.neck.add(e); }
  roofFig.root.position.set(-10.6, 8.35, -14); roofFig.root.rotation.y = Math.PI / 2; roofFig.root.visible = false; scene.add(roofFig.root);
  const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.6, 1.1), transparent: true });
  const fsh = new THREE.Shape(); fsh.moveTo(0, 0.5); fsh.quadraticCurveTo(0.26, 0.1, 0.18, -0.35); fsh.lineTo(-0.18, -0.35); fsh.quadraticCurveTo(-0.26, 0.1, 0, 0.5);
  const tracks = [];
  for (let i = 0; i < 22; i++) { const f = new THREE.Mesh(new THREE.ShapeGeometry(fsh), fm); f.rotation.x = -Math.PI / 2; f.rotation.z = Math.PI; f.scale.setScalar(1.3); f.position.set((i % 2 ? 0.45 : -0.45) + 0.6 * Math.sin(i * 0.4), 0.05, 4 - i * 2.2); f.visible = false; scene.add(f); tracks.push(f); }
  const pop = new THREE.Sprite(new THREE.SpriteMaterial({ map: U.softDotTexture('rgba(200,255,220,1)', 'rgba(120,255,170,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pop.visible = false; scene.add(pop);
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.12, -12); scene.add(ring);

  // cast
  const hero = makeHero(); shadowed(hero.root); scene.add(hero.root);
  const jake = makeJake(); shadowed(jake.root); scene.add(jake.root);
  const warden = makeWarden(); shadowed(warden.root); scene.add(warden.root);
  const cat = makeCat(); cat.position.set(0, 3.3, 1.25); warden.root.add(cat);
  const dog = makeDog(); dog.root.scale.setScalar(0.9); scene.add(dog.root);
  const board = plane(3.6, 2.0, label([{ text: 'LOOP 30', y: 128, size: 150, color: '#c8102e' }], { w: 1024, h: 512, bg: '#ffffff', border: '#1b1b1b' })); board.position.set(0, 7.0, 1.1); board.visible = false; warden.root.add(board);
  const gran = makeCharacter({ skin: '#e0ac7e', shirt: '#8e44ad', torso: 'puffer', accent: '#ffffff', pants: '#5a4632', shoes: '#f2f2f2', face: 'grin', hair: '#dcdcdc', scale: 0.92 }); shadowed(gran.root); scene.add(gran.root);
  const crowd = [];
  for (let i = 0; i < 40; i++) {
    const c = townsfolk(r); shadowed(c.root); scene.add(c.root);
    crowd.push({ c, x: 1.8 + r() * 7.5, z0: -150 + r() * 170, dir: r() < 0.5 ? 1 : -1, sp: 2.2 + r() * 1.6, ph: r() * 10 });
  }
  // watchers: a ring around grandma, then the town stepping over him
  const watch = [];
  for (let i = 0; i < 9; i++) { const c = townsfolk(r); shadowed(c.root); scene.add(c.root); watch.push(c); }
  const DAYL = { bg: '#8ccbff', fog: '#bfe1ff', hemi: 1.25, hc: '#fff6e6', sun: 2.4, lamp: 0 };
  const DUSK = { bg: '#22305e', fog: '#2a3a6e', hemi: 0.75, hc: '#8fa4ff', sun: 0.25, lamp: 9 };
  const P = (o, x, z, ry) => { o.root.position.set(x, 0, z); o.root.rotation.y = ry; };
  function blink(o, t0, t, pos) {
    const k = seg(t, t0, t0 + 0.25);
    if (t >= t0) { o.visible = k < 1; o.scale.set(1 - k * 0.9, 1 + k * 0.8, 1 - k * 0.9); }
    if (t >= t0 && t < t0 + 0.4) { pop.visible = true; pop.position.copy(pos); const s2 = 3 * Math.sin(Math.PI * seg(t, t0, t0 + 0.4)); pop.scale.set(s2, s2, 1); }
  }
  function update(t, shot = { mode: 'town', opt: {} }) {
    const m = shot.mode, o = shot.opt || {}, u = shot.u || 0, t0 = shot.t0 || 0, t1 = shot.t1 || 1;
    const A = o.atmos === 'dusk' ? DUSK : DAYL;
    scene.background.set(A.bg); scene.fog.color.set(A.fog); hemi.intensity = A.hemi; hemi.color.set(A.hc); sun.intensity = A.sun;
    lampL.forEach((L) => { L.intensity = A.lamp; }); lamps.forEach((b) => b.material.color.set(A.lamp ? '#ffe2a0' : '#bbbbbb'));
    beam.material.opacity = m === 'beam' ? 0.7 * seg(t, t0, t0 + 0.3) * (0.85 + 0.15 * Math.sin(t * 13)) : 0; ufo.visible = m === 'beam';
    roofFig.root.visible = m === 'roof'; if (m === 'roof') { resetPose(roofFig); roofFig.neck.rotation.y = 0.3 * Math.sin(t * 1.2); }
    tracks.forEach((f, i) => { f.visible = m === 'tracks' && u * 1.25 > i / tracks.length; });
    chalk.visible = m === 'chalk';
    pop.visible = false;
    for (const c of [hero, jake, warden, gran]) { resetPose(c); c.root.visible = true; c.root.scale.setScalar(c === gran ? 0.92 : 1); c.root.position.set(0, -60, 0); }
    dog.root.visible = false; cat.visible = false; board.visible = false; if (hero.acc.hair) hero.acc.hair.position.set(0, 0, 0);
    watch.forEach((c) => { resetPose(c); c.root.position.set(0, -60, 0); c.root.visible = true; });
    hero.setFace('deadpan'); jake.setFace('smile'); warden.setFace('stern');
    if (m === 'town') { P(hero, 0, 0, 0); idle(hero, t, 0.6); }
    if (m === 'hair') {        // "I'm washing my hair." I don't have hair.
      P(hero, -4, 0, Math.PI / 2 - 0.5); P(jake, -0.6, 1.2, -Math.PI / 2 + 0.3); jake.armR.rotation.x = -1.2; jake.setFace(u > 0.55 ? 'wow' : 'grin');
      const k = easeOutBack(seg(u, 0.5, 0.68));
      hero.armR.rotation.x = -2.9 * Math.min(1, seg(u, 0.42, 0.55) * 1.2); if (hero.acc.hair) hero.acc.hair.position.y = 1.4 * k;
    }
    if (m === 'gran') {        // grandma's "sick": push-ups by the bakery
      P(hero, -5.8, -11.2, Math.PI / 2 + 0.5); hero.setFace('deadpan');
      const bob = 0.5 + 0.5 * Math.sin(t * 9);
      gran.root.position.set(-0.4, 0.3 + 0.5 * bob, -15.6); gran.root.rotation.set(Math.PI / 2 - 0.25 - 0.18 * bob, -Math.PI / 2, 0, 'YXZ'); gran.neck.rotation.x = -0.9;
      gran.armL.rotation.x = gran.armR.rotation.x = -Math.PI / 2 - 0.2 + 0.25 * bob; gran.setFace('grin');
      watch.forEach((c, i) => { const a = Math.PI + 0.35 + i * 0.3; const wx = -2.8 + Math.cos(a) * 6.4, wz = -15.6 + Math.sin(a) * 5.2; P(c, wx, wz, Math.atan2(-2.8 - wx, -15.6 - wz)); c.setFace(i % 2 ? 'wow' : 'happy'); if (i % 3 === 0) { c.armL.rotation.x = c.armR.rotation.x = -2.8 + 0.3 * Math.sin(t * 10 + i); } });
    }
    if (m === 'gran') { gran.root.rotation.order = 'YXZ'; } else { gran.root.rotation.set(0, 0, 0); }
    if (m === 'catAsk' || m === 'cat') { // "my cat is sick." / the warden brought me one.
      P(hero, -5.8, -41, Math.PI / 2 - 0.3); hero.setFace('deadpan');
      if (m === 'cat') { const k = easeOut(seg(u, 0, 0.6)); P(warden, lerp(6, -2.6, k), lerp(-37, -40.6, k), -Math.PI / 2 + 0.2); walk(warden, t * 6, 1 - seg(u, 0.5, 0.6)); cat.visible = true; warden.armL.rotation.x = warden.armR.rotation.x = -1.25; warden.armL.rotation.z = -0.35; warden.armR.rotation.z = 0.35; }
    }
    if (m === 'sneak' || m === 'board') { // hid in the warden's office... he was holding a sign
      if (m === 'sneak') { const k = seg(u, 0, 0.9); P(hero, lerp(-1.5, -6.2, k), lerp(-24.5, -27.2, k), -Math.PI / 2 - 0.5); walk(hero, t * 5, 0.45); hero.body.position.y -= 0.35; hero.setFace('smirk'); }
      else { P(hero, -6.2, -27.2, -Math.PI / 2 - 0.5 + Math.PI * easeOutBack(seg(u, 0, 0.18))); hero.setFace('wow'); }
      P(warden, -8.6, -30.2, 0.6); warden.setFace('deadpan');
      board.visible = true; warden.armL.rotation.x = warden.armR.rotation.x = -2.5; warden.armL.rotation.z = -0.25; warden.armR.rotation.z = 0.25;
    }
    if (m === 'chalk') {       // faked my own death. Jake drew the outline... and went anyway.
      hero.root.position.set(0, 0.55, -58.6); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.armL.rotation.z = 0.7; hero.armR.rotation.z = -0.7; hero.setFace('deadpan');
      const k = seg(u, 0.45, 0.85);
      P(jake, lerp(-7, 7, k), -61.0, Math.PI / 2); if (k > 0 && k < 1) { walk(jake, t * 9, 1); jake.root.position.y = 1.3 * Math.max(0, Math.sin(Math.PI * seg(k, 0.4, 0.6))); }
      watch.forEach((c, i) => { const kk = seg(u, 0.6 + i * 0.045, 0.95 + i * 0.045); P(c, lerp(-7, 7, kk), -59.8 - (i % 3) * 1.3, Math.PI / 2); walk(c, t * 9 + i, 1); c.root.position.y = 1.3 * Math.max(0, Math.sin(Math.PI * seg(kk, 0.4, 0.6))); c.root.visible = kk > 0 && kk < 1; c.setFace('deadpan'); });
      hero.root.rotation.order = 'XYZ';
    } else hero.root.rotation.x = 0;
    if (m === 'rollJake' || m === 'rollWarden' || m === 'rollDog' || m === 'gone') {
      P(jake, -2.2, 2.0, 0.2); P(warden, 1.6, -0.5, -0.2); dog.root.visible = true; dog.root.position.set(4.4, 0, 1.4); dog.root.rotation.y = -0.5; dog.tail.rotation.y = 0.5 * Math.sin(t * 14);
      idle(jake, t); idle(warden, t, 0.5);
      if (m === 'gone') crowd.forEach((p2, i) => { p2.c.root.visible = t < t0 + 0.3 + i * 0.05; });
      if (m === 'rollJake') blink(jake.root, t0 + 0.55, t, new THREE.Vector3(-2.2, 3.5, 2.0));
      if (m === 'rollWarden') { jake.root.visible = false; blink(warden.root, t0 + 0.45, t, new THREE.Vector3(1.6, 3.8, -0.5)); }
      if (m === 'rollDog') { jake.root.visible = false; warden.root.visible = false; blink(dog.root, t0 + 0.6, t, new THREE.Vector3(4.4, 2, 1.4)); }
    } else { jake.root.scale.setScalar(1); warden.root.scale.setScalar(1); dog.root.scale.setScalar(0.9); }
    if (m === 'hum') { P(warden, -1.0, 0, 0.3); warden.setFace('deadpan'); warden.neck.rotation.z = 0.12 * Math.sin(t * 5); warden.body.rotation.y = 0.08 * Math.sin(t * 2.5); }
    // THE HOOK: the town snaps round, jumps as one (YES!), then freezes mid-air around him
    ring.material.opacity = 0;
    if (m === 'hook' || m === 'freeze') {
      const yes = o.yes, all = crowd.map((p2) => p2.c).concat(watch);
      P(hero, 0, 1.5, 0); hero.setFace('deadpan');
      if (m === 'freeze') { hero.neck.rotation.y = 0.45 * Math.sin(t * 9); hero.armL.rotation.z = 0.15; }
      all.forEach((c, i) => {
        resetPose(c); c.root.visible = true;
        const col = i % 8, row = Math.floor(i / 8), x = -8.4 + col * 2.4 + (row % 2) * 1.2, z = -3 - row * 3.4;
        const snap = seg(t, 0.35 + (i % 5) * 0.015, 0.55), wdir = i % 2 ? Math.PI : 0;
        const k = m === 'freeze' ? 0.5 : seg(t, yes - 0.12, yes + 0.6);
        const air = m === 'freeze' ? 3.2 + 0.25 * Math.sin(i * 1.7) : 3.4 * Math.sin(Math.PI * k);
        c.root.position.set(x, Math.max(0, air), z + (snap < 1 && m === 'hook' ? (1 - snap) * 2 * (i % 2 ? -1 : 1) : 0));
        c.root.rotation.y = lerp(wdir, 0, easeOut(snap));
        if (snap < 1 && m === 'hook') walk(c, t * 9 + i, 1 - snap);
        if (t > yes - 0.15 || m === 'freeze') { c.armR.rotation.x = -2.5; c.armL.rotation.x = -2.9; c.armL.rotation.z = 0.35; c.legL.rotation.x = -0.5; c.legR.rotation.x = 0.3; c.setFace(i % 3 ? 'happy' : 'grin'); }
        else c.setFace(snap > 0.5 ? 'smile' : 'smile');
      });
      if (m === 'hook') { const d = t - yes; if (d > 0 && d < 0.7) { const g = easeOut(d / 0.7); ring.scale.setScalar(1 + 30 * g); ring.material.opacity = 0.85 * (1 - g); } }
      return;
    }
    // the crowd: about town by day, gone at dusk
    const night = o.atmos === 'dusk';
    for (const p2 of crowd) {
      resetPose(p2.c);
      if (m !== 'gone') p2.c.root.visible = !night;
      let z = p2.z0 + p2.dir * p2.sp * t; z = ((z + 150) % 170 + 170) % 170 - 150;
      p2.c.root.position.set(p2.x, 0, z); p2.c.root.rotation.y = p2.dir > 0 ? 0 : Math.PI;
      walk(p2.c, (t * p2.sp * 1.6 + p2.ph), 1);
      if (shot.cam && p2.c.root.position.distanceTo(shot.cam) < 7) p2.c.root.visible = false;
      if (m === 'gran' || m === 'chalk') p2.c.root.visible = false;   // nobody walks into the lens
    }
  }
  return { scene, update, look: [1.0, 0.25, 0.4, 0.92], cast: { hero, jake, gran, warden, crowd, watch, dog } };
}

// =====================================================================
// THE HOSTEL ROOM: beds, desk, window, clock, calendar, door, corridor
// =====================================================================
export function buildRoom(TL) {
  const B = TL.beats;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#000000');
  const hemi = new THREE.HemisphereLight('#fff4e0', '#5a5246', 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe2b0', 2.0); sun.position.set(-2, 14, -22); sun.target.position.set(1, 0, 2); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.far = 60; sun.shadow.bias = -0.0008;
  scene.add(sun, sun.target);
  const lamp = new THREE.PointLight('#ffd9a0', 0, 30, 1.5); lamp.position.set(0, 9, 0); scene.add(lamp);
  const moon = new THREE.PointLight('#7f9cff', 0, 40, 1.1); moon.position.set(1, 7.5, -3.5); scene.add(moon);
  const red = new THREE.PointLight('#ff2030', 0, 40, 1.3); red.position.set(0, 8, 2); scene.add(red);
  const green = new THREE.PointLight('#3dff7a', 0, 30, 1.4); green.position.set(0, 6.5, -5); scene.add(green);
  const hall = new THREE.PointLight('#ffe7b8', 1.2, 22, 1.4); hall.position.set(-9.5, 8, 2.5); scene.add(hall);
  const under = new THREE.PointLight('#ffd890', 0, 9, 1.6); under.position.set(-5.4, 0.4, 2.5); scene.add(under);

  const wallM = pl('#e9dfc4', { rough: 0.9 }), trimM = pl('#4c7a66', { rough: 0.8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), pl('#9a8467', { rough: 0.85 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), pl('#f3efe4')); ceil.rotation.x = Math.PI / 2; ceil.position.y = 11; scene.add(ceil);
  const box = (w, h, d, x, y, z, m = wallM) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; b.castShadow = true; scene.add(b); return b; };
  // back wall with the window (x -2..2, y 4..8.5)
  box(4, 11, 0.4, -4, 5.5, -6); box(4, 11, 0.4, 4, 5.5, -6); box(4, 4, 0.4, 0, 2, -6); box(4, 2.5, 0.4, 0, 9.75, -6);
  box(4.3, 0.25, 0.8, 0, 3.95, -5.8, pl('#f3efe4'));
  for (const x of [-2, 0, 2]) box(0.16, 4.5, 0.2, x, 6.25, -6, pl('#f3efe4'));
  box(4, 0.16, 0.2, 0, 6.25, -6, pl('#f3efe4'));
  // right wall
  box(0.4, 11, 12, 6, 5.5, 0);
  // left wall with the door (z 1..4, height 7.5)
  box(0.4, 11, 7, -6, 5.5, -2.5); box(0.4, 11, 2, -6, 5.5, 5); box(0.4, 3.5, 3, -6, 9.25, 2.5);
  box(12, 0.5, 0.05, 0, 0.25, -5.78, trimM);
  // the door, hinged at z = 1
  const door = new THREE.Group(); door.position.set(-6, 0, 1); scene.add(door);
  const dm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7.5, 3), pl('#7a4b2a', { rough: 0.7 })); dm.position.set(0, 3.75, 1.5); dm.castShadow = true; door.add(dm);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), pl('#d4af37', { metal: 0.8, rough: 0.3 })); knob.position.set(0.22, 3.6, 2.6); door.add(knob);
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.12), basic('#ffe7b0')); gap.rotation.x = -Math.PI / 2; gap.position.set(-5.85, 0.03, 2.5); scene.add(gap);
  // corridor beyond the door
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(10, 14), pl('#8d8878')); cf.rotation.x = -Math.PI / 2; cf.position.set(-11, 0.01, 2.5); cf.receiveShadow = true; scene.add(cf);
  box(0.4, 11, 14, -14, 5.5, 2.5, pl('#d9cfb2')); box(10, 11, 0.4, -11, 5.5, -4.5, pl('#d9cfb2')); box(10, 11, 0.4, -11, 5.5, 9.5, pl('#d9cfb2'));
  const glowWall = new THREE.Mesh(new THREE.PlaneGeometry(13, 10), basic('#fff3d0')); glowWall.position.set(-13.75, 5, 2.5); glowWall.rotation.y = Math.PI / 2; glowWall.visible = false; scene.add(glowWall);
  // outside the window
  const skyDay = U.canvasTexture(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#6fb6ff'); gr.addColorStop(1, '#d8efff'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = '#5f9a4c'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(i * 100, 470, 120, 70, 0, 0, Math.PI * 2); g.fill(); } });
  const skyNight = U.canvasTexture(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#02040c'); gr.addColorStop(1, '#13203f'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const r = mulberry32(5); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.fillRect(r() * 512, r() * 380, 2, 2); } g.fillStyle = '#0a0f1c'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(i * 100, 480, 120, 70, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#ffcf6e'; for (let i = 0; i < 40; i++) g.fillRect(r() * 512, 430 + r() * 70, 3, 3); });
  const skyM = new THREE.MeshBasicMaterial({ map: skyDay }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), skyM); sky.position.set(0, 10, -30); scene.add(sky);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 5.5, 40, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#5dff9a', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(1.2, 14, -24); scene.add(beam);
  const ufo = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 10), basic('#bfffd6')); ufo.scale.y = 0.3; ufo.position.set(1.2, 34, -24); ufo.visible = false; scene.add(ufo);
  // the silhouette with pointed ears, right behind the glass
  const shade = makeCharacter({ face: 'deadpan' }); shade.root.traverse((m) => { if (m.isMesh) m.material = basic('#020403'); });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.3, 8), basic('#020403')); e.position.set(0.75 * s, 0.75, 0); e.rotation.z = -1.0 * s; shade.neck.add(e); }
  shade.root.scale.setScalar(1.25); shade.root.position.set(0.6, 0.6, -6.9); shade.root.visible = false; scene.add(shade.root);
  // green tracks across the floor, window to door
  const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.6, 1.1), transparent: true, opacity: 0 });
  const sh = new THREE.Shape(); sh.moveTo(0, 0.5); sh.quadraticCurveTo(0.26, 0.1, 0.18, -0.35); sh.lineTo(-0.18, -0.35); sh.quadraticCurveTo(-0.26, 0.1, 0, 0.5);
  const tracks = [];
  for (let i = 0; i < 11; i++) { const u = i / 10, s = i % 2 ? 0.3 : -0.3; const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), fm); f.rotation.x = -Math.PI / 2; const v = Math.min(1, u / 0.6), w2 = Math.max(0, (u - 0.6) / 0.4); const x = u < 0.6 ? lerp(0.6, -1.2, v) : lerp(-1.2, -5.3, w2), z = u < 0.6 ? lerp(-4.8, 1.6, v) : lerp(1.6, 2.6, w2); f.position.set(x + s * 0.6, 0.03, z + s * 0.5); f.rotation.z = u < 0.6 ? Math.atan2(1.8, 6.4) + Math.PI : Math.atan2(4.1, 1.0) + Math.PI; f.scale.setScalar(1.1); scene.add(f); tracks.push(f); }

  // furniture
  const bedM = pl('#5b4636'), sheet = pl('#dfe6f0'), blanketH = pl('#2f6fd6', { rough: 0.9 }), blanketJ = pl('#e67e22', { rough: 0.9 });
  const bed = (x, z, bm) => { box(3.4, 1.0, 6.4, x, 0.5, z, bedM); box(3.2, 0.5, 6.2, x, 1.25, z, sheet); box(3.25, 0.25, 3.8, x, 1.6, z + 1.1, bm); box(2.4, 0.4, 1.2, x, 1.65, z - 2.4, pl('#ffffff')); };
  bed(3.9, -2.6, blanketH); bed(-3.9, -2.6, blanketJ);
  box(4.2, 0.25, 2, 0, 2.9, -4.7, pl('#8a6a4a')); for (const x of [-1.9, 1.9]) box(0.2, 2.8, 1.8, x, 1.4, -4.7, pl('#6b5038'));
  const paper = plane(1.7, 2.2, label([{ text: 'ASSIGNMENT', y: 120, size: 62 }, { text: 'DUE:', y: 270, size: 80, color: '#c8102e' }, { text: 'MARCH', y: 390, size: 104, color: '#c8102e' }], { bg: '#fbfbf5' }), { roughness: 1 });
  paper.rotation.x = -Math.PI / 2; paper.rotation.z = 0.12; paper.position.set(-0.4, 3.04, -4.5); scene.add(paper);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.55, 14), pl('#c0392b')); mug.position.set(1.2, 3.3, -4.4); scene.add(mug);
  // clock on the back wall
  const clock = new THREE.Group(); clock.position.set(3.6, 8.6, -5.75); scene.add(clock);
  const cface = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), new THREE.MeshStandardMaterial({ map: U.canvasTexture(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#222'; g.stroke(); g.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); } }) }));
  clock.add(cface);
  const hh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.03), basic('#111')); hh.geometry.translate(0, 0.27, 0); hh.position.z = 0.03;
  const mh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.03), basic('#c8102e')); mh.geometry.translate(0, 0.4, 0); mh.position.z = 0.05; clock.add(hh, mh);
  // calendar + poster on the right wall
  const cal23 = label([{ text: 'DECEMBER', y: 70, size: 64, color: '#fff', bar: '#c8102e', bh: 140 }, { text: '23', y: 320, size: 240 }], { bg: '#fffdf6' });
  const cal24 = label([{ text: 'DECEMBER', y: 70, size: 64, color: '#fff', bar: '#1f8a3b', bh: 140 }, { text: '24', y: 320, size: 240, color: '#1f8a3b' }], { bg: '#fffdf6' });
  const cal = plane(2.0, 2.0, cal23); cal.position.set(5.78, 6.0, -0.6); cal.rotation.y = -Math.PI / 2; scene.add(cal);
  const poster = makePoster(1.1); poster.position.set(5.78, 6.2, 2.6); poster.rotation.y = -Math.PI / 2; scene.add(poster);
  const sold = plane(2.4, 1.0, label([{ text: 'SOLD OUT', y: 128, size: 110, color: '#fff' }], { w: 512, h: 256, bg: '#c8102e' }), { transparent: true }); sold.position.set(5.74, 6.0, 2.6); sold.rotation.set(0, -Math.PI / 2, 0.25); sold.visible = false; scene.add(sold);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.0, 0.7, 16, 1, true), pl('#f6e6c4', { emissive: '#ffcf7a', ei: 0.2 })); lampShade.position.set(0, 10.5, 0); scene.add(lampShade);

  // cast
  const hero = makeHero(); shadowed(hero.root);
  const heroPiv = new THREE.Group(); heroPiv.add(hero.root); hero.root.position.y = -2; scene.add(heroPiv);
  const jake = makeJake(); shadowed(jake.root);
  const jakePiv = new THREE.Group(); jakePiv.add(jake.root); jake.root.position.y = -2; scene.add(jakePiv);
  const warden = makeWarden(); shadowed(warden.root); scene.add(warden.root);
  const cat = makeCat(); cat.position.set(0, 3.3, 1.25); warden.root.add(cat);
  const dog = makeDog(); dog.root.scale.setScalar(0.9); scene.add(dog.root);
  const pop = new THREE.Sprite(new THREE.SpriteMaterial({ map: U.softDotTexture('rgba(200,255,220,1)', 'rgba(120,255,170,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pop.visible = false; scene.add(pop);

  // k: 0 lying, 1 sitting up in bed
  function inBed(piv, c, x, z, k) {
    piv.position.set(x, 1.55, z - 0.4); piv.rotation.set(-Math.PI / 2 * (1 - k), 0, 0);
    c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2 * k;
    c.armL.rotation.z = 0.15; c.armR.rotation.z = -0.15;
  }
  function standing(piv, c, x, z, ry) { piv.position.set(x, 2, z); piv.rotation.set(0, ry, 0); }
  function blink(o, t0, t, pos) {
    // gone with a green pop
    const k = seg(t, t0, t0 + 0.25);
    if (t >= t0) { o.visible = k < 1; o.scale.set(1 - k * 0.9, 1 + k * 0.8, 1 - k * 0.9); }
    if (t >= t0 && t < t0 + 0.4) { pop.visible = true; pop.position.copy(pos); const s = 2.4 * Math.sin(Math.PI * seg(t, t0, t0 + 0.4)); pop.scale.set(s, s, 1); }
  }
  const ATMOS = {
    day: { hemi: 1.1, sun: 2.0, lamp: 0, moon: 0, sky: skyDay, hall: 3.5 },
    morning: { hemi: 1.25, sun: 2.6, lamp: 0, moon: 0, sky: skyDay, hall: 3.5 },
    night: { hemi: 0.75, sun: 0, lamp: 1.2, moon: 7, sky: skyNight, hall: 4 },
  };
  function update(t, shot) {
    const m = shot.mode, o = shot.opt || {}, u = shot.u;
    const A = ATMOS[o.atmos || 'day'];
    hemi.intensity = A.hemi; hemi.color.set(o.atmos === 'night' ? '#7f8fc8' : '#fff4e0'); sun.intensity = A.sun; lamp.intensity = A.lamp; moon.intensity = A.moon; hall.intensity = A.hall;
    skyM.map = A.sky;
    red.intensity = m === 'warn' ? 2.5 + 2.2 * Math.max(0, Math.sin(t * 7)) : 0;
    green.intensity = o.green ? 2.2 + 0.6 * Math.sin(t * 9) : 0;
    beam.material.opacity = (m === 'beam' || m === 'ears') ? 0.8 * seg(t, shot.t0, shot.t0 + 0.3) * (0.85 + 0.15 * Math.sin(t * 13)) : 0; ufo.visible = m === 'beam' || m === 'ears';
    shade.root.visible = m === 'ears'; if (m === 'ears') { resetPose(shade); shade.root.position.x = 0.6 + 0.3 * Math.sin(t * 0.8); shade.neck.rotation.y = 0.25 * Math.sin(t * 1.3); }
    fm.opacity = m === 'tracks' ? 1 : 0; tracks.forEach((f, i) => { f.visible = m === 'tracks' && u > i / tracks.length * 0.8; });
    cal.material.map = o.cal24 ? cal24 : cal23; sold.visible = !!o.cal24;
    // clock: spins through the 14 hours, otherwise 7:00
    const ca = m === 'clock' ? u * 14 * Math.PI * 2 : 0;
    mh.rotation.z = -ca; hh.rotation.z = -ca / 12 - Math.PI * 7 / 6 * 0 - (7 / 12) * Math.PI * 2;
    // door
    let dOpen = o.door || 0;
    if (m === 'open') dOpen = 1.25 * easeInOut(seg(t, shot.t0 + 0.1, shot.t0 + 1.0));
    if (m === 'knock' || m === 'last') { for (const kt of o.knocks || []) { const d = t - kt; if (d >= 0 && d < 0.25) dOpen = -0.012 * Math.sin(d * 60) * (1 - d / 0.25); } }
    door.rotation.y = dOpen;
    gap.material.color.set(m === 'knock' || m === 'last' ? new THREE.Color(1.6, 1.4, 1.0) : '#ffe7b0');
    under.intensity = (m === 'knock' || m === 'last') ? 9 : 0;
    glowWall.visible = m === 'open'; hall.intensity = m === 'open' ? 6 * seg(t, shot.t0 + 0.2, shot.t0 + 1.1) + A.hall : A.hall;
    pop.visible = false;

    // the cast
    for (const c of [hero, jake, warden]) resetPose(c);
    hero.root.visible = jake.root.visible = warden.root.visible = true; dog.root.visible = false; cat.visible = false;
    jake.root.scale.setScalar(1); warden.root.scale.setScalar(1); dog.root.scale.setScalar(0.9); hero.root.scale.setScalar(1);
    heroPiv.position.set(0, -50, 0); jakePiv.position.set(0, -50, 0); warden.root.position.set(0, -50, 0);
    hero.setFace('deadpan'); jake.setFace('smile'); warden.setFace('stern');
    // Jake: in his bed, unless it's a vanishing night
    inBed(jakePiv, jake, -3.9, -2.6, o.jakeUp || 0);
    if (m === 'reset' || m === 'jakeReset') {
      const k = m === 'reset' ? easeOutBack(seg(t, shot.t0, shot.t0 + 0.35)) : 0;
      inBed(heroPiv, hero, 3.9, -2.6, k); hero.setFace('wow');
      if (m === 'jakeReset') { inBed(jakePiv, jake, -3.9, -2.6, easeOutBack(seg(t, shot.t0, shot.t0 + 0.35))); jake.setFace('wow'); heroPiv.position.y = -50; }
    } else if (m === 'bedSit' || m === 'knock' || m === 'warn' || m === 'beam' || m === 'ears' || m === 'tracks') {
      inBed(heroPiv, hero, 3.9, -2.6, 1); hero.setFace(m === 'warn' ? 'wow' : 'deadpan');
      if (m === 'beam' || m === 'ears') hero.neck.rotation.y = 0.6;
    } else if (m === 'morning') {
      inBed(heroPiv, hero, 3.9, -2.6, 1); hero.setFace('happy');
      hero.armL.rotation.x = hero.armR.rotation.x = -2.6 + 0.2 * Math.sin(t * 3);
    } else if (m === 'jakeYawn') {
      inBed(jakePiv, jake, -3.9, -2.6, 1); jake.setFace(u < 0.6 ? 'deadpan' : 'smile');
      jake.armL.rotation.x = -2.8; jake.armR.rotation.x = -2.8; jake.neck.rotation.x = -0.25 * Math.sin(Math.PI * u);
      inBed(heroPiv, hero, 3.9, -2.6, 1); hero.setFace('wow'); hero.neck.rotation.y = -0.7;
    } else if (m === 'atDoor' || m === 'last' || m === 'open' || m === 'cat') {
      standing(heroPiv, hero, -3.0, 2.5, -Math.PI / 2); hero.setFace(m === 'cat' ? 'deadpan' : m === 'open' ? 'wow' : 'deadpan');
      if (m === 'last' || m === 'open') { hero.armR.rotation.x = -1.4; hero.armR.rotation.z = -0.15; }
      if (m === 'atDoor') { hero.armL.rotation.x = -0.9; hero.armL.rotation.z = 0.25 * Math.sin(t * 8); }
    } else if (m === 'desk') {
      standing(heroPiv, hero, 2.0, -2.0, -2.4); hero.armL.rotation.x = -1.2; hero.setFace('deadpan');
    } else if (m === 'closeHero' || m === 'gone') {
      inBed(heroPiv, hero, 3.9, -2.6, 1); hero.setFace(m === 'gone' ? 'sad' : 'deadpan');
    } else if (m === 'clock') {
      inBed(heroPiv, hero, 3.9, -2.6, 0);
    }
    // the warden, in the corridor or the doorway
    if (o.warden) {
      const [wx, wz] = o.warden === 'door' ? [-7.2, 2.5] : [-9.5, 1.2];
      warden.root.position.set(wx, 0, wz); warden.root.rotation.y = Math.PI / 2;
      idle(warden, t, 0.5);
      if (m === 'cat') { cat.visible = true; warden.armL.rotation.x = warden.armR.rotation.x = -1.25; warden.armL.rotation.z = -0.35; warden.armR.rotation.z = 0.35; }
      if (m === 'sigh') { const s = Math.sin(Math.PI * seg(t, shot.t0 + (shot.t1 - shot.t0) * 0.55, shot.t1 - 0.1)); warden.body.position.y = -0.25 * s; warden.neck.rotation.x = 0.35 * s; warden.armL.rotation.z = 0.05; warden.setFace('deadpan'); }
      if (m === 'hum') { warden.setFace('deadpan'); warden.neck.rotation.z = 0.12 * Math.sin(t * 5); warden.body.rotation.y = 0.08 * Math.sin(t * 2.5); }
    }
    if (o.dog) { dog.root.visible = true; dog.root.position.set(-9.8, 0, 2.9); dog.root.rotation.y = Math.PI / 2 + 0.3; dog.tail.rotation.y = 0.5 * Math.sin(t * 14); }
    // the roll call: each one blinks out on their line
    if (m === 'rollJake') { jakePiv.visible = true; jake.root.scale.setScalar(1); blink(jake.root, shot.t0 + 0.55, t, new THREE.Vector3(-3.9, 3, -2.6)); }
    else jake.root.visible = !(o.jakeGone);
    if (m === 'rollWarden') blink(warden.root, shot.t0 + 0.45, t, new THREE.Vector3(-9.5, 4, 1.2));
    if (m === 'rollDog') blink(dog.root, shot.t0 + 0.6, t, new THREE.Vector3(-9.8, 2, 2.9));
    if (o.wardenGone && m !== 'rollWarden') warden.root.visible = false;
  }
  return { scene, update, look: [1.0, 0.3, 0.4, 0.9] };
}

// =====================================================================
// THE PARTY: through the door, everyone. Elves.
// =====================================================================
export function buildParty(TL) {
  const B = TL.beats;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d0618');
  scene.fog = new THREE.Fog('#1a0b2e', 30, 90);
  scene.add(new THREE.HemisphereLight('#c9b6ff', '#2a1640', 0.7));
  const key = new THREE.DirectionalLight('#ffe2c0', 1.1); key.position.set(6, 20, 18); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  const kc = key.shadow.camera; kc.left = -20; kc.right = 20; kc.top = 20; kc.bottom = -20; scene.add(key);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), pl('#2a1b3a', { rough: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), pl('#24113a')); back.position.set(0, 13, -14); scene.add(back);
  const banner = plane(16, 3.2, label([{ text: 'FINALLY.', y: 128, size: 170, color: '#ffd23f' }], { w: 1024, h: 256, bg: '#c8102e' }), { emissive: '#ffffff', emissiveIntensity: 0.25 });
  banner.position.set(0, 12, -13.8); scene.add(banner);
  const r = mulberry32(31);
  const bulbs = [];
  for (let i = 0; i < 90; i++) { const c = U.XMAS[i % U.XMAS.length]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), basic(c)); const u = i / 89; b.position.set(lerp(-22, 22, u), 15.5 - 1.6 * Math.sin(u * Math.PI * 6) ** 2, -13.5 + (i % 3)); scene.add(b); bulbs.push(b); }
  const LCOL = ['#ff3d8b', '#2dff6a', '#ffc43d', '#3d8bff'];
  const lights = LCOL.map((c, i) => { const L = new THREE.PointLight(c, 0, 40, 1.4); L.position.set(-12 + i * 8, 10, 2); scene.add(L); return L; });
  const stage = new THREE.Mesh(new THREE.BoxGeometry(8, 1.2, 4), pl('#3a2352')); stage.position.set(0, 0.6, -6); stage.receiveShadow = true; scene.add(stage);
  // door frame we come through
  const frameM = pl('#7a4b2a');
  for (const x of [-2, 2]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8, 0.5), frameM); f.position.set(x, 4, 12); scene.add(f); }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.5, 0.5), frameM); lintel.position.set(0, 8, 12); scene.add(lintel);

  const crowd = [];
  for (let i = 0; i < 34; i++) {
    const c = townsfolk(r, true); shadowed(c.root); scene.add(c.root);
    const a = r() * Math.PI * 2, d = 3.5 + r() * 9;
    crowd.push({ c, x: Math.cos(a) * d * 1.3, z: -1 + Math.sin(a) * d * 0.6, st: ['pump', 'hands', 'twist'][i % 3], ph: r() });
  }
  const hero = makeHero(); shadowed(hero.root); scene.add(hero.root);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.55, 10), pl('#c48a5c')); e.position.set(0.78 * s, 0.78, 0); e.rotation.z = -1.3 * s; e.visible = false; hero.neck.add(e); (hero.ears = hero.ears || []).push(e); }
  const jake = makeJake(true); shadowed(jake.root); scene.add(jake.root);
  const warden = makeWarden({ party: true }); shadowed(warden.root); scene.add(warden.root);
  if (warden.acc.hat) warden.acc.hat.visible = false;
  const wh = warden.addHat('elf'); wh.scale.setScalar(1.05);
  // confetti
  const N = 500, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = [];
  for (let i = 0; i < N; i++) { seed.push([r() * 40 - 20, r() * 18, r() * 24 - 12, 0.5 + r()]); const c = new THREE.Color(U.XMAS[i % 5]); col.set([c.r, c.g, c.b], i * 3); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const conf = new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.28, vertexColors: true })); scene.add(conf);
  const BPS = TL.bpm / 60;
  function update(t, shot) {
    const R = B.burst, beat = (t - R) * BPS, bf = ((beat % 1) + 1) % 1, pulse = Math.exp(-bf * 5);
    lights.forEach((L, i) => { L.intensity = 6 + 10 * pulse * ((Math.floor(beat) + i) % 2); });
    bulbs.forEach((b, i) => { b.visible = ((i + Math.floor(t * 6)) % 4) !== 0; });
    const age = t - R;
    const hype = 1 + 0.4 * Math.exp(-age * 1.2);
    for (const p of crowd) {
      resetPose(p.c); p.c.root.position.set(p.x, 0, p.z); p.c.root.rotation.y = Math.atan2(-p.x, 10 - p.z) * 0.6;
      if (shot.mode === 'burst' && age < 0.5) { p.c.root.rotation.y = Math.PI * 0.0 + Math.atan2(-p.x, 12 - p.z); p.c.armL.rotation.x = p.c.armR.rotation.x = -2.9; p.c.setFace('wow'); }
      else { dance(p.c, beat + p.ph, p.st, hype); p.c.setFace('grin'); }
      if (shot.mode === 'cheer') { p.c.armL.rotation.x = p.c.armR.rotation.x = -2.9 + 0.2 * Math.sin(t * 12 + p.ph * 6); p.c.body.position.y = 0.5 * Math.abs(Math.sin(t * 6 + p.ph * 5)); p.c.setFace('happy'); }
    }
    resetPose(hero); resetPose(jake); resetPose(warden);
    hero.root.position.set(0, 0, 9.5); hero.root.rotation.y = Math.PI; hero.setFace('wow');
    hero.ears.forEach((e) => { e.visible = false; });
    if (shot.mode === 'found' || shot.mode === 'head') { hero.root.position.set(0.8, 0, 3.6); hero.root.rotation.y = 0.2; dance(hero, beat, 'hands', 1); hero.setFace('grin'); }
    jake.root.position.set(-1.8, 0, 6.4); jake.root.rotation.y = 0.35; jake.setFace(shot.mode === 'jake' ? 'wow' : 'grin');
    if (shot.mode === 'jake') { jake.armR.rotation.x = -1.4; jake.armR.rotation.z = -0.3; jake.neck.rotation.z = 0.15; }
    else dance(jake, beat, 'pump', 1);
    warden.root.position.set(0, 1.2, -6); warden.root.rotation.y = 0; dance(warden, beat, 'hands', 1.2); warden.setFace('party');
    for (let i = 0; i < N; i++) { const [x, y, z, s] = seed[i]; const yy = 18 - ((18 - y + Math.max(0, age) * 3.2 * s) % 18); pos.set([x + 0.4 * Math.sin(t * 2 + i), yy, z], i * 3); }
    cg.attributes.position.needsUpdate = true; conf.visible = age > 0;
  }
  return { scene, update, look: [1.0, 0.75, 0.5, 0.82] };
}

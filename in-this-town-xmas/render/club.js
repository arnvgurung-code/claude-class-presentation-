// Inside the party (the payoff): LED floor, the sign on, DJ Santa with a monkey
// on the decks, the warden dancing in a party hat, and the hero in his lab coat.
import * as THREE from 'three';
import * as U from './lib.js';
import { rbox, makeCharacter, resetPose, dance, setGoggles, makeMonkey, monkeyPose } from './characters.js';
import { makeTree, signTexture, signTextureStacked } from './town.js';
import { makeHero, makeWarden } from './sets.js';

const { lerp, seg, mulberry32 } = U;

export function buildClub(cfg, TL) {
  const Bt = TL.beats, R = TL.revealTime;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#07040c');
  scene.fog = new THREE.FogExp2(new THREE.Color('#0d0612'), 0.012);

  const hemi = new THREE.HemisphereLight('#6a4a9a', '#1a0f22', 0.9); scene.add(hemi);
  const front = new THREE.DirectionalLight('#ffe8d0', 1.2); front.position.set(2, 12, 22); scene.add(front, front.target);
  const movers = ['#ff2d8b', '#2de0ff', '#ffc43d', '#7a4dff'].map((c) => { const L = new THREE.PointLight(c, 160, 40, 1.6); L.position.set(0, 9, 0); scene.add(L); return L; });

  const wallM = U.plastic('#120c18', { rough: 0.8 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), wallM); back.position.set(0, 15, -14);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), wallM); left.position.set(-21, 15, 4); left.rotation.y = Math.PI / 2;
  const right = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), wallM); right.position.set(21, 15, 4); right.rotation.y = -Math.PI / 2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), U.plastic('#0c0a10', { rough: 0.3, metal: 0.3 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01;
  scene.add(back, left, right, floor);

  // LED floor
  const NX = 13, NZ = 10, TS = 2.0;
  const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(TS - 0.14, 0.1, TS - 0.14), new THREE.MeshBasicMaterial({ color: '#ffffff' }), NX * NZ);
  const m4 = new THREE.Matrix4();
  const tileXZ = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const x = (i - (NX - 1) / 2) * TS, z = (j - (NZ - 1) / 2) * TS + 0.5;
    m4.makeTranslation(x, 0.04, z); tiles.setMatrixAt(i * NZ + j, m4); tileXZ.push([x, z, i, j]);
    tiles.setColorAt(i * NZ + j, new THREE.Color(0, 0, 0));
  }
  scene.add(tiles);

  // the sign, on (it lit up outside a second ago)
  const signOn = signTextureStacked(cfg.signText, true);
  const signMat = new THREE.MeshBasicMaterial({ map: signOn, color: new THREE.Color(2, 2, 2) });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.86), signMat); sign.position.set(0, 12.2, -13.9); scene.add(sign);
  const bulbs = [];
  for (let k = 0; k < 4; k++) {
    const y = 16.9 - k * 0.15, a = new THREE.Vector3(-20, y, -13.6 + k * 4.5), b = new THREE.Vector3(20, y, -13.6 + k * 4.5);
    U.wirePoints(a, b, 46, 1.6).forEach((p, i) => bulbs.push({ p, c: U.XMAS[(i + k) % 5] }));
  }
  for (const sx of [-1, 1]) U.wirePoints(new THREE.Vector3(sx * 11.5, 11.4, -13.7), new THREE.Vector3(sx * 11.5, 0.6, -13.7), 18, 0).forEach((p, i) => bulbs.push({ p, c: U.XMAS[i % 5] }));
  scene.add(makeTree(bulbs, -16, -9));
  scene.add(makeTree(bulbs, 16.5, -9.5));

  // DJ booth
  const booth = new THREE.Group();
  const deck = new THREE.Mesh(rbox(8.4, 2.6, 2.2, 0.1), U.plastic('#16121c', { rough: 0.4 })); deck.position.set(0, 2.1, -9.6);
  const riser = new THREE.Mesh(rbox(14, 0.8, 5.5, 0.08), U.plastic('#1b1522', { rough: 0.5 })); riser.position.set(0, 0.4, -11.2);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 0.05), U.glow('#ff2d8b', 4)); strip.position.set(0, 3.0, -8.48);
  const strip2 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 0.05), U.glow('#2de0ff', 4)); strip2.position.set(0, 1.2, -8.48);
  const tts = [-2.2, 2.2].map((x) => { const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 24), U.plastic('#0c0c0c', { rough: 0.3 })); tt.position.set(x, 3.47, -9.7); return tt; });
  booth.add(deck, riser, strip, strip2, ...tts);
  scene.add(booth);
  const boothLabel = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.9), new THREE.MeshBasicMaterial({ map: signTexture('DJ SANTA', true), color: new THREE.Color(1.6, 1.6, 1.6), transparent: true }));
  boothLabel.position.set(0, 2.1, -8.47); scene.add(boothLabel);

  // disco ball + beams
  const discoTex = U.canvasTexture(256, 128, (g, w, h) => {
    const r = mulberry32(4);
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const v = 140 + r() * 115; g.fillStyle = `rgb(${v},${v},${v + 10})`; g.fillRect(x, y, 7, 7); }
  });
  const disco = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 3), new THREE.MeshStandardMaterial({ map: discoTex, emissiveMap: discoTex, emissive: new THREE.Color(0.6, 0.6, 0.7), metalness: 0.7, roughness: 0.2, flatShading: true }));
  disco.position.set(-6.2, 13.6, 1.5); scene.add(disco);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4, 6), U.plastic('#222')); cord.position.set(-6.2, 16.4, 1.5); scene.add(cord);
  const beamGeo = new THREE.CylinderGeometry(0.15, 2.4, 18, 20, 1, true); beamGeo.translate(0, -9, 0);
  const beams = ['#ff2d8b', '#2de0ff', '#ffc43d', '#2dff6a', '#ff2d3d', '#9a6bff'].map((c, i) => {
    const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.09), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(-12.5 + i * 5, 15.5, -6); scene.add(m); return m;
  });

  const bulbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), bulbs.length);
  const base = [], cc = new THREE.Color();
  bulbs.forEach((b, i) => { m4.makeTranslation(b.p.x, b.p.y, b.p.z); bulbMesh.setMatrixAt(i, m4); cc.set(b.c); base.push(cc.clone()); bulbMesh.setColorAt(i, cc); });
  scene.add(bulbMesh);

  // confetti: drifting, plus cannons when we cut in
  const NC = 1100, rc = mulberry32(31);
  const cgeo = new THREE.BufferGeometry(); const cbase = new Float32Array(NC * 4); const ccol = [];
  const confCols = ['#ff2d3d', '#2dff6a', '#ffc43d', '#3d8bff', '#ff3dd1', '#ffffff'].map((c) => new THREE.Color(c).multiplyScalar(1.4));
  for (let i = 0; i < NC; i++) { cbase.set([rc() * 30 - 15, rc() * 15, rc() * 20 - 8, rc()], i * 4); const c = confCols[i % confCols.length]; ccol.push(c.r, c.g, c.b); }
  cgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NC * 3), 3));
  cgeo.setAttribute('color', new THREE.Float32BufferAttribute(ccol, 3));
  const sq = U.canvasTexture(16, 16, (g) => { g.fillStyle = '#fff'; g.fillRect(2, 4, 12, 8); });
  const conf = new THREE.Points(cgeo, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, map: sq, transparent: true, depthWrite: false, alphaTest: 0.2 }));
  conf.frustumCulled = false; scene.add(conf);
  const NB = 700, rb = mulberry32(57);
  const bgeo = new THREE.BufferGeometry(); const bdat = []; const bcol = [];
  for (let i = 0; i < NB; i++) {
    const side = i % 2 ? 1 : -1;
    bdat.push([side * 6.5, 1.2, -9.2, side * (-1.5 - rb() * 5.5), 18 + rb() * 12, 2 + rb() * 9, rb()]);
    const c = confCols[i % confCols.length]; bcol.push(c.r, c.g, c.b);
  }
  bgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NB * 3), 3));
  bgeo.setAttribute('color', new THREE.Float32BufferAttribute(bcol, 3));
  const burst = new THREE.Points(bgeo, new THREE.PointsMaterial({ size: 0.26, vertexColors: true, map: sq, transparent: true, depthWrite: false, alphaTest: 0.2 }));
  burst.frustumCulled = false; scene.add(burst);

  // ---------- everybody ----------
  const hero = makeHero({ hat: true }); hero.root.position.set(0, 0, 1.6); scene.add(hero.root);
  const santa = makeCharacter({ skin: '#f0c4a6', shirt: '#c8102e', torso: 'santa', pants: '#c8102e', shoes: '#141414', hat: 'santa', beard: true, face: 'santa', torsoW: 2.5, scale: 1.12, shades: true, headphones: true });
  santa.root.position.set(-2.0, 0.8, -11.4); scene.add(santa.root);
  const djMonkey = makeMonkey({ scale: 0.95, headphones: true, face0: 'mkgrin' }); djMonkey.acc.shades.visible = true;
  djMonkey.root.position.set(2.3, 2.1, -10.9); scene.add(djMonkey.root);
  const crate = new THREE.Mesh(rbox(2.0, 1.3, 1.8, 0.05), U.plastic('#c9a227', { rough: 0.6 })); crate.position.set(2.3, 1.45, -11.0); scene.add(crate);
  const warden = makeWarden({ party: true }); warden.root.position.set(-3.6, 0, 2.8); scene.add(warden.root);
  const floorMonkey = makeMonkey({ scale: 0.8, face0: 'mkgrin', fur: '#7a5f46' }); floorMonkey.root.position.set(4.6, 0, 3.8); scene.add(floorMonkey.root);

  const people = [];
  const add = (opt, x, z, style, ry = 0) => { const c = makeCharacter(opt); c.root.position.set(x, 0, z); c.root.rotation.y = ry; scene.add(c.root); people.push({ c, style, x, z, k: people.length, ry }); return c; };
  add({ skin: '#f1c9a5', shirt: '#c0392b', torso: 'puffer', accent: '#7a1f17', pants: '#1f1f26', shoes: '#f2f2f2', hat: 'party', hat2: '#ffd23f', hat3: '#ff3d8b', face: 'happy', hair: '#2a1a10' }, 3.4, 1.2, 'hands', -0.35);
  add({ skin: '#8d5a3b', shirt: '#6c3fa0', torso: 'hoodie', accent: '#ffd23f', pants: '#3b5b8c', shoes: '#111111', hat: 'party', hat2: '#2de0ff', hat3: '#ffd23f', face: 'grin', hair: '#0d0b0a' }, -3.0, -0.4, 'pump', 0.4);
  const shirts = ['#2e7d4f', '#2c3e70', '#e05a8a', '#1e1e24', '#e8dcc4', '#d4a017', '#1f8a8a', '#f0f0f0', '#c0392b', '#6c3fa0'];
  const skins = ['#f1c9a5', '#e0ac7e', '#c48a5c', '#8d5a3b', '#d9a27a', '#b07a52'];
  const ring = [[-7.5, -3.5], [-9.5, 0.5], [-8.5, -6.5], [-4.8, -5.8], [0.2, -5.6], [4.8, -5.6], [8.8, -5.8], [9.6, -2.2], [10.2, 2.2], [-10.8, 4.8], [-1.8, -3.4], [6.2, -3.0], [-12.5, -3.0], [12.6, -2.0], [7.6, 5.4], [-7.2, 6.2]];
  ring.forEach(([x, z], i) => add({ skin: skins[i % 6], shirt: shirts[i % 10], pants: ['#3b5b8c', '#22222a', '#a08a62', '#e6e6e6'][i % 4], shoes: i % 2 ? '#f2f2f2' : '#151515', torso: ['puffer', 'hoodie', 'jacket', 'sparkle', 'plain'][i % 5], accent: shirts[(i + 3) % 10], hat: ['santa', 'party', null, 'antlers', 'party'][i % 5], hat2: shirts[(i + 5) % 10], face: ['happy', 'grin', 'smile'][i % 3], shades: i % 4 === 1, hair: i % 3 ? '#16110d' : null }, x, z, ['pump', 'hands', 'twist', 'side', 'jump', 'robot'][i % 6], Math.atan2(-x, 8 - z) * 0.6));

  scene.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });

  const beatAt = (t) => (t - R) * TL.bpm / 60;
  const pal = [new THREE.Color('#ff2d3d'), new THREE.Color('#2dff6a'), new THREE.Color('#ffc43d'), new THREE.Color('#ff3dd1'), new THREE.Color('#2de0ff')];
  // Loop 49: everybody inside wears elf ears
  const elfEars = (c, skin = '#f1c9a5') => {
    const m = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 10), m); e.position.set(0.6 * sx, 0.62, 0.0); e.rotation.z = -1.05 * sx; c.neck.add(e); }
  };
  people.forEach((p) => elfEars(p.c)); elfEars(warden, '#a8754f'); elfEars(hero);
  function update(t, shot) {
    const beat = beatAt(t);
    const bk = shot && shot.opt && shot.opt.beams !== undefined ? shot.opt.beams : 1;
    const bf = ((beat % 1) + 1) % 1;
    const pulse = Math.exp(-bf * 5);
    const hype = 1 + 0.25 * Math.exp(-(t - Bt.club) * 1.5);

    // the hero: lab coat, Santa hat, goggles up, dancing like the experiment worked
    resetPose(hero);
    hero.root.rotation.y = 0.12 * Math.sin(beat * Math.PI / 2);
    dance(hero, beat, Math.floor(beat / 8) % 2 ? 'robot' : 'hands', 1.15);
    setGoggles(hero.goggles, 0); hero.binos.visible = false; hero.board.visible = false; hero.frizz.visible = false;
    hero.setFace('grin');
    // the warden: party hat, whistle, absolutely going for it
    resetPose(warden); warden.root.rotation.y = 0.35;
    dance(warden, beat + 0.25, Math.floor(beat / 4) % 2 ? 'jump' : 'side', 1.2);
    if (Math.floor(beat / 4) % 2 === 0) { warden.armR.rotation.x = -2.2; warden.armR.rotation.z = 0.35; }
    // DJ Santa and the monkey on the decks
    resetPose(santa); dance(santa, beat, 'dj', 1.3);
    monkeyPose(djMonkey, 'dj', beat * Math.PI * 2);
    djMonkey.root.rotation.y = -0.2 + 0.15 * Math.sin(beat * Math.PI / 2);
    monkeyPose(floorMonkey, 'hop', beat * Math.PI); floorMonkey.root.rotation.y = -0.6;
    tts.forEach((tt, i) => (tt.rotation.y = t * (i ? 3.1 : 2.6)));
    people.forEach((p) => {
      resetPose(p.c);
      p.c.root.rotation.y = p.ry + 0.2 * Math.sin(beat * 0.5 + p.k);
      dance(p.c, beat + p.k * 0.07, p.k % 2 ? 'jump' : p.style, 1.2 * hype);
    });
    // floor
    const block = Math.floor(beat / 4);
    const flashT = Math.exp(-(t - Bt.club) * 3);
    tileXZ.forEach(([x, z, i, j], k) => {
      const d = Math.hypot(x, z - 1.6);
      const wv = Math.max(0, Math.cos(d * 0.75 - beat * Math.PI));
      const col = pal[(block + i + j) % pal.length];
      const chk = (i + j + Math.floor(beat)) % 2 ? 1 : 0.35;
      cc.copy(col).multiplyScalar(0.06 + 0.55 * wv * chk + 0.18 * pulse + 0.22 * flashT);
      tiles.setColorAt(k, cc);
    });
    tiles.instanceColor.needsUpdate = true;
    movers.forEach((L, i) => { const a = t * 0.9 + i * Math.PI / 2; L.position.set(Math.cos(a) * 9, 7 + 2 * Math.sin(t * 1.3 + i), Math.sin(a) * 6 - 1); L.intensity = (70 + 80 * pulse) * hype; });
    beams.forEach((b, i) => { b.rotation.z = 0.5 * Math.sin(beat * Math.PI / 4 + i * 1.1); b.rotation.x = 0.35 * Math.cos(beat * Math.PI / 4 + i * 0.7) - 0.15; b.material.opacity = (0.75 + 0.25 * pulse) * bk; b.visible = bk > 0; });
    disco.rotation.y = t * 0.8;
    signMat.color.setScalar(1.35 + 0.35 * pulse);
    for (let i = 0; i < bulbs.length; i++) { cc.copy(base[i]).multiplyScalar(2.4 * (0.75 + 0.25 * Math.sin(t * 3 + i * 1.3))); bulbMesh.setColorAt(i, cc); }
    bulbMesh.instanceColor.needsUpdate = true;
    const arr = cgeo.attributes.position.array;
    for (let i = 0; i < NC; i++) {
      const b = i * 4, ph = cbase[b + 3] * 6.28;
      arr[i * 3] = cbase[b] + Math.sin(t * 1.7 + ph) * 0.5;
      arr[i * 3 + 1] = ((cbase[b + 1] - (t - R) * (1.3 + cbase[b + 3])) % 15 + 15) % 15;
      arr[i * 3 + 2] = cbase[b + 2] + Math.cos(t * 1.3 + ph) * 0.4;
    }
    cgeo.attributes.position.needsUpdate = true;
    const dt = Math.max(0, t - Bt.club), sx = (1 - Math.exp(-1.9 * dt)) / 1.9;
    const ba = bgeo.attributes.position.array;
    bdat.forEach(([x0, y0, z0, vx, vy, vz, ph], i) => {
      ba[i * 3] = x0 + vx * sx + Math.sin(t * 2 + ph * 6) * 0.3 * dt;
      ba[i * 3 + 1] = Math.max(0.05, y0 + vy * sx - 1.6 * dt);
      ba[i * 3 + 2] = z0 + vz * sx;
    });
    bgeo.attributes.position.needsUpdate = true;
  }

  return { scene, update };
}

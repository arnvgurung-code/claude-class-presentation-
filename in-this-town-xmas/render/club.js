// Inside the party: LED dance floor, DJ Santa, beams, confetti, everybody dancing.
import * as THREE from 'three';
import * as U from './lib.js';
import { rbox, makeCharacter, resetPose, dance, dribble, santaHat } from './characters.js';
import { makeTree, signTexture, signTextureStacked, makeBall } from './town.js';

const { clamp, lerp, seg, mulberry32 } = U;

export function buildClub(cfg, TL) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#07040c');
  scene.fog = new THREE.FogExp2(new THREE.Color('#0d0612'), 0.012);

  const hemi = new THREE.HemisphereLight('#6a4a9a', '#1a0f22', 0.9); scene.add(hemi);
  const front = new THREE.DirectionalLight('#ffe8d0', 1.2); front.position.set(2, 12, 22); scene.add(front, front.target);
  // blackout key: one cold spotlight on the hero, a red glow from the stage
  const spot = new THREE.SpotLight('#dfe8ff', 0, 34, 0.34, 0.55, 1.2); spot.position.set(0.5, 15, 4.5); spot.target.position.set(0, 3.6, 1.6); scene.add(spot, spot.target);
  const stageGlow = new THREE.PointLight('#ff2d55', 0, 34, 1.4); stageGlow.position.set(0, 7, -7.5); scene.add(stageGlow);
  const movers = ['#ff2d8b', '#2de0ff', '#ffc43d', '#7a4dff'].map((c, i) => { const L = new THREE.PointLight(c, 160, 40, 1.6); L.position.set(0, 9, 0); scene.add(L); return L; });

  // room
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

  // back wall neon + garlands
  // the brand sign stays dark until the countdown pays off
  const signOff = signTextureStacked(cfg.signText, false), signOn = signTextureStacked(cfg.signText, true);
  const signMat = new THREE.MeshBasicMaterial({ map: signOff, color: new THREE.Color(0.8, 0.8, 0.8) });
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

  // disco ball
  const discoTex = U.canvasTexture(256, 128, (g, w, h) => {
    const r = mulberry32(4);
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const v = 140 + r() * 115; g.fillStyle = `rgb(${v},${v},${v + 10})`; g.fillRect(x, y, 7, 7); }
  });
  const disco = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 3), new THREE.MeshStandardMaterial({ map: discoTex, emissiveMap: discoTex, emissive: new THREE.Color(0.6, 0.6, 0.7), metalness: 0.7, roughness: 0.2, flatShading: true }));
  disco.position.set(0, 12.2, -1); scene.add(disco);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4, 6), U.plastic('#222')); cord.position.set(0, 15, -1); scene.add(cord);

  // light beams
  const beamGeo = new THREE.CylinderGeometry(0.15, 2.4, 18, 20, 1, true); beamGeo.translate(0, -9, 0);
  const beamCols = ['#ff2d8b', '#2de0ff', '#ffc43d', '#2dff6a', '#ff2d3d', '#9a6bff'];
  const beams = beamCols.map((c, i) => {
    const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.16), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(-12.5 + i * 5, 15.5, -6); scene.add(m); return m;
  });

  // bulbs
  const bulbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), bulbs.length);
  const base = [], cc = new THREE.Color();
  bulbs.forEach((b, i) => { m4.makeTranslation(b.p.x, b.p.y, b.p.z); bulbMesh.setMatrixAt(i, m4); cc.set(b.c); base.push(cc.clone()); bulbMesh.setColorAt(i, cc); });
  scene.add(bulbMesh);

  // confetti
  const NC = 1100, rc = mulberry32(31);
  const cgeo = new THREE.BufferGeometry(); const cbase = new Float32Array(NC * 4); const ccol = [];
  const confCols = ['#ff2d3d', '#2dff6a', '#ffc43d', '#3d8bff', '#ff3dd1', '#ffffff'].map((c) => new THREE.Color(c).multiplyScalar(1.4));
  for (let i = 0; i < NC; i++) { cbase.set([rc() * 30 - 15, rc() * 15, rc() * 20 - 8, rc()], i * 4); const c = confCols[i % confCols.length]; ccol.push(c.r, c.g, c.b); }
  cgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NC * 3), 3));
  cgeo.setAttribute('color', new THREE.Float32BufferAttribute(ccol, 3));
  const sq = U.canvasTexture(16, 16, (g) => { g.fillStyle = '#fff'; g.fillRect(2, 4, 12, 8); });
  const conf = new THREE.Points(cgeo, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, map: sq, transparent: true, depthWrite: false, alphaTest: 0.2 }));
  conf.frustumCulled = false; scene.add(conf);
  // confetti cannons for the reveal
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
  burst.frustumCulled = false; burst.visible = false; scene.add(burst);

  // ---------- dancers ----------
  const hero = makeCharacter({ skin: '#c48a5c', shirt: '#d7263d', accent: '#ffffff', torso: 'jersey', extra: '7', sleeves: 'skin', shorts: true, pants: '#d7263d', shoes: '#f5f5f5', headband: true, face: 'coolgrin', shades: true });
  hero.neck.add(santaHat());
  scene.add(hero.root);
  const ball = makeBall(); scene.add(ball);

  const santa = makeCharacter({ skin: '#f0c4a6', shirt: '#c8102e', torso: 'santa', pants: '#c8102e', shoes: '#141414', hat: 'santa', beard: true, face: 'santa', torsoW: 2.5, scale: 1.12, shades: true, headphones: true });
  santa.root.position.set(0, 0.8, -11.4); scene.add(santa.root);

  const people = [];
  const add = (opt, x, z, style, ry = 0) => { const c = makeCharacter(opt); c.root.position.set(x, 0, z); c.root.rotation.y = ry; scene.add(c.root); people.push({ c, style, x, z, k: people.length, ry }); return c; };
  add({ skin: '#f1c9a5', shirt: '#c0392b', torso: 'puffer', accent: '#7a1f17', pants: '#1f1f26', shoes: '#f2f2f2', hat: 'party', hat2: '#ffd23f', hat3: '#ff3d8b', face: 'happy' }, 3.6, 2.6, 'hands', -0.35);
  add({ skin: '#8d5a3b', shirt: '#6c3fa0', torso: 'hoodie', accent: '#ffd23f', pants: '#3b5b8c', shoes: '#111111', hat: 'santa', face: 'grin' }, -3.9, -0.6, 'pump', 0.4);
  add({ skin: '#e0ac7e', shirt: '#1f7f7a', torso: 'jacket', accent: '#e6e6e6', pants: '#a08a62', shoes: '#5a3a22', hat: 'antlers', face: 'smile' }, 3.2, -1.6, 'twist', -0.5);
  const elfOpt = (skin, f) => ({ skin, shirt: '#1f8a3b', torso: 'elf', accent: '#c8102e', pants: '#c8102e', shoes: '#3a2412', hat: 'elf', face: f, scale: 0.62 });
  [[-5.6, -10.4], [5.6, -10.4]].forEach(([x, z], i) => { const e = add(elfOpt(['#f1c9a5', '#c48a5c'][i], 'happy'), x, z, 'jump'); e.root.position.y = 0.8; people[people.length - 1].y = 0.8; });
  [[-6.4, 3.4], [6.8, 1.2]].forEach(([x, z], i) => add(elfOpt(['#e0ac7e', '#8d5a3b'][i], 'grin'), x, z, ['robot', 'side'][i], i ? -0.6 : 0.6));
  const shirts = ['#2e7d4f', '#2c3e70', '#e05a8a', '#1e1e24', '#e8dcc4', '#d4a017', '#1f8a8a', '#f0f0f0', '#c0392b', '#6c3fa0'];
  const skins = ['#f1c9a5', '#e0ac7e', '#c48a5c', '#8d5a3b', '#f5cd30', '#d9a27a'];
  const r = mulberry32(13);
  const ring = [[-7.5, -3.5], [-9.5, 0.5], [-8.5, -6.5], [-4.8, -5.8], [0.2, -5.6], [4.8, -5.6], [8.8, -5.8], [9.6, -2.2], [10.2, 2.2], [-10.8, 4.8], [-1.8, -3.4], [6.2, -3.0], [-12.5, -3.0], [12.6, -2.0]];
  ring.forEach(([x, z], i) => add({ skin: skins[i % 6], shirt: shirts[i % 10], pants: ['#3b5b8c', '#22222a', '#a08a62', '#e6e6e6'][i % 4], shoes: i % 2 ? '#f2f2f2' : '#151515', torso: ['puffer', 'hoodie', 'jacket', 'sparkle', 'plain'][i % 5], accent: shirts[(i + 3) % 10], hat: ['santa', 'party', null, 'antlers', 'party'][i % 5], hat2: shirts[(i + 5) % 10], face: ['happy', 'grin', 'smile'][i % 3], shades: i % 4 === 1 }, x, z, ['pump', 'hands', 'twist', 'side', 'jump', 'robot'][i % 6], Math.atan2(-x, 8 - z) * 0.6));

  // snowman made it too
  const snowman = (() => {
    const g = new THREE.Group(); const snowM = U.plastic('#f3f6fb', { rough: 0.9 }); const coal = U.plastic('#121212');
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 18), snowM); b1.position.y = 1.2;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), snowM); b2.position.y = 3.0;
    const hd = new THREE.Group(); hd.position.y = 4.3;
    hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), snowM));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 10), U.plastic('#f07a1a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0, 0.9); hd.add(nose);
    const grin = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 16, Math.PI), coal); grin.rotation.z = Math.PI; grin.position.set(0, -0.18, 0.6); hd.add(grin);
    const sh = new THREE.Group(); const sm = new THREE.MeshStandardMaterial({ color: '#08080b', roughness: 0.1, metalness: 0.6 });
    [-0.24, 0.24].forEach((x) => { const l = new THREE.Mesh(rbox(0.42, 0.25, 0.08, 0.035), sm); l.position.x = x; sh.add(l); });
    sh.position.set(0, 0.18, 0.64); hd.add(sh);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.8, 20), coal); hat.position.y = 0.95; hd.add(hat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 20), coal); brim.position.y = 0.56; hd.add(brim);
    const arms = [-1, 1].map((sx) => { const p = new THREE.Group(); p.position.set(sx * 0.8, 3.2, 0); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.8, 6), U.plastic('#5b3a22')); a.position.set(sx * 0.8, 0, 0); a.rotation.z = sx * 1.25; p.add(a); g.add(p); return p; });
    g.add(b1, b2, hd); g.position.set(-3.5, 0, 2.8); g.rotation.y = 0.45;
    scene.add(g); return { g, arms, hd };
  })();

  scene.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });

  const beatAt = (t) => (t - TL.dropTime) * TL.bpm / 60;
  const pal = [new THREE.Color('#ff2d3d'), new THREE.Color('#2dff6a'), new THREE.Color('#ffc43d'), new THREE.Color('#ff3dd1'), new THREE.Color('#2de0ff')];

  const B = TL.buildTime, R = TL.revealTime, bt = 60 / TL.bpm;
  function update(t) {
    const beat = beatAt(t);
    const bf = ((beat % 1) + 1) % 1;
    const pulse = Math.exp(-bf * 5);
    const building = t >= B && t < R, revealed = t >= R;
    // blackout for the countdown, then everything back at once
    const dim = building ? 1 - 0.88 * U.easeOut(seg(t, B, B + 0.14)) : 1;
    const turn = U.easeInOut(seg(t, B, B + 0.3));
    const hype = revealed ? 1 + 0.25 * Math.exp(-(t - R) * 1.5) : 1;
    const count = building && t > B + bt * 0.98 ? Math.exp(-((((t - B) / bt) % 1)) * 4) : 0;

    // hero: dribbles on the beat, then turns to the stage and looks up
    resetPose(hero);
    hero.root.position.set(0, 0, 1.6);
    if (t < B) {
      hero.root.rotation.y = 0;
      const st = dribble(hero, beat + 0.5, { crouch: 0.12, lean: 0.08 });
      hero.neck.rotation.x = -0.1 * Math.cos(beat * Math.PI * 2);
      hero.armL.rotation.x = -2.7 + 0.3 * Math.cos(beat * Math.PI * 2); hero.armL.rotation.z = 0.15;
      hero.root.updateMatrixWorld(true);
      ball.position.copy(hero.root.localToWorld(st.local.clone()));
      ball.rotation.x = -beat * 2.6;
    } else {
      hero.root.rotation.y = Math.PI * turn;
      if (revealed) dance(hero, beat, 'hands', 1.15);
      else { hero.neck.rotation.x = -0.45 * turn; hero.armL.rotation.x = 0.08; hero.armR.rotation.x = 0.08; }
      ball.position.set(1.3, 0.47, 2.7); ball.rotation.set(0.3, 0, 0);
    }
    // everybody else: dance, then freeze facing the stage, then jump at the reveal
    people.forEach((p) => {
      resetPose(p.c);
      const face = Math.PI + 0.18 * Math.sin(p.k * 2.3);
      if (t < B) { p.c.root.rotation.y = p.ry; dance(p.c, beat + p.k * 0.11, p.style, 1); }
      else if (building) { p.c.root.rotation.y = lerp(p.ry, face, turn); p.c.neck.rotation.x = -0.42 * turn; }
      else { p.c.root.rotation.y = face; dance(p.c, beat + p.k * 0.07, p.k % 2 ? 'jump' : 'hands', 1.2 * hype); }
    });
    // Santa: DJs, then counts it down with a raised fist
    resetPose(santa);
    if (building) {
      const raise = U.easeOut(seg(t, B + bt * 0.85, B + bt));
      santa.armR.rotation.x = -2.95 * raise + 0.3 * count;
      santa.armL.rotation.x = -0.2; santa.neck.rotation.x = 0.08;
    } else dance(santa, beat, 'dj', revealed ? 1.3 : 1);
    tts.forEach((tt, i) => (tt.rotation.y = building ? 0.4 * i : t * (i ? 3.1 : 2.6)));
    // snowman: bounces, freezes and looks up, then goes wild
    if (t < B) {
      snowman.g.position.y = 0.55 * Math.abs(Math.sin(beat * Math.PI));
      snowman.g.rotation.y = 0.45 + 0.35 * Math.sin(beat * Math.PI / 2);
      snowman.arms.forEach((a, i) => (a.rotation.z = (i ? -1 : 1) * (0.6 + 0.5 * Math.sin(beat * Math.PI * 2))));
      snowman.hd.rotation.set(0, 0, 0.12 * Math.sin(beat * Math.PI));
    } else if (building) {
      snowman.g.position.y = 0;
      snowman.g.rotation.y = lerp(0.45, Math.PI, turn);
      snowman.arms.forEach((a, i) => (a.rotation.z = (i ? -1 : 1) * 0.25));
      snowman.hd.rotation.set(-0.42 * turn, 0, 0);
    } else {
      snowman.g.position.y = 0.8 * Math.abs(Math.sin(beat * Math.PI));
      snowman.g.rotation.y = Math.PI + 0.3 * Math.sin(beat * Math.PI / 2);
      snowman.arms.forEach((a, i) => (a.rotation.z = (i ? -1 : 1) * (1.2 + 0.4 * Math.sin(beat * Math.PI * 2))));
      snowman.hd.rotation.set(-0.2, 0, 0.12 * Math.sin(beat * Math.PI));
    }
    // floor
    const block = Math.floor(beat / 4);
    const flashT = revealed ? Math.exp(-(t - R) * 3) : 0;
    tileXZ.forEach(([x, z, i, j], k) => {
      const d = Math.hypot(x, z - 1.6);
      const wv = Math.max(0, Math.cos(d * 0.75 - beat * Math.PI));
      const col = pal[(block + i + j) % pal.length];
      const chk = (i + j + Math.floor(beat)) % 2 ? 1 : 0.35;
      cc.copy(col).multiplyScalar((0.06 + 0.55 * wv * chk + 0.18 * pulse) * dim + 0.22 * flashT);
      if (count > 0) cc.r += 0.35 * count * Math.max(0, 1 - d / 12);
      tiles.setColorAt(k, cc);
    });
    tiles.instanceColor.needsUpdate = true;
    // lights + beams
    movers.forEach((L, i) => { const a = t * 0.9 + i * Math.PI / 2; L.position.set(Math.cos(a) * 9, 7 + 2 * Math.sin(t * 1.3 + i), Math.sin(a) * 6 - 1); L.intensity = (70 + 80 * pulse) * dim * hype; });
    beams.forEach((b, i) => { b.rotation.z = 0.5 * Math.sin(beat * Math.PI / 4 + i * 1.1); b.rotation.x = 0.35 * Math.cos(beat * Math.PI / 4 + i * 0.7) - 0.15; b.material.opacity = (0.75 + 0.25 * pulse) * dim; });
    hemi.intensity = 0.9 * (0.22 + 0.78 * dim);
    front.intensity = 1.2 * (0.15 + 0.85 * dim);
    disco.rotation.y = t * 0.8;
    const spotK = building ? U.easeOut(seg(t, B + 0.04, B + 0.2)) : 0;
    spot.intensity = 190 * spotK;
    stageGlow.intensity = building ? 55 * (0.55 + 0.45 * count) : 0;
    // the sign: dark all night, flickers on when the countdown hits zero
    if (!revealed) { signMat.map = signOff; signMat.color.setScalar(0.8); }
    else {
      const ts = t - R;
      const fl = ts < 0.06 ? 1 : ts < 0.12 ? 0 : ts < 0.18 ? 1 : ts < 0.23 ? 0.25 : 1;
      signMat.map = fl > 0.5 ? signOn : signOff;
      signMat.color.setScalar(fl > 0.5 ? 2.0 + 0.5 * pulse + 0.5 * Math.exp(-ts * 2.5) : 0.8);
    }
    for (let i = 0; i < bulbs.length; i++) { cc.copy(base[i]).multiplyScalar(2.4 * (0.75 + 0.25 * Math.sin(t * 3 + i * 1.3)) * (0.25 + 0.75 * dim)); bulbMesh.setColorAt(i, cc); }
    bulbMesh.instanceColor.needsUpdate = true;
    // confetti
    conf.material.opacity = 0.2 + 0.8 * dim;
    const arr = cgeo.attributes.position.array;
    for (let i = 0; i < NC; i++) {
      const b = i * 4, ph = cbase[b + 3] * 6.28;
      arr[i * 3] = cbase[b] + Math.sin(t * 1.7 + ph) * 0.5;
      arr[i * 3 + 1] = ((cbase[b + 1] - (t - TL.dropTime) * (1.3 + cbase[b + 3])) % 15 + 15) % 15;
      arr[i * 3 + 2] = cbase[b + 2] + Math.cos(t * 1.3 + ph) * 0.4;
    }
    cgeo.attributes.position.needsUpdate = true;
    if (revealed) {
      burst.visible = true;
      const dt = t - R, sx = (1 - Math.exp(-1.9 * dt)) / 1.9;
      const ba = bgeo.attributes.position.array;
      bdat.forEach(([x0, y0, z0, vx, vy, vz, ph], i) => {
        ba[i * 3] = x0 + vx * sx + Math.sin(t * 2 + ph * 6) * 0.3 * dt;
        ba[i * 3 + 1] = Math.max(0.05, y0 + vy * sx - 1.6 * dt);
        ba[i * 3 + 2] = z0 + vz * sx;
      });
      bgeo.attributes.position.needsUpdate = true;
    } else burst.visible = false;
  }

  return { scene, update };
}

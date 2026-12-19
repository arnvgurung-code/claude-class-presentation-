// Plot v4 "every excuse you say comes true": props and staging layered on the sunny town,
// plus a small moon set. Everything is a pure function of time and the shot's mode.
import * as THREE from 'three';
import * as U from './lib.js';
import { rbox, makeCharacter, resetPose, idle, walk } from './characters.js';
import { buildTownDay, makeHero } from './story.js';

const { seg, lerp, easeOut, easeOutBack, easeInOut } = U;
const pl = (c, o) => U.plastic(c, o);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
const shadowed = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

export function makeEnvelope() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(rbox(1.5, 1.0, 0.06, 0.03), new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffd36b', emissiveIntensity: 0.5, roughness: 0.6 }));
  const flap = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.55, 3), pl('#f4e2b8')); flap.rotation.set(Math.PI / 2, 0, Math.PI); flap.scale.set(1, 1, 0.08); flap.position.set(0, 0.22, 0.05);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 16), basic('#c8102e')); seal.rotation.x = Math.PI / 2; seal.position.set(0, 0.0, 0.08);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: U.softDotTexture('rgba(255,225,140,1)', 'rgba(255,200,90,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(2.2, 1.7, 1); glow.material.opacity = 0.7;
  g.add(glow, body, flap, seal);
  return g;
}
function salonChair() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.25, 24), pl('#c9ced6', { metal: 0.6 })); base.position.y = 0.12;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 12), pl('#c9ced6', { metal: 0.6 })); pole.position.y = 0.9;
  const seat = new THREE.Mesh(rbox(2.0, 0.6, 1.9, 0.2), pl('#d62839')); seat.position.y = 1.8;
  const back = new THREE.Mesh(rbox(2.0, 2.2, 0.5, 0.2), pl('#d62839')); back.position.set(0, 3.0, -0.75);
  const dryer = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), pl('#f2c6de')); dryer.position.set(0, 4.6, -0.3); dryer.rotation.x = 0.35;
  g.add(base, pole, seat, back, dryer); return shadowed(g);
}
function ambulance() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(rbox(5, 4.6, 8, 0.4), pl('#f7f7f7')); box.position.set(0, 3.0, -1);
  const cab = new THREE.Mesh(rbox(4.8, 3.4, 3, 0.4), pl('#f7f7f7')); cab.position.set(0, 2.4, 4.3);
  const glass = new THREE.Mesh(rbox(4.2, 1.4, 0.1, 0.1), basic('#2d3e57')); glass.position.set(0, 3.2, 5.85);
  const stripe = new THREE.Mesh(rbox(5.05, 0.5, 11, 0.1), pl('#d62839')); stripe.position.set(0, 2.2, 0.8);
  const cross = new THREE.Group();
  for (const [w, h] of [[1.8, 0.6], [0.6, 1.8]]) { const c = new THREE.Mesh(rbox(0.05, h, w, 0.02), basic('#d62839')); cross.add(c); }
  cross.position.set(2.55, 3.6, -1.5);
  const sirenR = new THREE.Mesh(rbox(0.8, 0.4, 0.6, 0.1), basic('#ff2a2a')); sirenR.position.set(-0.8, 4.3, 4.3);
  const sirenB = new THREE.Mesh(rbox(0.8, 0.4, 0.6, 0.1), basic('#2a6bff')); sirenB.position.set(0.8, 4.3, 4.3);
  for (const [x, z] of [[-2.4, 3.8], [2.4, 3.8], [-2.4, -3.2], [2.4, -3.2]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.6, 18), pl('#1b1b1b')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.9, z); g.add(w); }
  g.add(box, cab, glass, stripe, cross, sirenR, sirenB); shadowed(g);
  return { g, sirenR, sirenB };
}
function coffin() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(rbox(2.6, 1.2, 6.2, 0.15), pl('#6b3f22', { rough: 0.6 })); b.position.y = 0.6;
  const lining = new THREE.Mesh(rbox(2.2, 0.1, 5.8, 0.05), pl('#f2f2f2')); lining.position.y = 1.16;
  const lid = new THREE.Mesh(rbox(2.7, 0.25, 6.3, 0.12), pl('#7d4a28')); lid.position.set(-2.3, 0.6, 0); lid.rotation.z = 1.2;
  g.add(b, lining, lid); return shadowed(g);
}
function burger() {
  const g = new THREE.Group();
  const L = [['#e2a24c', 0.9, 3.0], ['#3c7a2e', 0.18, 3.2], ['#c0392b', 0.25, 3.0], ['#5a3420', 0.7, 3.1], ['#f1c40f', 0.12, 3.25], ['#e2a24c', 0.6, 3.0]];
  let y = 0;
  for (const [c, h, r] of L) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), pl(c)); m.position.y = y + h / 2; y += h; g.add(m); }
  const top = new THREE.Mesh(new THREE.SphereGeometry(3.0, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), pl('#e2a24c')); top.scale.y = 0.55; top.position.y = y; g.add(top);
  return shadowed(g);
}
const HERO = [-1.5, 0, -20];

export function buildV4Town() {
  const T = buildTownDay(), { scene } = T, { hero, jake, gran, crowd, watch } = T.cast;
  const env = makeEnvelope(); scene.add(env);
  const chair = salonChair(); scene.add(chair);
  const stylist = makeCharacter({ skin: '#f1c9a5', shirt: '#e84393', torso: 'plain', accent: '#ffffff', pants: '#22222a', shoes: '#f2f2f2', face: 'grin', hair: '#c9a15a' }); shadowed(stylist.root); scene.add(stylist.root);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.08, 20), pl('#c9ced6', { metal: 0.6 })); tray.position.set(0.3, -2.0, 0.9); stylist.armR.add(tray);
  const amb = ambulance(); scene.add(amb.g);
  const box = coffin(); scene.add(box);
  const bun = burger(); scene.add(bun);
  const woman = makeCharacter({ skin: '#8d5a3b', shirt: '#f1c40f', torso: 'plain', accent: '#ffffff', pants: '#3b5b8c', shoes: '#f2f2f2', face: 'wow', hair: '#0d0b0a' }); shadowed(woman.root); scene.add(woman.root);
  const man = makeCharacter({ skin: '#f1c9a5', shirt: '#2c3e50', torso: 'jacket', accent: '#ffffff', pants: '#22222a', shoes: '#111111', face: 'wow', hair: '#3b2a1a' }); shadowed(man.root); scene.add(man.root);
  const paperMat = pl('#ffffff', { rough: 0.9 }), papers = [];
  const pr = U.mulberry32(5);
  for (let i = 0; i < 90; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 1.2), paperMat); p.castShadow = true; scene.add(p); papers.push({ p, x: (pr() - 0.5) * 4, z: (pr() - 0.5) * 4, h: 6 + pr() * 14, d: pr() * 0.5, r: pr() * 6, s: (pr() - 0.5) * 8 }); }
  const trumpets = watch.map((c) => { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 14, 1, true), pl('#f1c40f', { metal: 0.7 })); tr.rotation.x = Math.PI / 2; tr.position.set(0, -1.9, 0.9); c.armR.add(tr); tr.visible = false; return tr; });
  const P = (o, x, z, ry) => { o.root.position.set(x, 0, z); o.root.rotation.set(0, ry, 0); };
  const face = (o, x, z) => Math.atan2(x - o.root.position.x, z - o.root.position.z);

  function update(t, shot) {
    T.update(t, shot);
    const m = shot.mode, u = shot.u || 0, t0 = shot.t0 || 0, o = shot.opt || {};
    for (const c of [stylist, woman, man]) { resetPose(c); c.root.position.set(0, -60, 0); }
    env.visible = false; chair.visible = false; amb.g.visible = false; box.visible = false; bun.visible = false;
    papers.forEach((q) => { q.p.visible = false; }); trumpets.forEach((tr) => { tr.visible = false; });
    env.rotation.set(0, 0, 0); env.scale.setScalar(1);
    if (shot.cam) crowd.forEach((p2) => { if (p2.c.root.position.distanceTo(shot.cam) < 13) p2.c.root.visible = false; });
    crowd.forEach((p2) => { p2.c.root.visible = false; });   // no background walkers: one clear action per shot
    if (!['v4hook', 'v4stare', 'v4env'].includes(m)) { crowd.forEach((p2) => { p2.c.root.visible = false; }); if (m !== 'v4dead') watch.forEach((c) => { c.root.position.y = -60; }); }
    const heroAt = () => { P(hero, HERO[0], HERO[2], 0.25); idle(hero, t, 0.6); };
    const envAt = (x, y, z, ry = 0) => { env.visible = true; env.position.set(x, y + 0.08 * Math.sin(t * 4), z); env.rotation.y = ry + 0.15 * Math.sin(t * 2); };

    if (m === 'v4hook') {              // 0-1: "I'M DROWNING IN WORK!" -> paper avalanche
      P(man, 3.2, -9, 0.4); man.setFace(t < o.crash ? 'wow' : 'sad'); man.armL.rotation.x = man.armR.rotation.x = -2.8;
      papers.forEach((q, i) => {
        const k = seg(t, o.crash - 0.35 + q.d * 0.7, o.crash + q.d * 0.7 + 0.35);
        q.p.visible = true;
        const y = Math.max(0.05 + (i % 30) * 0.07, lerp(q.h, 0.05 + (i % 30) * 0.07, k * k));
        q.p.position.set(3.2 + q.x * (0.3 + 0.7 * k), y, -9 + q.z * (0.3 + 0.7 * k)); q.p.rotation.set(q.r * (1 - k), q.s * t * (1 - k), q.r * 0.3);
      });
      if (t > o.crash + 0.4) man.root.position.y = -2.2 * seg(t, o.crash + 0.4, o.crash + 0.8);
    }
    if (m === 'v4stare') {             // "I'm starving!" -> giant burger; the whole town turns to stare at him
      P(woman, -6.0, -28, 0.4); woman.armL.rotation.x = woman.armR.rotation.x = -2.6;
      bun.visible = true; const k = seg(t, o.crash - 0.45, o.crash); bun.position.set(-6.0, lerp(40, 0, k * k), -28.5); bun.rotation.y = t * 0.6;
      if (t > o.crash) { woman.root.position.y = -60; bun.scale.set(1 + 0.25 * Math.exp(-(t - o.crash) * 9), 1 - 0.2 * Math.exp(-(t - o.crash) * 9), 1 + 0.25 * Math.exp(-(t - o.crash) * 9)); } else bun.scale.setScalar(1);
      heroAt(); hero.setFace(t > o.stare ? 'smirk' : 'deadpan');
      if (t > o.stare) crowd.concat(watch.map((c) => ({ c }))).forEach((p2, i) => {
        const c = p2.c; if (!c.root.visible) return; resetPose(c);
        const k2 = easeOutBack(seg(t, o.stare + (i % 6) * 0.025, o.stare + 0.22 + (i % 6) * 0.025));
        const want = face(c, HERO[0], HERO[2]); c.root.rotation.y = lerp(c.root.rotation.y, want, k2); c.setFace('wow');
        if (i >= crowd.length) { const a = (i - crowd.length) / watch.length * Math.PI - Math.PI / 2; const j = i - crowd.length, d = 4.5 + Math.floor(j / 5) * 3.2, w = (j % 5 - 2) * 2.0 + (Math.floor(j / 5) % 2) * 1.0; c.root.position.set(HERO[0] - 0.55 * d + 0.84 * w, 0, HERO[2] - 0.84 * d - 0.55 * w); c.root.rotation.y = face(c, HERO[0], HERO[2]); }
      });
    }
    if (m === 'v4env') {               // Jake walks up with the glowing envelope: "Tonight. You in?"
      heroAt(); hero.setFace(t > o.ask ? 'wow' : 'deadpan');
      const k = easeOut(seg(u, 0, 0.45)); P(jake, lerp(HERO[0] + 9, HERO[0] + 2.4, k), lerp(HERO[2] + 6, HERO[2] + 0.6, k), -Math.PI / 2 + 0.25);
      if (k < 1) walk(jake, t * 8, 1 - k); else idle(jake, t, 0.5);
      jake.setFace('grin'); jake.armR.rotation.x = -1.3;
      const jp = jake.root.position;
      envAt(jp.x - 1.1, 3.9, jp.z + 0.9, -Math.PI / 2 + 0.6);
    }
    if (m === 'v4hair') {              // "I'm washing my hair." -> a salon chair crashes in. He stuffs the envelope in; it's on the stylist's tray.
      heroAt(); hero.setFace(t < o.crash ? 'smirk' : 'wow');
      if (hero.acc.hair) hero.acc.hair.position.y = 2.2 * easeOutBack(seg(t, o.crash, o.crash + 0.35));
      chair.visible = true; const k = seg(t, o.crash - 0.4, o.crash); chair.position.set(HERO[0] + 2.8, lerp(30, 0, k * k), HERO[2] - 1.0); chair.rotation.y = -0.6;
      chair.scale.setScalar(1 + 0.2 * Math.exp(-Math.max(0, t - o.crash) * 10) * (t > o.crash ? 1 : 0));
      P(stylist, HERO[0] + 5.6, HERO[2] - 1.2, -1.1); stylist.root.position.y = t < o.crash ? -60 : 0; stylist.armR.rotation.x = -1.4; stylist.setFace('grin');
      if (t < o.stuff) { envAt(HERO[0] + 0.9, 2.4, HERO[2] + 0.8); hero.armR.rotation.x = -1.0; }
      else if (t < o.back) { const kk = seg(t, o.stuff, o.stuff + 0.3); envAt(lerp(HERO[0] + 0.9, HERO[0] + 2.8, kk), lerp(2.4, 2.0, kk), lerp(HERO[2] + 0.8, HERO[2] - 1, kk)); env.scale.setScalar(1 - 0.8 * kk); hero.armR.rotation.x = -1.4; }
      else { const p = new THREE.Vector3(); tray.getWorldPosition(p); envAt(p.x, p.y + 0.5 + 0.6 * easeOutBack(seg(t, o.back, o.back + 0.35)), p.z, -1.1); env.rotation.x = -1.2; }
    }
    if (m === 'v4gran') {              // "My grandma's sick." -> ambulance; grandma jumps out doing push-ups, hands it back
      heroAt(); hero.setFace('deadpan');
      amb.g.visible = true; const k = easeOut(seg(t, t0, o.stop)); amb.g.position.set(HERO[0] + 5.5, 0, lerp(HERO[2] - 70, HERO[2] - 4, k)); amb.g.rotation.y = 0;
      const fl = Math.floor(t * 6) % 2; amb.sirenR.material.color.set(fl ? '#ff2a2a' : '#5a0a0a'); amb.sirenB.material.color.set(fl ? '#1a2a5a' : '#2a6bff');
      if (t > o.stop) {
        if (t < o.hand) {
          const bob = 0.5 + 0.5 * Math.sin(t * 11);
          gran.root.position.set(HERO[0] + 2.6, 0.3 + 0.5 * bob, HERO[2] + 3.2); gran.root.rotation.set(Math.PI / 2 - 0.25 - 0.18 * bob, -Math.PI / 2, 0, 'YXZ'); gran.neck.rotation.x = -0.9;
          gran.armL.rotation.x = gran.armR.rotation.x = -Math.PI / 2 - 0.2 + 0.25 * bob; gran.setFace('grin');
        } else {
          gran.root.rotation.set(0, 0, 0); P(gran, HERO[0] + 2.2, HERO[2] + 0.2, -Math.PI / 2 + 0.2); gran.setFace('grin'); gran.armR.rotation.x = -1.4;
          envAt(HERO[0] + 1.3, 2.8, HERO[2] + 0.9, -Math.PI / 2);
        }
      }
    }
    if (m === 'v4dead') {              // "I'm dead." -> coffin, a full funeral band; the envelope on his chest
      box.visible = true; box.position.set(HERO[0], 0, HERO[2]); box.rotation.y = 0;
      hero.root.position.set(HERO[0], 1.6, HERO[2] + 0.5); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.armL.rotation.z = 0.15; hero.armR.rotation.z = -0.15; hero.setFace('deadpan');
      envAt(HERO[0], 3.0, HERO[2] - 0.6); env.rotation.x = -Math.PI / 2;
      watch.forEach((c, i) => {
        resetPose(c); const kk = seg(u, i * 0.05, 0.9 + i * 0.05); const side = i % 2 ? 1 : -1;
        P(c, HERO[0] + side * (3 + (i % 3) * 1.3), lerp(HERO[2] - 18, HERO[2] + 12, kk) - i * 1.5, 0); walk(c, t * 4 + i, 0.6);
        c.setFace(i % 3 ? 'sad' : 'wow'); c.armR.rotation.x = -1.5; trumpets[i].visible = true; c.root.visible = true;
      });
    } else hero.root.rotation.x = 0;
    if (m === 'v4out') {               // dusk, empty street, he sits on the curb with it
      P(hero, -6.0, HERO[2], Math.PI / 2 - 0.4); hero.body.position.y -= 0.9; hero.legL.rotation.x = hero.legR.rotation.x = -1.4; hero.setFace('sad');
      hero.armR.rotation.x = -0.9; envAt(-4.9, 2.0, HERO[2] + 0.9, Math.PI / 2);
    }
    if (m === 'v4letter') {            // "Fine. I have plans." He tears it open. Jake leans in.
      P(hero, -6.0, HERO[2], Math.PI / 2 - 0.4); hero.setFace(t > o.read ? 'wow' : 'deadpan'); hero.armL.rotation.x = hero.armR.rotation.x = -1.2;
      envAt(-4.7, 3.0, HERO[2] + 0.8, Math.PI / 2); env.scale.setScalar(1 + 0.5 * seg(t, o.read - 0.5, o.read));
      if (t > o.jake) { P(jake, -3.4, HERO[2] - 1.6, -Math.PI / 2 - 0.6); jake.setFace('grin'); idle(jake, t, 0.4); }
    }
  }
  return { scene, update, look: T.look };
}

// THE MOON: "I'm on the moon." The envelope is already there, stuck to the flag.
export function buildMoon() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#04050c');
  scene.add(new THREE.HemisphereLight('#c9d4ff', '#202020', 0.6));
  const sun = new THREE.DirectionalLight('#ffffff', 3.2); sun.position.set(30, 40, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -25; sc.right = 25; sc.top = 25; sc.bottom = -25; scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 1, 1), pl('#9a9a9e', { rough: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const r = U.mulberry32(3);
  for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(1 + r() * 3, 0.35, 8, 24), pl('#86868a', { rough: 1 })); c.rotation.x = -Math.PI / 2; c.scale.z = 0.5; c.position.set((r() - 0.5) * 80, 0, -r() * 80 + 10); c.receiveShadow = true; scene.add(c); }
  const sp = []; for (let i = 0; i < 700; i++) { const a = r() * Math.PI * 2, b = r() * 1.4; sp.push(300 * Math.cos(a) * Math.cos(b), 300 * Math.sin(b) + 5, 300 * Math.sin(a) * Math.cos(b)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, sizeAttenuation: false })));
  const earth = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 20), new THREE.MeshStandardMaterial({ color: '#2f6fd6', emissive: '#123', roughness: 0.7 })); earth.position.set(-40, 45, -120); scene.add(earth);
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(4 + r() * 3, 12, 8), pl('#3c9a3c')); l.scale.z = 0.3; const a = r() * 6; l.position.set(-40 + 12 * Math.cos(a), 45 + 10 * Math.sin(a), -108); scene.add(l); }
  const hero = makeHero(); shadowed(hero.root); scene.add(hero.root);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2 })); helmet.position.set(0, 0.9, 0); hero.neck.add(helmet);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7, 8), pl('#d9d9d9', { metal: 0.6 })); pole.position.set(2.6, 3.5, -1.5); scene.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), pl('#ffffff')); flag.position.set(4.3, 6.0, -1.5); scene.add(flag);
  const env = makeEnvelope(); env.position.set(4.3, 6.0, -1.38); scene.add(env);
  function update(t, shot) {
    const u = shot.u || 0;
    resetPose(hero); hero.root.position.set(-0.8, 0.9 * Math.abs(Math.sin(t * 2.2)) * (1 - seg(u, 0.35, 0.5)), 0); hero.root.rotation.y = 0.2 + 0.9 * easeOutBack(seg(u, 0.45, 0.6));
    hero.setFace(u > 0.5 ? 'wow' : 'smirk'); hero.armL.rotation.x = hero.armR.rotation.x = u < 0.45 ? -0.6 : -2.6;
    env.position.y = 6.0 + 0.1 * Math.sin(t * 3); env.rotation.z = 0.08 * Math.sin(t * 2);
    flag.rotation.y = 0.1 * Math.sin(t * 1.3);
  }
  return { scene, update, look: [1.0, 0.6, 0.5, 0.8] };
}

// The hill town on a clear December night (no snow: it never snows here).
// Houses with tin roofs and black water tanks, fairy lights and paper star
// lanterns, hills full of lights, the venue (sign dark until the reveal), and
// the power cut that runs down the hill and blacks it all out.
import * as THREE from 'three';
import * as U from './lib.js';
import { rbox, makeCharacter, resetPose, walk, dance, idle } from './characters.js';
import { nightSky, hills, pine, starLantern, powerAt, asphalt, concrete } from './env.js';

const { clamp, lerp, seg, easeOut, mulberry32 } = U;

function windowTexture(tube = false) {
  return U.canvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.42, 6, w / 2, h / 2, w * 0.75);
    if (tube) { gr.addColorStop(0, '#f6fbff'); gr.addColorStop(0.6, '#d2e4ff'); gr.addColorStop(1, '#8fb0e0'); }
    else { gr.addColorStop(0, '#fff1c9'); gr.addColorStop(0.5, '#ffc46b'); gr.addColorStop(1, '#d9792e'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = tube ? 'rgba(50,80,140,0.35)' : 'rgba(160,40,50,0.38)'; g.fillRect(0, 0, w * 0.27, h);
    g.fillStyle = '#1d2724';
    for (let x = 18; x < w; x += 23) g.fillRect(x - 2, 0, 4, h);
    g.fillRect(0, h * 0.5 - 2, w, 4);
    g.lineWidth = 13; g.strokeStyle = '#1d2724'; g.strokeRect(0, 0, w, h);
  });
}

function tinTexture(col) {
  return U.canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      const gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.2)'); gr.addColorStop(1, 'rgba(255,255,255,0.18)');
      g.fillStyle = gr; g.fillRect(x, 0, 16, h);
    }
    const r = mulberry32(col.length * 7 + col.charCodeAt(2));
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(95,45,20,0.22)'; g.fillRect(r() * w, r() * h, 4 + r() * 22, 3 + r() * 9); }
  }, { repeat: [3, 1] });
}

function brickTexture() {
  return U.canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#2b1d22'; g.fillRect(0, 0, w, h);
    const rnd = mulberry32(3);
    const bh = 32, bw = 64;
    for (let r = 0; r < h / bh; r++) {
      const off = (r % 2) * bw / 2;
      for (let c = -1; c < w / bw + 1; c++) {
        const v = 0.85 + rnd() * 0.3;
        g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(48 * v)},${Math.round(50 * v)})`;
        g.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }
  }, { repeat: [6, 3] });
}

function poolTexture() {
  return U.canvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

export function signTexture(text, on) {
  return U.canvasTexture(2048, 320, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = on ? '#12060d' : '#100c12'; g.fillRect(0, 0, w, h);
    g.font = '190px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 190;
    while (g.measureText(text).width > w - 140 && size > 60) { size -= 6; g.font = `${size}px "Lilita One"`; }
    g.lineJoin = 'round';
    if (on) {
      g.shadowColor = '#ff2d7a'; g.shadowBlur = 40;
      g.lineWidth = 16; g.strokeStyle = '#ff3d8b'; g.strokeText(text, w / 2, h / 2 + 6);
      g.shadowBlur = 0;
      g.lineWidth = 6; g.strokeStyle = '#ffe3f0'; g.strokeText(text, w / 2, h / 2 + 6);
      g.fillStyle = 'rgba(255,61,139,0.25)'; g.fillText(text, w / 2, h / 2 + 6);
    } else {
      g.lineWidth = 14; g.strokeStyle = '#141015'; g.strokeText(text, w / 2, h / 2 + 6);
    }
    g.lineWidth = 8; g.strokeStyle = on ? '#ffd23f' : '#161214';
    g.strokeRect(14, 14, w - 28, h - 28);
  });
}

// Portrait-friendly stacked neon: "THE" small on top, then one word per line.
export function signTextureStacked(text, on) {
  const words = text.trim().split(/\s+/);
  const lines = words.length >= 3 ? [words[0], words.slice(1, -1).join(' '), words[words.length - 1]] : words;
  return U.canvasTexture(1024, 600, (g, w, h) => {
    g.fillStyle = on ? '#12060d' : '#100c12'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const big = lines.length === 3 ? lines.slice(1) : lines;
    let size = 210; g.font = `${size}px "Lilita One"`;
    while (Math.max(...big.map((l) => g.measureText(l).width)) > w - 150 && size > 60) { size -= 6; g.font = `${size}px "Lilita One"`; }
    const rows = lines.length === 3
      ? [[lines[0], Math.round(size * 0.5), 112, true], [lines[1], size, 290, false], [lines[2], size, 470, false]]
      : lines.map((l, i) => [l, size, h / 2 + (i - (lines.length - 1) / 2) * size * 1.05, false]);
    for (const [l, sz, y, gold] of rows) {
      g.font = `${sz}px "Lilita One"`;
      if (on) {
        g.shadowColor = gold ? '#ffb000' : '#ff2d7a'; g.shadowBlur = 36;
        g.lineWidth = gold ? 11 : 15; g.strokeStyle = gold ? '#ffc43d' : '#ff3d8b'; g.strokeText(l, w / 2, y);
        g.shadowBlur = 0;
        g.lineWidth = gold ? 4 : 6; g.strokeStyle = gold ? '#fff4cc' : '#ffe3f0'; g.strokeText(l, w / 2, y);
        g.fillStyle = gold ? 'rgba(255,196,61,0.22)' : 'rgba(255,61,139,0.25)'; g.fillText(l, w / 2, y);
      }
      // off: no tubes at all, so the name can't be read before the reveal
    }
    g.lineWidth = 8; g.strokeStyle = on ? '#ffd23f' : '#161214';
    g.strokeRect(14, 14, w - 28, h - 28);
  });
}

function addBulbs(list, pts, colors, phase0 = 0, tag = 0) {
  pts.forEach((p, i) => list.push({ p: p.clone(), c: colors[(i + phase0) % colors.length], tag }));
}

// ---------- houses ----------
const LANTERNS = ['#ff3d3d', '#ffd23f', '#fff2d6', '#ff5fb0', '#ff8a3d'];
function makeHouse(o, bulbs, reg) {
  const g = new THREE.Group();
  const { w, h, d, wall } = o;
  const wallM = U.plastic(wall, { rough: 0.78 });
  const body = new THREE.Mesh(rbox(w, h, d, 0.1), wallM); body.position.y = h / 2;
  const plinth = new THREE.Mesh(rbox(w + 0.2, 0.7, d + 0.2, 0.06), U.plastic('#57524c', { rough: 0.85 })); plinth.position.y = 0.35;
  g.add(body, plinth);
  const winM = new THREE.MeshBasicMaterial({ map: o.tube ? o.tubeTex : o.winTex });
  const k = o.lit ? 1.55 : 0.1;
  const floors = h > 8 ? 2 : 1;
  for (let f = 0; f < floors; f++) {
    const y = floors === 1 ? h * 0.5 : 2.6 + f * (h - 4.2);
    for (const sx of [-1, 1]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), winM); win.position.set(sx * w * 0.28, y, d / 2 + 0.03); g.add(win);
      const sill = new THREE.Mesh(rbox(2.0, 0.16, 0.3, 0.04), U.plastic('#e8e2d6', { rough: 0.8 })); sill.position.set(sx * w * 0.28, y - 1.05, d / 2 + 0.12); g.add(sill);
      const side = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), winM); side.position.set(sx * (w / 2 + 0.03), y, d * 0.1); side.rotation.y = sx * Math.PI / 2; g.add(side);
    }
  }
  reg.push({ mat: winM, base: new THREE.Color(k, k, k), local: new THREE.Vector3(0, h * 0.5, d / 2), g });
  const edge = [];
  if (o.flat) {
    // flat roof: parapet, black water tank on a stand
    const pm = U.plastic(wall, { rough: 0.8 });
    for (const [px, pz, pw, pd] of [[0, d / 2 - 0.12, w, 0.24], [0, -d / 2 + 0.12, w, 0.24], [w / 2 - 0.12, 0, 0.24, d], [-w / 2 + 0.12, 0, 0.24, d]]) {
      const p = new THREE.Mesh(rbox(pw, 0.8, pd, 0.04), pm); p.position.set(px, h + 0.4, pz); g.add(p);
    }
    const stand = new THREE.Mesh(rbox(2.1, 0.5, 2.1, 0.05), U.plastic('#6d6862', { rough: 0.9 })); stand.position.set(w * 0.2, h + 0.25, -d * 0.15);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.8, 18), U.plastic('#121316', { rough: 0.55 })); tank.position.set(w * 0.2, h + 1.4, -d * 0.15);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 12), U.plastic('#121316', { rough: 0.5 })); lid.position.set(w * 0.2, h + 2.38, -d * 0.15);
    g.add(stand, tank, lid);
    edge.push(new THREE.Vector3(-w / 2 + 0.1, h + 0.75, d / 2 + 0.05), new THREE.Vector3(w / 2 - 0.1, h + 0.75, d / 2 + 0.05));
  } else {
    // gabled tin roof
    const rh = w * 0.36;
    const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rh); tri.closePath();
    const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }), wallM); gable.position.set(0, h, -d / 2);
    g.add(gable);
    const a = Math.atan2(rh, w / 2), over = 0.75, L = (w / 2 + over) / Math.cos(a);
    const roofM = new THREE.MeshStandardMaterial({ map: o.tin, roughness: 0.5, metalness: 0.35 });
    for (const s of [-1, 1]) {
      const slab = new THREE.Mesh(rbox(L, 0.2, d + 1.2, 0.04), roofM);
      slab.position.set(s * (L / 2) * Math.cos(a), h + rh - (L / 2) * Math.sin(a) + 0.16, 0); slab.rotation.z = -s * a;
      g.add(slab);
    }
    const att = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), winM); att.position.set(0, h + rh * 0.36, d / 2 + 0.03); g.add(att);
    const zf = d / 2 + 0.62;
    const eL = new THREE.Vector3(-(w / 2 + over) + 0.15, h + 0.06, zf), top = new THREE.Vector3(0, h + rh + 0.3, zf), eR = new THREE.Vector3(w / 2 + over - 0.15, h + 0.06, zf);
    edge.push(eL, top, eR);
  }
  const door = new THREE.Mesh(rbox(1.7, 3.0, 0.2, 0.05), U.plastic(o.door || '#5a3a24', { rough: 0.6 })); door.position.set(0, 1.5, d / 2 + 0.05);
  const lampM = new THREE.MeshBasicMaterial({ color: '#ffcf8a' });
  const doorLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampM); doorLamp.position.set(1.25, 3.3, d / 2 + 0.25);
  g.add(door, doorLamp);
  reg.push({ mat: lampM, base: new THREE.Color('#ffcf8a').multiplyScalar(4), local: doorLamp.position.clone(), g });
  if (o.lantern) {
    const lan = starLantern(o.lantern, 0.5); lan.position.set(-1.6, 4.0, d / 2 + 0.55); g.add(lan);
    reg.push({ mat: lan.userData.mat, base: lan.userData.base.clone(), local: lan.position.clone(), g });
  }
  g.position.set(o.x, 0, o.z); g.rotation.y = o.ry || 0;
  g.updateMatrixWorld(true);
  if (o.lights) {
    let pts = [];
    if (edge.length === 2) pts = U.wirePoints(edge[0], edge[1], Math.round(w / 0.5), 0.25);
    else { const n = Math.max(6, Math.round(w * 0.9)); pts = [...U.wirePoints(edge[0], edge[1], n, 0.1), ...U.wirePoints(edge[1], edge[2], n, 0.1).slice(1)]; }
    addBulbs(bulbs, pts.map((p) => g.localToWorld(p)), o.palette || U.XMAS, o.seed || 0);
  }
  g.traverse((m) => { if (m.isMesh && !(m.material && m.material.isMeshBasicMaterial)) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

function makeLamp(x, z, reg) {
  const g = new THREE.Group();
  const iron = U.plastic('#1d212b', { rough: 0.4, metal: 0.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.7, 12), iron); base.position.y = 0.35;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 6.6, 10), iron); pole.position.y = 3.6;
  const arm = new THREE.Mesh(rbox(1.6, 0.14, 0.14, 0.04), iron); arm.position.set(x > 0 ? -0.7 : 0.7, 7.0, 0);
  const head = new THREE.Mesh(rbox(0.9, 0.28, 0.5, 0.06), iron); head.position.set(x > 0 ? -1.4 : 1.4, 6.95, 0);
  const bm = new THREE.MeshBasicMaterial({ color: '#ffd59a' });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.36), bm); bulb.position.set(x > 0 ? -1.4 : 1.4, 6.79, 0);
  g.add(base, pole, arm, head, bulb);
  [base, pole, head].forEach((m) => { m.castShadow = true; });
  g.position.set(x, 0, z);
  reg.push({ mat: bm, base: new THREE.Color('#ffd59a').multiplyScalar(5.5), local: bulb.position.clone(), g });
  return g;
}

export function makeTree(bulbs, x = -13, z = -17) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 2.6, 10), U.plastic('#4a2e1c', { rough: 0.9 }));
  trunk.position.y = 1.3; g.add(trunk);
  const greenM = U.plastic('#174d31', { rough: 0.8 });
  for (const [r, hh, y] of [[5.4, 5.6, 4.6], [4.4, 5.0, 7.9], [3.4, 4.4, 10.8], [2.4, 3.6, 13.3], [1.4, 2.8, 15.4]]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 10), greenM); c.position.y = y; c.castShadow = true; c.receiveShadow = true; g.add(c);
  }
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.48 : 1.15, a = (i / 10) * Math.PI * 2 + Math.PI / 2; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? star.lineTo(px, py) : star.moveTo(px, py); }
  const st = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.3, bevelEnabled: false }), U.glow('#ffd24a', 5));
  st.position.set(0, 17.4, -0.15); g.add(st);
  const rnd = mulberry32(5);
  const ornM = ['#c8102e', '#f2c230', '#2f6bff', '#e8e8e8'].map((c) => U.plastic(c, { rough: 0.2, metal: 0.7 }));
  for (let i = 0; i < 36; i++) {
    const y = 3 + rnd() * 12.5, r = lerp(5.0, 0.8, (y - 3) / 13) * 0.92, a = rnd() * Math.PI * 2;
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), ornM[i % 4]); o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(o);
  }
  [['#c8102e', '#f2c230'], ['#1f8a3b', '#f4f4f4'], ['#2f6bff', '#f2c230'], ['#f4f4f4', '#c8102e'], ['#7a3fb0', '#ffd23f']].forEach(([c1, c2], i) => {
    const a = i * 1.25 + 0.4, r = 3.2 + (i % 2) * 0.7, s = 1.0 + (i % 3) * 0.35;
    const p = new THREE.Mesh(rbox(s, s * 0.8, s, 0.05), U.plastic(c1)); p.position.set(Math.cos(a) * r, s * 0.4, Math.sin(a) * r); p.rotation.y = a;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 0.82, s * 0.18), U.plastic(c2)); rib.position.copy(p.position); rib.rotation.y = a;
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(s * 0.18, s * 0.82, s * 1.02), U.plastic(c2)); rib2.position.copy(p.position); rib2.rotation.y = a;
    p.castShadow = true; g.add(p, rib, rib2);
  });
  g.position.set(x, 0, z);
  g.updateMatrixWorld(true);
  const pts = [];
  for (let k = 0; k < 150; k++) {
    const y = 2.6 + (k / 150) * 13.2, r = lerp(5.2, 0.9, (y - 2.6) / 13.2) * 0.9 + 0.12, a = k * 0.62;
    pts.push(g.localToWorld(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)));
  }
  addBulbs(bulbs, pts, ['#fff2d6', '#ffc43d', '#fff2d6', '#ff2d3d', '#fff2d6', '#2dff6a']);
  return g;
}

function makeVenue(cfg, bulbs) {
  const g = new THREE.Group();
  const W = 32, Hh = 13, D = 16, zf = -38;
  const brick = new THREE.MeshStandardMaterial({ map: brickTexture(), roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, D), brick); body.position.set(0, Hh / 2, zf - D / 2);
  body.receiveShadow = true; body.castShadow = true;
  const par = new THREE.Mesh(rbox(W + 0.8, 0.9, D + 0.8, 0.1), U.plastic('#241a1f', { rough: 0.8 })); par.position.set(0, Hh + 0.3, zf - D / 2);
  const base = new THREE.Mesh(rbox(W + 0.4, 0.9, D + 0.4, 0.08), U.plastic('#18131a', { rough: 0.8 })); base.position.set(0, 0.45, zf - D / 2);
  g.add(body, par, base);
  const windows = [];
  const silM = new THREE.MeshBasicMaterial({ color: '#05030a' });
  const frameM = U.plastic('#141016', { rough: 0.6 });
  [[-12, 4.4, 3.4, 3.8], [-5.4, 4.4, 2.6, 3.8], [5.4, 4.4, 2.6, 3.8], [12, 4.4, 3.4, 3.8], [-12, 10.2, 3.4, 3.0], [12, 10.2, 3.4, 3.0]].forEach(([x, y, w, h], i) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.2, 0.6) });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); glass.position.set(x, y, zf + 0.1);
    const fr = new THREE.Mesh(rbox(w + 0.5, h + 0.5, 0.3, 0.06), frameM); fr.position.set(x, y, zf - 0.08);
    g.add(fr, glass);
    const sils = [];
    if (y < 8) {
      for (let k = 0; k < 3; k++) {
        const s = new THREE.Group();
        const bod = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), silM); bod.position.y = 0.75;
        const hd = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), silM); hd.position.y = 1.85;
        const arm = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 1.0), silM); arm.position.set(0.55, 1.6, 0); arm.rotation.z = 0.4;
        s.add(bod, hd, arm);
        s.position.set(x - w / 2 + 0.7 + k * (w - 1.4) / 2, y - h / 2, zf + 0.12);
        g.add(s); sils.push(s);
      }
    }
    windows.push({ mat, sils, i, y });
  });
  const canopy = new THREE.Mesh(rbox(9.5, 0.4, 2.6, 0.06), U.plastic('#141016', { rough: 0.5 })); canopy.position.set(0, 6.5, zf + 1.2);
  const canopyM = new THREE.MeshBasicMaterial({ color: '#ffd9a0' });
  const canopyLight = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.08, 0.08), canopyM); canopyLight.position.set(0, 6.27, zf + 2.4);
  g.add(canopy, canopyLight);
  const frame = new THREE.Mesh(rbox(6.6, 6.4, 0.4, 0.06), U.plastic('#0e0b10', { rough: 0.6 })); frame.position.set(0, 3.2, zf + 0.02);
  const interior = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.75, 0.55) });
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.8), interior); inside.position.set(0, 2.9, zf + 0.06);
  g.add(frame, inside);
  const doorM = U.plastic('#2a1f33', { rough: 0.45 });
  const portM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 0.8) });
  const doors = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * 2.78, 0, zf + 0.32);
    const dm = new THREE.Mesh(rbox(2.72, 5.7, 0.24, 0.05), doorM); dm.position.set(-s * 1.36, 2.85, 0);
    const port = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), portM); port.position.set(-s * 1.36, 3.9, 0.13);
    const handle = new THREE.Mesh(rbox(0.12, 1.2, 0.12, 0.04), U.plastic('#d4af37', { rough: 0.25, metal: 0.9 })); handle.position.set(-s * 2.4, 2.8, 0.2);
    piv.add(dm, port, handle);
    dm.castShadow = true;
    g.add(piv); doors.push(piv);
  }
  const board = new THREE.Mesh(rbox(8.7, 5.3, 0.5, 0.08), U.plastic('#0d0a0e', { rough: 0.5 })); board.position.set(0, 9.9, zf + 0.2);
  const signOff = signTextureStacked(cfg.signText, false), signOn = signTextureStacked(cfg.signText, true);
  const signMat = new THREE.MeshBasicMaterial({ map: signOff, color: new THREE.Color(1, 1, 1) });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.8), signMat); sign.position.set(0, 9.9, zf + 0.47);
  g.add(board, sign);
  // fake volumetric beam out of the doorway
  const beamGeo = new THREE.BufferGeometry();
  const nz = zf + 0.4, fz = zf + 13;
  beamGeo.setAttribute('position', new THREE.Float32BufferAttribute([-2.7, 0.05, nz, 2.7, 0.05, nz, 2.7, 5.6, nz, -2.7, 5.6, nz, -7.5, 0.05, fz, 7.5, 0.05, fz, 5.0, 2.2, fz, -5.0, 2.2, fz], 3));
  beamGeo.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  beamGeo.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]);
  const beamMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(0, 0, 0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  g.add(new THREE.Mesh(beamGeo, beamMat));
  // fairy lights: roofline, corners, canopy, around the sign, swags to the canopy (tag 1 = venue)
  const zl = zf + 0.55, VC = ['#ff2d3d', '#ffc43d', '#2dff6a', '#3d8bff', '#ff3dd1'];
  addBulbs(bulbs, [...U.wirePoints(new THREE.Vector3(-16, 12.9, zl), new THREE.Vector3(0, 12.9, zl), 30, 0.55), ...U.wirePoints(new THREE.Vector3(0, 12.9, zl), new THREE.Vector3(16, 12.9, zl), 30, 0.55)], VC, 0, 1);
  for (const x of [-16.1, 16.1]) addBulbs(bulbs, U.wirePoints(new THREE.Vector3(x, 12.8, zl), new THREE.Vector3(x, 0.8, zl), 20, 0), ['#fff2d6', '#ff2d3d'], 0, 1);
  addBulbs(bulbs, U.wirePoints(new THREE.Vector3(-4.7, 6.75, zf + 2.55), new THREE.Vector3(4.7, 6.75, zf + 2.55), 18, 0.12), ['#ffc43d', '#ff2d3d', '#fff2d6'], 0, 1);
  const sb = [[-4.6, 7.0], [4.6, 7.0], [4.6, 12.8], [-4.6, 12.8], [-4.6, 7.0]];
  for (let i = 0; i < 4; i++) addBulbs(bulbs, U.wirePoints(new THREE.Vector3(sb[i][0], sb[i][1], zf + 0.6), new THREE.Vector3(sb[i + 1][0], sb[i + 1][1], zf + 0.6), i % 2 ? 12 : 18, 0), ['#fff2d6', '#ffc43d'], i, 1);
  for (const sx of [-1, 1]) addBulbs(bulbs, U.wirePoints(new THREE.Vector3(sx * 15.5, 12.6, zl + 0.2), new THREE.Vector3(sx * 4.8, 6.9, zf + 2.5), 22, 1.1), VC, 2, 1);
  return { group: g, windows, doors, sign, signMat, signOff, signOn, interior, inside, beamMat, zf, canopyM };
}

// ---------- the town ----------
export function buildTown(cfg, TL) {
  const Bt = TL.beats, R = TL.revealTime, DUR = TL.duration;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(new THREE.Color('#121a31'), 0.0058);
  nightSky(scene);

  const hemi = new THREE.HemisphereLight('#5d74b8', '#1c2030', 1.05);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight('#aebfff', 1.3);
  moon.position.set(-30, 50, 25);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.04;
  moon.shadow.camera.near = 1; moon.shadow.camera.far = 160;
  scene.add(moon, moon.target);
  const setShadowFocus = (x, z, size) => {
    moon.target.position.set(x, 0, z);
    moon.position.set(x - 30, 50, z + 25);
    const c = moon.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.updateProjectionMatrix();
  };

  // ground: dry earth, an asphalt road, concrete footpaths, black-and-yellow curbs
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), U.plastic('#3b372f', { rough: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 140), new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 20); road.receiveShadow = true;
  road.material.map.repeat.set(2, 22);
  const lineM = U.plastic('#d9d4c4', { rough: 0.8 });
  for (let z = 85; z > -26; z -= 6) { const dsh = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.6), lineM); dsh.rotation.x = -Math.PI / 2; dsh.position.set(0, 0.035, z); scene.add(dsh); }
  const square = new THREE.Mesh(new THREE.PlaneGeometry(52, 34), new THREE.MeshStandardMaterial({ map: concrete('#6c6a64', [8, 6]), roughness: 0.9 })); square.rotation.x = -Math.PI / 2; square.position.set(0, 0.015, -21); square.receiveShadow = true;
  scene.add(ground, road, square);
  const pathM = new THREE.MeshStandardMaterial({ map: concrete('#7b776e', [1, 20]), roughness: 0.9 });
  const yel = U.plastic('#e3b21d', { rough: 0.7 }), blk = U.plastic('#18181c', { rough: 0.7 });
  for (const sx of [-1, 1]) {
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 110), pathM); fp.rotation.x = -Math.PI / 2; fp.position.set(sx * 7.7, 0.025, 31); fp.receiveShadow = true; scene.add(fp);
    let k = 0;
    for (let z = 86; z > -4; z -= 1.2) { const c = new THREE.Mesh(rbox(0.36, 0.34, 1.16, 0.04), k++ % 2 ? yel : blk); c.position.set(sx * 6.1, 0.17, z); c.receiveShadow = true; scene.add(c); }
  }

  const bulbs = [], reg = [];
  const winTex = windowTexture(false), tubeTex = windowTexture(true);
  const walls = ['#d98c8c', '#e3c46f', '#8fb5d9', '#e9e4d8', '#9ccfb0', '#c9774d', '#b39ddb', '#e5a36b'];
  const tins = ['#b0302b', '#2e6b46', '#2c5b8f', '#7a2a2a', '#5f6670'].map(tinTexture);
  const houseDefs = [];
  [62, 48, 34, 20, 6].forEach((z, i) => houseDefs.push({ x: -16.5, z, ry: Math.PI / 2, i }));
  [60, 46, 32, 18, 4].forEach((z, i) => houseDefs.push({ x: 16.5, z, ry: -Math.PI / 2, i: i + 5 }));
  [56, 41, 26, 11, -4].forEach((z, i) => houseDefs.push({ x: -31, z, ry: Math.PI / 2, i: i + 10, lights: i % 2 === 0 }));
  [54, 39, 24, 9, -6].forEach((z, i) => houseDefs.push({ x: 31, z, ry: -Math.PI / 2, i: i + 15, lights: i % 2 === 1 }));
  houseDefs.push({ x: -25, z: -16, ry: Math.PI / 2, i: 20 }, { x: -25, z: -29, ry: Math.PI / 2, i: 21 }, { x: 25, z: -15, ry: -Math.PI / 2, i: 22 }, { x: 25, z: -28, ry: -Math.PI / 2, i: 23 });
  houseDefs.push({ x: -8, z: 78, ry: Math.PI, i: 24 }, { x: 9, z: 80, ry: Math.PI, i: 25 });
  const rh = mulberry32(42);
  for (const hd of houseDefs) {
    const flat = rh() < 0.45;
    const w = 8 + rh() * 2.4, d = 8 + rh() * 2, h = flat ? 8.6 + rh() * 2.6 : 5.8 + rh() * 2.0;
    scene.add(makeHouse({ ...hd, w, h, d, flat, wall: walls[hd.i % walls.length], tin: tins[hd.i % tins.length], winTex, tubeTex, tube: rh() < 0.25, lit: rh() > 0.1, seed: hd.i, lights: hd.lights !== false, lantern: rh() < 0.7 ? LANTERNS[hd.i % LANTERNS.length] : null }, bulbs, reg));
  }

  const venue = makeVenue(cfg, bulbs);
  scene.add(venue.group);
  scene.add(makeTree(bulbs));
  const rp = mulberry32(8);
  for (let i = 0; i < 26; i++) {
    const sx = i % 2 ? 1 : -1, x = sx * (40 + rp() * 22), z = 70 - i * 4.4 + rp() * 3;
    const p = pine(8 + rp() * 7); p.position.set(x, 0, z); p.rotation.y = rp() * 6; scene.add(p);
  }
  for (const [x, z, h] of [[-21, -46, 13], [21, -47, 12], [-27, -40, 10], [28, -41, 11], [-35, -24, 12], [36, -22, 10]]) { const p = pine(h); p.position.set(x, 0, z); scene.add(p); }

  // hills all around, covered in lights (they go out first when the power cuts)
  const hillsBack = hills({ seed: 3 }); hillsBack.group.position.set(0, -6, -120); scene.add(hillsBack.group);
  const hillsL = hills({ seed: 7, width: 420, lights: 900 }); hillsL.group.position.set(-150, -6, 20); hillsL.group.rotation.y = Math.PI / 2; scene.add(hillsL.group);
  const hillsR = hills({ seed: 11, width: 420, lights: 900 }); hillsR.group.position.set(150, -6, 20); hillsR.group.rotation.y = -Math.PI / 2; scene.add(hillsR.group);

  for (const [x, z] of [[8.6, 58], [-8.6, 51], [8.6, 44], [-8.6, 37], [8.6, 30], [-8.6, 23], [8.6, 16], [-8.6, 9], [8.6, 2]]) scene.add(makeLamp(x, z, reg));
  const lampLights = [];
  for (const [x, z, I] of [[8.6, 44, 85], [-8.6, 37, 40], [8.6, 30, 30], [-8.6, 23, 30]]) {
    const L = new THREE.PointLight('#ffb978', I, 34, 1.8); L.position.set(x > 0 ? x - 1.4 : x + 1.4, 6.6, z); scene.add(L); lampLights.push({ L, I, z });
  }
  const poolTex = poolTexture();
  const pools = [];
  const addPool = (x, z, r, col, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: poolTex, color: new THREE.Color(col).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); scene.add(m); return m;
  };
  for (const [x, z] of [[8.6, 58], [-8.6, 51], [8.6, 44], [-8.6, 37], [8.6, 30], [-8.6, 23], [8.6, 16], [-8.6, 9], [8.6, 2]]) {
    const m = addPool(x > 0 ? x - 1.4 : x + 1.4, z, 5.5, '#ffb070', 0.3); pools.push({ m, base: m.material.color.clone(), z });
  }
  const doorPool = addPool(0, venue.zf + 4, 9, '#ff9d6a', 0.25);

  // when each light goes out: the cut starts on the far hills and runs down to the town
  const cutOf = (p) => Bt.cut0 + 0.92 * clamp((p.z + 300) / 400, 0, 1) + 0.03 * Math.sin(p.x * 0.37 + p.z * 0.11);
  const tmp = new THREE.Vector3();
  reg.forEach((L, i) => { L.g.updateMatrixWorld(true); L.tc = cutOf(L.g.localToWorld(tmp.copy(L.local))); L.salt = i * 0.31; });
  lampLights.forEach((L) => (L.tc = cutOf(tmp.set(0, 0, L.z))));
  pools.forEach((P) => (P.tc = cutOf(tmp.set(0, 0, P.z))));

  // bulbs: one instanced mesh
  const bulbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), bulbs.length);
  const bulbBase = [], bulbCut = new Float32Array(bulbs.length), bulbOn = new Float32Array(bulbs.length);
  const m4 = new THREE.Matrix4(), cc = new THREE.Color();
  const signC = new THREE.Vector3(0, 9.9, venue.zf);
  bulbs.forEach((b, i) => {
    m4.makeTranslation(b.p.x, b.p.y, b.p.z); bulbMesh.setMatrixAt(i, m4); cc.set(b.c); bulbBase.push(cc.clone()); bulbMesh.setColorAt(i, cc);
    bulbCut[i] = cutOf(b.p);
    // venue bulbs race on outward from the sign at the reveal
    bulbOn[i] = b.tag === 1 ? R + 0.05 + 0.5 * clamp(b.p.distanceTo(signC) / 17, 0, 1) : -1;
  });
  scene.add(bulbMesh);

  // ---------- the crowd heading out (opening shot) and at the doors (reveal) ----------
  const crowd = [];
  const shirts = ['#c0392b', '#2e7d4f', '#2c3e70', '#6c3fa0', '#e05a8a', '#1e1e24', '#e8dcc4', '#d4a017', '#1f8a8a', '#f0f0f0'];
  const pants = ['#3b5b8c', '#22222a', '#a08a62', '#6b6f7a', '#e6e6e6'];
  const skins = ['#f1c9a5', '#e0ac7e', '#c48a5c', '#8d5a3b', '#d9a27a', '#b07a52'];
  const hats = ['santa', 'party', 'antlers', null, 'santa', 'party'];
  const torsos = ['puffer', 'hoodie', 'jacket', 'plain', 'sparkle'];
  const rc = mulberry32(77);
  for (let i = 0; i < 34; i++) {
    const c = makeCharacter({ skin: skins[i % 6], shirt: shirts[Math.floor(rc() * shirts.length)], pants: pants[Math.floor(rc() * pants.length)], shoes: rc() > 0.5 ? '#f2f2f2' : '#151515', torso: torsos[Math.floor(rc() * torsos.length)], accent: shirts[Math.floor(rc() * shirts.length)], hat: hats[Math.floor(rc() * hats.length)], hat2: shirts[i % 10], face: ['smile', 'happy', 'grin'][i % 3], shades: rc() > 0.8, hair: rc() > 0.4 ? ['#16110d', '#3a2414', '#0d0b0a'][i % 3] : null });
    const queue = i < 14;
    // walkers come down the road in little groups
    const grp = Math.floor((i - 14) / 3);
    crowd.push({ c, queue, k: i, x0: (rc() - 0.5) * 8, z0: 52 - grp * 6.5 - rc() * 2.5, speed: 2.6 + (grp % 3) * 0.35, ph: rc() * 6.28 });
    scene.add(c.root);
  }

  // confetti out of the doors at the reveal
  const NB = 520, rb = mulberry32(57);
  const bgeo = new THREE.BufferGeometry(); const bdat = []; const bcol = [];
  const confCols = ['#ff2d3d', '#2dff6a', '#ffc43d', '#3d8bff', '#ff3dd1', '#ffffff'].map((c) => new THREE.Color(c).multiplyScalar(1.5));
  for (let i = 0; i < NB; i++) {
    bdat.push([(rb() - 0.5) * 4.5, 1 + rb() * 4, venue.zf + 0.8, (rb() - 0.5) * 16, 6 + rb() * 12, 8 + rb() * 16, rb()]);
    const c = confCols[i % confCols.length]; bcol.push(c.r, c.g, c.b);
  }
  bgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NB * 3), 3));
  bgeo.setAttribute('color', new THREE.Float32BufferAttribute(bcol, 3));
  const sq = U.canvasTexture(16, 16, (g) => { g.fillStyle = '#fff'; g.fillRect(2, 4, 12, 8); });
  const burst = new THREE.Points(bgeo, new THREE.PointsMaterial({ size: 0.3, vertexColors: true, map: sq, transparent: true, depthWrite: false, alphaTest: 0.2 }));
  burst.frustumCulled = false; burst.visible = false; scene.add(burst);

  const doorLight = new THREE.PointLight('#ffd7b0', 0, 60, 1.6);
  doorLight.position.set(0, 3.4, -36.2);
  scene.add(doorLight);
  const signLight = new THREE.PointLight('#ff3d8b', 0, 40, 1.6);
  signLight.position.set(0, 9.9, venue.zf + 4);
  scene.add(signLight);

  const BPS = TL.bpm / 60;
  function update(t, shot) {
    const loop = t >= Bt.loop;
    const tt = loop ? t - DUR : t;          // the loop replays the opening frames
    const revealed = !loop && t >= R;
    const beat = (t - R) * BPS;
    const pulse = Math.exp(-((((beat % 1) + 1) % 1)) * 5.5);

    // ---- power ----
    for (const L of reg) L.mat.color.copy(L.base).multiplyScalar(powerAt(tt, L.tc, L.salt));
    for (const L of lampLights) L.L.intensity = L.I * powerAt(tt, L.tc);
    for (const P of pools) P.m.material.color.copy(P.base).multiplyScalar(powerAt(tt, P.tc));
    hillsBack.update(tt, cutOf); hillsL.update(tt, cutOf); hillsR.update(tt, cutOf);

    // ---- crowd ----
    crowd.forEach((o) => {
      const c = o.c; resetPose(c);
      const hook = tt < (Bt.hookEnd ?? 2.8);
      c.root.visible = hook || (revealed && o.queue);
      if (!c.root.visible) return;
      if (o.queue) {
        c.root.position.set(3.8 + o.k * 0.95, 0, -33.4 + Math.sin(o.k * 2.1) * 0.4);
        if (revealed) { c.root.position.set(-6.5 + o.k * 1.0, 0, -31.5 + (o.k % 3) * 1.1); c.root.rotation.y = Math.PI + Math.sin(o.k) * 0.4; dance(c, beat + o.k * 0.13, o.k % 2 ? 'jump' : 'hands', 1.1); }
        else { c.root.rotation.y = -Math.PI / 2 + Math.sin(o.k) * 0.3; dance(c, tt * 2.1 + o.k * 0.13, ['side', 'pump', 'twist'][o.k % 3], 0.45); }
      } else {
        const z = o.z0 - tt * o.speed;
        c.root.position.set(o.x0, 0, z); c.root.rotation.y = Math.PI;
        walk(c, o.ph + tt * o.speed * 1.55, 1);
        if (o.k % 5 === 0) { c.armR.rotation.x = -2.6; c.armR.rotation.z = -0.3 * Math.sin(tt * 9 + o.k); } // waving at mates up ahead
      }
    });

    // ---- the venue ----
    // windows: party inside before the cut, dark through the blackout, back at the reveal
    const winOn = loop ? 1 : revealed ? 1 : powerAt(tt, cutOf(tmp.set(0, 0, venue.zf)));
    const vb = revealed ? beat : tt * 2.07;
    const vp = Math.exp(-((((vb % 1) + 1) % 1)) * 5.5);
    const hues = [0.92, 0.52, 0.12, 0.78];
    venue.windows.forEach((w) => {
      w.mat.color.setHSL(hues[(Math.floor(vb / 2) + w.i) % hues.length], 0.95, 0.5).multiplyScalar((1.1 + 1.6 * vp) * winOn);
      w.sils.forEach((s, k) => { s.visible = winOn > 0.5; s.position.y = 2.5 + 0.18 * Math.abs(Math.sin((vb + k * 0.5) * Math.PI)); s.children[2].rotation.z = 0.4 + 0.5 * Math.sin((vb + k) * Math.PI); });
    });
    const ts = t - R;
    const fl = !revealed ? 0 : ts < 0.06 ? 1 : ts < 0.12 ? 0 : ts < 0.18 ? 1 : ts < 0.23 ? 0.25 : 1;
    venue.signMat.map = fl > 0.5 ? venue.signOn : venue.signOff;
    venue.signMat.color.setScalar(fl > 0.5 ? 2.0 + 0.5 * pulse + 0.6 * Math.exp(-ts * 2.5) : 0.5);
    signLight.intensity = fl > 0.5 ? 60 + 30 * pulse : 0;
    const open = revealed ? easeOut(seg(t, R + 0.2, R + 0.55)) : 0;
    venue.doors[0].rotation.y = -1.75 * open; venue.doors[1].rotation.y = 1.75 * open;
    const flood = revealed ? seg(t, R + 0.2, R + 0.42) : 0;
    venue.interior.color.setRGB(1, 0.78, 0.58).multiplyScalar(lerp(0.15, 2.8, flood));
    venue.beamMat.color.setRGB(1.0, 0.8, 0.6).multiplyScalar(0.08 * flood);
    venue.canopyM.color.set('#ffd9a0').multiplyScalar(revealed ? 4 * seg(t, R + 0.1, R + 0.2) : 0);
    doorPool.material.color.setRGB(1, 0.62, 0.42).multiplyScalar(1.2 * flood);
    doorLight.intensity = 95 * flood;

    // bulbs: twinkle, die with the power, venue bulbs race on at the reveal
    for (let i = 0; i < bulbs.length; i++) {
      const k = 0.78 + 0.22 * Math.sin(t * 2.2 + i * 1.73);
      let p;
      if (bulbs[i].tag === 1) p = revealed ? (t >= bulbOn[i] ? 1 + 1.2 * Math.exp(-(t - bulbOn[i]) * 6) : 0) : 0;
      else p = powerAt(tt, bulbCut[i], i * 0.13);
      cc.copy(bulbBase[i]).multiplyScalar(3.4 * k * p);
      bulbMesh.setColorAt(i, cc);
    }
    bulbMesh.instanceColor.needsUpdate = true;

    if (revealed && t > R + 0.22) {
      burst.visible = true;
      const dt = t - R - 0.22, sx = (1 - Math.exp(-1.6 * dt)) / 1.6;
      const ba = bgeo.attributes.position.array;
      bdat.forEach(([x0, y0, z0, vx, vy, vz, ph], i) => {
        ba[i * 3] = x0 + vx * sx + Math.sin(t * 2 + ph * 6) * 0.3 * dt;
        ba[i * 3 + 1] = Math.max(0.05, y0 + vy * sx - 2.2 * dt * dt);
        ba[i * 3 + 2] = z0 + vz * sx;
      });
      bgeo.attributes.position.needsUpdate = true;
    } else burst.visible = false;

    hemi.intensity = 1.05;
    if (shot.shadow) setShadowFocus(...shot.shadow);
  }

  return { scene, update, venue };
}

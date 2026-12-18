// The snowy town: houses, lamps, tree, the venue (sign dark until the reveal),
// and every outdoor actor, all driven as pure functions of time t.
import * as THREE from 'three';
import * as U from './lib.js';
import { rbox, makeCharacter, resetPose, walk, strut, wave, dance, conga, dribble, idle, santaHat, shades as makeShades } from './characters.js';

const { clamp, lerp, seg, easeInOut, easeOut, easeOutBounce, mulberry32 } = U;

export function skyTexture(top = '#03060f', mid = '#0b1530', bottom = '#1d2c50') {
  return U.canvasTexture(4, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function windowTexture(round = false) {
  return U.canvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.55, 6, w / 2, h / 2, w * 0.7);
    gr.addColorStop(0, '#fff1c9'); gr.addColorStop(0.5, '#ffc46b'); gr.addColorStop(1, '#d9792e');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a1d14';
    if (round) { g.fillRect(w / 2 - 4, 0, 8, h); g.fillRect(0, h / 2 - 4, w, 8); }
    else {
      g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h * 0.42, w, 10);
      g.lineWidth = 14; g.strokeStyle = '#2a1d14'; g.strokeRect(0, 0, w, h);
    }
  });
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
      g.lineWidth = 5; g.strokeStyle = '#17131a'; g.strokeText(text, w / 2, h / 2 + 6);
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
      // off: no tubes drawn at all, so the name can't be read before the reveal
    }
    g.lineWidth = 8; g.strokeStyle = on ? '#ffd23f' : '#161214';
    g.strokeRect(14, 14, w - 28, h - 28);
  });
}

function ballTexture() {
  return U.canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = '#e8701f'; g.fillRect(0, 0, w, h);
    const rnd = mulberry32(11);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = '#1a0f08'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    for (const x of [w * 0.25, w * 0.75]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (const x0 of [0, w * 0.5]) {
      g.beginPath();
      for (let y = 0; y <= h; y += 4) { const x = x0 + w * 0.25 + Math.sin((y / h) * Math.PI) * w * 0.12 - w * 0.12; y === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
  });
}

export function makeBall() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 18), new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.62 }));
  m.castShadow = true;
  return m;
}

// ---------- props ----------
function addBulbs(list, pts, colors, phase0 = 0) {
  pts.forEach((p, i) => list.push({ p: p.clone(), c: colors[(i + phase0) % colors.length] }));
}

function makeHouse(o, bulbs) {
  const g = new THREE.Group();
  const { w, h, d, wall, roof } = o;
  const wallM = U.plastic(wall, { rough: 0.7 });
  const body = new THREE.Mesh(rbox(w, h, d, 0.12), wallM); body.position.y = h / 2;
  const trim = new THREE.Mesh(rbox(w + 0.2, 0.6, d + 0.2, 0.08), U.plastic('#3d3a40', { rough: 0.8 })); trim.position.y = 0.3;
  const rh = o.rh || w * 0.42;
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rh); tri.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }), wallM);
  gable.position.set(0, h, -d / 2);
  g.add(body, trim, gable);
  const a = Math.atan2(rh, w / 2);
  const over = 0.75;
  const L = (w / 2 + over) / Math.cos(a);
  const roofM = U.plastic(roof, { rough: 0.75 });
  const snowM = U.plastic('#eef3fb', { rough: 0.95 });
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(rbox(L, 0.36, d + 1.2, 0.08), roofM);
    const cx = s * (L / 2) * Math.cos(a) - s * 0.0;
    const cy = h + rh - (L / 2) * Math.sin(a) + 0.2;
    slab.position.set(cx, cy, 0); slab.rotation.z = -s * a;
    const snow = new THREE.Mesh(rbox(L - 0.2, 0.3, d + 1.0, 0.12), snowM);
    snow.position.set(cx + s * 0.3 * Math.sin(a), cy + 0.3 * Math.cos(a), 0);
    snow.rotation.z = -s * a;
    g.add(slab, snow);
  }
  const chim = new THREE.Mesh(rbox(1.1, 2.6, 1.1, 0.06), U.plastic('#5a3530', { rough: 0.8 }));
  chim.position.set(w * 0.22, h + rh * 0.62 + 0.6, -d * 0.2);
  const chimSnow = new THREE.Mesh(rbox(1.3, 0.3, 1.3, 0.12), snowM); chimSnow.position.set(w * 0.22, h + rh * 0.62 + 1.95, -d * 0.2);
  g.add(chim, chimSnow);
  const winM = new THREE.MeshBasicMaterial({ map: o.winTex, color: new THREE.Color(1, 1, 1).multiplyScalar(o.lit === false ? 0.15 : 1.6) });
  for (const sx of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), winM);
    win.position.set(sx * w * 0.28, h * 0.5, d / 2 + 0.03);
    g.add(win);
    const side = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), winM);
    side.position.set(sx * (w / 2 + 0.03), h * 0.5, d * 0.1); side.rotation.y = sx * Math.PI / 2;
    g.add(side);
  }
  const att = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), new THREE.MeshBasicMaterial({ map: o.roundTex, color: new THREE.Color(1.5, 1.5, 1.5) }));
  att.position.set(0, h + rh * 0.38, d / 2 + 0.03);
  g.add(att);
  const door = new THREE.Mesh(rbox(1.7, 3.0, 0.2, 0.05), U.plastic(o.door || '#4a2a1a', { rough: 0.6 }));
  door.position.set(0, 1.5, d / 2 + 0.05);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 8, 18), U.plastic('#1d5e34', { rough: 0.8 }));
  wreath.position.set(0, 2.3, d / 2 + 0.2);
  const bow = new THREE.Mesh(rbox(0.36, 0.2, 0.12, 0.04), U.plastic('#c8102e'));
  bow.position.set(0, 1.92, d / 2 + 0.28);
  const doorLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), U.glow('#ffcf8a', 4));
  doorLamp.position.set(1.25, 3.3, d / 2 + 0.25);
  g.add(door, wreath, bow, doorLamp);
  g.position.set(o.x, 0, o.z); g.rotation.y = o.ry || 0;
  g.updateMatrixWorld(true);
  // string lights on the front gable edges
  const zf = d / 2 + 0.62;
  const eL = new THREE.Vector3(-(w / 2 + over) + 0.15, h + 0.08, zf), top = new THREE.Vector3(0, h + rh + 0.42, zf), eR = new THREE.Vector3(w / 2 + over - 0.15, h + 0.08, zf);
  const n = Math.max(6, Math.round(L / 0.55));
  const pts = [...U.wirePoints(eL, top, n, 0.12), ...U.wirePoints(top, eR, n, 0.12).slice(1)];
  if (o.lights !== false) addBulbs(bulbs, pts.map((p) => g.localToWorld(p)), o.palette || U.XMAS, o.seed || 0);
  g.traverse((m) => { if (m.isMesh && !(m.material && m.material.isMeshBasicMaterial)) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

function makeLamp(x, z, bulbM) {
  const g = new THREE.Group();
  const iron = U.plastic('#1d212b', { rough: 0.4, metal: 0.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.7, 12), iron); base.position.y = 0.35;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 6.6, 10), iron); pole.position.y = 3.6;
  const cage = new THREE.Mesh(rbox(0.8, 1.0, 0.8, 0.06), new THREE.MeshStandardMaterial({ color: '#1d212b', roughness: 0.4, metalness: 0.5, transparent: true, opacity: 0.35 }));
  cage.position.y = 7.3;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), bulbM); bulb.position.y = 7.3;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.5, 4), iron); cap.position.y = 8.05; cap.rotation.y = Math.PI / 4;
  const snow = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.28, 4), U.plastic('#eef3fb', { rough: 0.95 })); snow.position.y = 8.32; snow.rotation.y = Math.PI / 4;
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 6, 14), U.plastic('#c8102e'));
  ribbon.position.set(0, 5.6, 0.18);
  g.add(base, pole, cage, bulb, cap, snow, ribbon);
  [base, pole, cap].forEach((m) => { m.castShadow = true; });
  g.position.set(x, 0, z);
  return g;
}

export function makeTree(bulbs, x = -13, z = -17) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 2.6, 10), U.plastic('#4a2e1c', { rough: 0.9 }));
  trunk.position.y = 1.3; g.add(trunk);
  const greenM = U.plastic('#174d31', { rough: 0.8 });
  const tiers = [[5.4, 5.6, 4.6], [4.4, 5.0, 7.9], [3.4, 4.4, 10.8], [2.4, 3.6, 13.3], [1.4, 2.8, 15.4]];
  for (const [r, hh, y] of tiers) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 10), greenM); c.position.y = y; c.castShadow = true; c.receiveShadow = true; g.add(c);
    const sn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, hh * 0.32, 10), U.plastic('#e8eef8', { rough: 0.95 }));
    sn.position.y = y + hh * 0.34; g.add(sn);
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
  const presentCols = [['#c8102e', '#f2c230'], ['#1f8a3b', '#f4f4f4'], ['#2f6bff', '#f2c230'], ['#f4f4f4', '#c8102e'], ['#7a3fb0', '#ffd23f']];
  presentCols.forEach(([c1, c2], i) => {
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

function makeSnowman() {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const snowM = U.plastic('#f3f6fb', { rough: 0.9 });
  const coal = U.plastic('#121212', { rough: 0.6 });
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 18), snowM); s1.position.y = 1.2;
  const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), snowM); s2.position.y = 3.0;
  const headG = new THREE.Group(); headG.position.y = 4.3; body.add(headG);
  const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), snowM);
  headG.add(s3);
  body.add(s1, s2);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), coal); e.position.set(sx * 0.23, 0.16, 0.6); headG.add(e); }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 10), U.plastic('#f07a1a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.0, 0.9); headG.add(nose);
  for (let i = 0; i < 5; i++) { const a = -0.55 + i * 0.275; const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), coal); m.position.set(Math.sin(a) * 0.36, -0.26 + Math.abs(a) * 0.12 - 0.04 * Math.cos(a * 3), 0.6); headG.add(m); }
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), coal); b.position.set(0, 2.55 + i * 0.4, 0.9 - Math.abs(i - 1) * 0.04); body.add(b); }
  const stick = U.plastic('#5b3a22', { rough: 0.9 });
  const arms = [];
  for (const sx of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(sx * 0.8, 3.2, 0);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.8, 6), stick); a.position.set(sx * 0.8, 0.0, 0); a.rotation.z = sx * 1.25;
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.5, 6), stick); f.position.set(sx * 1.5, 0.35, 0); f.rotation.z = sx * 0.3;
    piv.add(a, f); body.add(piv); arms.push(piv);
  }
  const hat = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 20), coal);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.8, 20), coal); top.position.y = 0.42;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.485, 0.49, 0.16, 20), U.plastic('#c8102e')); band.position.y = 0.12;
  const holly = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), U.plastic('#e0102a')); holly.position.set(0.28, 0.14, 0.38);
  hat.add(brim, top, band, holly); hat.position.set(0, 0.56, 0); hat.rotation.z = -0.12;
  headG.add(hat);
  const sh = makeShades(); sh.scale.setScalar(0.92); sh.userData.rest = new THREE.Vector3(0, 0.18, 0.66); sh.position.copy(sh.userData.rest); headG.add(sh);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { root: g, body, head: headG, arms, shades: sh };
}

function makeVenue(cfg, bulbs) {
  const g = new THREE.Group();
  const W = 32, Hh = 13, D = 16, zf = -38;
  const brick = new THREE.MeshStandardMaterial({ map: brickTexture(), roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, D), brick); body.position.set(0, Hh / 2, zf - D / 2);
  body.receiveShadow = true; body.castShadow = true;
  const par = new THREE.Mesh(rbox(W + 0.8, 0.9, D + 0.8, 0.1), U.plastic('#241a1f', { rough: 0.8 })); par.position.set(0, Hh + 0.3, zf - D / 2);
  const parSnow = new THREE.Mesh(rbox(W + 0.6, 0.4, D + 0.6, 0.18), U.plastic('#eef3fb', { rough: 0.95 })); parSnow.position.set(0, Hh + 0.9, zf - D / 2);
  const base = new THREE.Mesh(rbox(W + 0.4, 0.9, D + 0.4, 0.08), U.plastic('#18131a', { rough: 0.8 })); base.position.set(0, 0.45, zf - D / 2);
  g.add(body, par, parSnow, base);
  // party windows with dancing silhouettes
  const windows = [];
  const silM = new THREE.MeshBasicMaterial({ color: '#05030a' });
  const frameM = U.plastic('#141016', { rough: 0.6 });
  const winDefs = [[-12, 4.4, 3.4, 3.8], [-5.4, 4.4, 2.6, 3.8], [5.4, 4.4, 2.6, 3.8], [12, 4.4, 3.4, 3.8], [-12, 10.2, 3.4, 3.0], [12, 10.2, 3.4, 3.0]];
  winDefs.forEach(([x, y, w, h], i) => {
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
    windows.push({ mat, sils, i });
  });
  // canopy over the doors
  const canopy = new THREE.Mesh(rbox(9.5, 0.4, 2.6, 0.06), U.plastic('#141016', { rough: 0.5 })); canopy.position.set(0, 6.5, zf + 1.2);
  const canopyLight = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.08, 0.08), U.glow('#ffd9a0', 5)); canopyLight.position.set(0, 6.27, zf + 2.4);
  const canopySnow = new THREE.Mesh(rbox(9.4, 0.22, 2.5, 0.1), U.plastic('#eef3fb', { rough: 0.95 })); canopySnow.position.set(0, 6.8, zf + 1.2);
  g.add(canopy, canopyLight, canopySnow);
  // door frame + interior glow + doors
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
  // the sign (dark until the reveal)
  const board = new THREE.Mesh(rbox(8.7, 5.3, 0.5, 0.08), U.plastic('#0d0a0e', { rough: 0.5 })); board.position.set(0, 9.9, zf + 0.2);
  const signOff = signTextureStacked(cfg.signText, false), signOn = signTextureStacked(cfg.signText, true);
  const signMat = new THREE.MeshBasicMaterial({ map: signOff, color: new THREE.Color(1, 1, 1) });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.8), signMat); sign.position.set(0, 9.9, zf + 0.47);
  g.add(board, sign);
  // fake volumetric beam out of the doorway
  const beamGeo = new THREE.BufferGeometry();
  const nz = zf + 0.4, fz = zf + 13;
  const v = [-2.7, 0.05, nz, 2.7, 0.05, nz, 2.7, 5.6, nz, -2.7, 5.6, nz, -7.5, 0.05, fz, 7.5, 0.05, fz, 5.0, 2.2, fz, -5.0, 2.2, fz];
  const col = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  beamGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  beamGeo.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]);
  const beamMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(0, 0, 0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  g.add(beam);
  // string lights along the roofline + corners
  const zl = zf + 0.55;
  addBulbs(bulbs, [...U.wirePoints(new THREE.Vector3(-16, 12.9, zl), new THREE.Vector3(0, 12.9, zl), 30, 0.55), ...U.wirePoints(new THREE.Vector3(0, 12.9, zl), new THREE.Vector3(16, 12.9, zl), 30, 0.55)], ['#ff2d3d', '#ffc43d', '#2dff6a', '#3d8bff', '#ff3dd1']);
  for (const x of [-16.1, 16.1]) addBulbs(bulbs, U.wirePoints(new THREE.Vector3(x, 12.8, zl), new THREE.Vector3(x, 0.8, zl), 20, 0), ['#fff2d6', '#ff2d3d']);
  addBulbs(bulbs, [...U.wirePoints(new THREE.Vector3(-4.7, 6.75, zf + 2.55), new THREE.Vector3(4.7, 6.75, zf + 2.55), 18, 0.12)], ['#ffc43d', '#ff2d3d', '#fff2d6']);
  return { group: g, windows, doors, sign, signMat, signOff, signOn, interior, inside, beam, beamMat, zf };
}

// ---------- the town ----------
export function buildTown(cfg, TL) {
  const scene = new THREE.Scene();
  const FOG = new THREE.Color('#1c2a4c');
  scene.fog = new THREE.FogExp2(FOG, 0.0085);
  scene.background = skyTexture();

  const hemi = new THREE.HemisphereLight('#5d74b8', '#222a44', 1.15);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight('#aebfff', 1.35);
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

  // ground
  const groundM = U.plastic('#d9e2ef', { rough: 0.93 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), groundM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  const street = new THREE.Mesh(new THREE.PlaneGeometry(12, 140), U.plastic('#aeb9cb', { rough: 0.85 })); street.rotation.x = -Math.PI / 2; street.position.set(0, 0.02, 20); street.receiveShadow = true;
  const square = new THREE.Mesh(new THREE.PlaneGeometry(52, 34), U.plastic('#c2ccda', { rough: 0.88 })); square.rotation.x = -Math.PI / 2; square.position.set(0, 0.015, -21); square.receiveShadow = true;
  scene.add(ground, street, square);
  const bankM = U.plastic('#e9eff8', { rough: 0.95 });
  const rb = mulberry32(21);
  for (const sx of [-1, 1]) for (let z = -2; z < 88; z += 7.5) {
    const b = new THREE.Mesh(rbox(1.6 + rb() * 0.6, 0.6 + rb() * 0.4, 7.2, 0.28, 3), bankM);
    b.position.set(sx * (6.9 + rb() * 0.3), 0.25, z); b.receiveShadow = true; scene.add(b);
  }

  const bulbs = [];
  const winTex = windowTexture(false), roundTex = windowTexture(true);
  const walls = ['#a8473b', '#d9c49b', '#3f7d79', '#36486e', '#e6e0d2', '#5d7f4c', '#b8643a', '#7b5a8c'];
  const roofs = ['#3a2f2b', '#2e3542', '#4a2a2a', '#2b3b33'];
  const houseDefs = [];
  [62, 48, 34, 20, 6].forEach((z, i) => houseDefs.push({ x: -16.5, z, ry: Math.PI / 2, i }));
  [60, 46, 32, 18, 4].forEach((z, i) => houseDefs.push({ x: 16.5, z, ry: -Math.PI / 2, i: i + 5 }));
  [56, 41, 26, 11, -4].forEach((z, i) => houseDefs.push({ x: -31, z, ry: Math.PI / 2, i: i + 10, lights: i % 2 === 0 }));
  [54, 39, 24, 9, -6].forEach((z, i) => houseDefs.push({ x: 31, z, ry: -Math.PI / 2, i: i + 15, lights: i % 2 === 1 }));
  houseDefs.push({ x: -25, z: -16, ry: Math.PI / 2, i: 20 }, { x: -25, z: -29, ry: Math.PI / 2, i: 21 }, { x: 25, z: -15, ry: -Math.PI / 2, i: 22 }, { x: 25, z: -28, ry: -Math.PI / 2, i: 23 });
  houseDefs.push({ x: -8, z: 78, ry: Math.PI, i: 24 }, { x: 9, z: 80, ry: Math.PI, i: 25 });
  const rh = mulberry32(42);
  for (const hd of houseDefs) {
    const w = 8 + rh() * 2.4, d = 8 + rh() * 2, h = 5.6 + rh() * 2.2;
    scene.add(makeHouse({ ...hd, w, h, d, wall: walls[hd.i % walls.length], roof: roofs[hd.i % roofs.length], winTex, roundTex, lit: rh() > 0.12, seed: hd.i, lights: hd.lights !== false }, bulbs));
  }

  const venue = makeVenue(cfg, bulbs);
  scene.add(venue.group);
  scene.add(makeTree(bulbs));

  const lampBulbM = U.glow('#ffd59a', 5.5);
  const lampPos = [];
  for (const z of [58, 44, 30, 16, 2, -12, -26]) { lampPos.push([8.6, z]); lampPos.push([-8.6, z - 7]); }
  for (const [x, z] of lampPos) scene.add(makeLamp(x, z, lampBulbM));
  const lampLights = [];
  for (const [x, z, I] of [[8.6, 44, 95], [-8.6, 37, 40], [8.6, -26, 70], [-8.6, -33, 70], [8.6, 30, 30]]) {
    const L = new THREE.PointLight('#ffb978', I, 34, 1.8); L.position.set(x, 7.2, z); scene.add(L); lampLights.push(L);
  }

  // warm light pools on the snow
  const poolTex = poolTexture();
  const addPool = (x, z, r, col, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: poolTex, color: new THREE.Color(col).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); scene.add(m); return m;
  };
  for (const [x, z] of lampPos) addPool(x, z, 5.5, '#ffb070', 0.32);
  const doorPool = addPool(0, venue.zf + 4, 9, '#ff9d6a', 0.25);

  // bulbs: one instanced mesh
  const bulbGeo = new THREE.SphereGeometry(0.15, 8, 6);
  const bulbMesh = new THREE.InstancedMesh(bulbGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' }), bulbs.length);
  const bulbBase = [];
  const m4 = new THREE.Matrix4(), cc = new THREE.Color();
  bulbs.forEach((b, i) => { m4.makeTranslation(b.p.x, b.p.y, b.p.z); bulbMesh.setMatrixAt(i, m4); cc.set(b.c); bulbBase.push(cc.clone()); bulbMesh.setColorAt(i, cc); });
  scene.add(bulbMesh);

  // stars + moon
  const starGeo = new THREE.BufferGeometry(); const sp = []; const rs = mulberry32(9);
  for (let i = 0; i < 1400; i++) { const a = rs() * Math.PI * 2, e = 0.12 + rs() * 1.3, r = 380; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: new THREE.Color(1.4, 1.4, 1.6), size: 2.2, sizeAttenuation: false, fog: false }));
  scene.add(stars);
  const moonTex = U.canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.36, 'rgba(255,246,225,1)'); gr.addColorStop(0.42, 'rgba(200,210,255,0.35)'); gr.addColorStop(1, 'rgba(120,140,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const moonSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, color: new THREE.Color(1.8, 1.8, 1.8), fog: false, depthWrite: false }));
  moonSpr.position.set(-150, 170, -330); moonSpr.scale.setScalar(70); scene.add(moonSpr);

  // snowfall: a near layer that follows the camera, and a wide layer over town
  const dot = U.softDotTexture();
  const mkSnow = (n, sx, sy, sz, size, seed) => {
    const geo = new THREE.BufferGeometry(); const base = new Float32Array(n * 4); const r = mulberry32(seed);
    for (let i = 0; i < n; i++) { base[i * 4] = r() * sx; base[i * 4 + 1] = r() * sy; base[i * 4 + 2] = r() * sz; base[i * 4 + 3] = r(); }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size, transparent: true, depthWrite: false, color: new THREE.Color(1.15, 1.18, 1.25), opacity: 0.95 }));
    pts.frustumCulled = false;
    return { pts, base, n, sx, sy, sz };
  };
  const snowNear = mkSnow(4500, 26, 20, 26, 0.13, 1), snowFar = mkSnow(9000, 110, 46, 150, 0.22, 2);
  scene.add(snowNear.pts, snowFar.pts);
  const updSnow = (S, t, cx, cy, cz, fall) => {
    const arr = S.pts.geometry.attributes.position.array;
    for (let i = 0; i < S.n; i++) {
      const b = i * 4, ph = S.base[b + 3] * 6.28;
      let x = S.base[b] + Math.sin(t * 0.7 + ph) * 0.6 + t * 0.35;
      let y = S.base[b + 1] - t * fall * (0.75 + S.base[b + 3] * 0.5);
      let z = S.base[b + 2] + Math.cos(t * 0.5 + ph) * 0.4;
      x = ((x - cx) % S.sx + S.sx * 10) % S.sx + cx - S.sx / 2;
      y = ((y - cy) % S.sy + S.sy * 10) % S.sy + cy - S.sy / 2;
      z = ((z - cz) % S.sz + S.sz * 10) % S.sz + cz - S.sz / 2;
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
    }
    S.pts.geometry.attributes.position.needsUpdate = true;
  };

  // ---------- actors ----------
  const hero = makeCharacter({ skin: '#c48a5c', shirt: '#d7263d', accent: '#ffffff', torso: 'jersey', extra: '7', sleeves: 'skin', shorts: true, pants: '#d7263d', shoes: '#f5f5f5', headband: true, face: 'deadpan' });
  const heroHat = santaHat(); heroHat.visible = false; hero.neck.add(heroHat);
  scene.add(hero.root);
  const ball = makeBall(); scene.add(ball);
  const snowman = makeSnowman(); scene.add(snowman.root);
  const SNOW0 = new THREE.Vector3(7.4, 0, 45.2);

  const friends = [
    makeCharacter({ skin: '#f1c9a5', shirt: '#c0392b', torso: 'puffer', accent: '#7a1f17', pants: '#1f1f26', shoes: '#f2f2f2', hat: 'party', hat2: '#ffd23f', hat3: '#ff3d8b', face: 'happy' }),
    makeCharacter({ skin: '#8d5a3b', shirt: '#6c3fa0', torso: 'hoodie', accent: '#ffd23f', extra: '', pants: '#3b5b8c', shoes: '#111111', hat: 'santa', face: 'grin' }),
    makeCharacter({ skin: '#e0ac7e', shirt: '#1f7f7a', torso: 'jacket', accent: '#e6e6e6', pants: '#a08a62', shoes: '#5a3a22', hat: 'antlers', face: 'smile' }),
  ];
  friends.forEach((f) => scene.add(f.root));
  const elfSkins = ['#f1c9a5', '#c48a5c', '#e0ac7e', '#8d5a3b', '#f5cd30', '#d9a27a'];
  const elves = elfSkins.map((skin, i) => makeCharacter({ skin, shirt: '#1f8a3b', torso: 'elf', accent: '#c8102e', pants: i % 2 ? '#c8102e' : '#f4f4f4', shoes: '#3a2412', hat: 'elf', face: i % 2 ? 'happy' : 'grin', scale: 0.62 }));
  elves.forEach((e) => scene.add(e.root));
  const santa = makeCharacter({ skin: '#f0c4a6', shirt: '#c8102e', torso: 'santa', pants: '#c8102e', shoes: '#141414', hat: 'santa', beard: true, face: 'santa', torsoW: 2.5, scale: 1.12, shades: true });
  scene.add(santa.root);

  // crowd heading to / queueing at the venue (opening shot)
  const crowd = [];
  const shirts = ['#c0392b', '#2e7d4f', '#2c3e70', '#6c3fa0', '#e05a8a', '#1e1e24', '#e8dcc4', '#d4a017', '#1f8a8a', '#f0f0f0'];
  const pants = ['#3b5b8c', '#22222a', '#a08a62', '#6b6f7a', '#e6e6e6'];
  const skins = ['#f1c9a5', '#e0ac7e', '#c48a5c', '#8d5a3b', '#f5cd30', '#d9a27a'];
  const hats = ['santa', 'party', 'antlers', null, 'santa', 'party'];
  const torsos = ['puffer', 'hoodie', 'jacket', 'plain', 'sparkle'];
  const rc = mulberry32(77);
  for (let i = 0; i < 30; i++) {
    const c = makeCharacter({ skin: skins[i % 6], shirt: shirts[Math.floor(rc() * shirts.length)], pants: pants[Math.floor(rc() * pants.length)], shoes: rc() > 0.5 ? '#f2f2f2' : '#151515', torso: torsos[Math.floor(rc() * torsos.length)], accent: shirts[Math.floor(rc() * shirts.length)], hat: hats[Math.floor(rc() * hats.length)], hat2: shirts[i % 10], face: ['smile', 'happy', 'grin'][i % 3], shades: rc() > 0.8 });
    const queue = i < 16;
    crowd.push({ c, queue, k: i, x0: (rc() - 0.5) * 9, z0: 14 - rc() * 40, speed: 3.0 + rc() * 1.2, ph: rc() * 6.28 });
    scene.add(c.root);
  }

  const puffTex = U.cloudTexture();
  const puffs = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, color: new THREE.Color(1.1, 1.15, 1.25) })); s.visible = false; scene.add(s); return s; });

  const beatAt = (t) => (t - TL.dropTime) * TL.bpm / 60;
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();

  const lookAtYaw = (ch, target, amt, maxYaw = 1.15) => {
    ch.root.updateMatrixWorld(true);
    ch.neck.getWorldPosition(tmpV);
    const dx = target.x - tmpV.x, dz = target.z - tmpV.z;
    let yaw = Math.atan2(dx, dz) - ch.root.rotation.y;
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    ch.neck.rotation.y = clamp(yaw, -maxYaw, maxYaw) * amt;
  };

  // snowman path: hops in front of the hero, then up the street toward the venue
  const SNOW_PATH = [new THREE.Vector3(7.4, 0, 45.2), new THREE.Vector3(6.4, 0, 47.0), new THREE.Vector3(1.4, 0, 47.0), new THREE.Vector3(1.4, 0, -40)];
  const snowmanPath = (t) => {
    const t0 = 10.95;
    if (t < t0) return { p: SNOW0.clone(), hop: 0, heading: -0.35, landing: 0 };
    let dist = t >= 14.8 ? 40 + (t - 14.8) * 5 : (t - t0) * 5.0;
    let p = SNOW_PATH[SNOW_PATH.length - 1].clone(), heading = Math.PI;
    for (let i = 0; i < SNOW_PATH.length - 1; i++) {
      const a = SNOW_PATH[i], b = SNOW_PATH[i + 1], L = a.distanceTo(b);
      if (dist <= L) { p = a.clone().lerp(b, dist / L); heading = Math.atan2(b.x - a.x, b.z - a.z); break; }
      dist -= L;
    }
    const hopPh = (t - t0) / 0.36;
    return { p, hop: Math.abs(Math.sin(hopPh * Math.PI)), heading, landing: 1 - Math.abs(Math.sin(hopPh * Math.PI)) };
  };

  // walker helper: straight line down the street (toward -z)
  const streetWalk = (ch, t, t0, x, z0, speed, ph0 = 0) => {
    const dt = t - t0;
    ch.root.position.set(x, 0, z0 - dt * speed);
    ch.root.rotation.y = Math.PI;
    walk(ch, ph0 + dt * speed * 1.55, 1);
  };

  const huffTimes = [...TL.hussTimes, ...TL.extraPuffs];

  function update(t, shot) {
    const beat = beatAt(t);
    // ---- hero ----
    resetPose(hero);
    hero.root.position.set(4, 0, 44); hero.root.rotation.y = 0;
    hero.setFace('deadpan');
    heroHat.visible = false; heroHat.position.set(0, 0, 0);
    hero.acc.shades.visible = false; hero.acc.shades.position.copy(hero.acc.shades.userData.rest);
    hero.root.visible = true; ball.visible = true;
    if (t < 14.95) {
      const p = (t - TL.hussTimes[0]) / TL.dribblePeriod + 0.5;
      const st = dribble(hero, p);
      hero.root.updateMatrixWorld(true);
      ball.position.copy(hero.root.localToWorld(st.local.clone()));
      ball.rotation.x = -p * 2.2; ball.rotation.z = 0.3;
      // who he watches
      let look = null, amt = 0;
      if (t > 6.5 && t < 8.2) { look = friends[0].root.position; amt = easeInOut(seg(t, 6.5, 6.9)) * (1 - easeInOut(seg(t, 7.8, 8.15))); }
      if (t > 8.4 && t < 10.2) { look = elves[2].root.position; amt = 0.7 * easeInOut(seg(t, 8.5, 9.0)); }
      if (t > 10.5 && t < 12.6) { look = snowmanPath(t).p; amt = easeInOut(seg(t, 10.9, 11.3)); }
      if (t > 13.0 && t < 14.8) { look = santa.root.position; amt = easeInOut(seg(t, 13.1, 13.5)) * (1 - easeInOut(seg(t, 14.3, 14.7))); }
      if (look) lookAtYaw(hero, look, amt);
      if (t > 13.55 && t < 14.4) hero.setFace('sad');
    } else if (t < 16.62) {
      // turned toward the venue, ball slips away
      hero.root.rotation.y = Math.PI;
      hero.armL.rotation.x = -0.1; hero.armR.rotation.x = -0.12 + 0.3 * (1 - seg(t, 14.95, 15.2));
      hero.neck.rotation.x = 0.22 * easeInOut(seg(t, 15.0, 15.4)) * (1 - easeInOut(seg(t, 15.9, 16.3)));
      hero.body.position.y = -0.04;
      idle(hero, t, 0.6);
      hero.root.updateMatrixWorld(true);
      const p0 = hero.root.localToWorld(new THREE.Vector3(-1.5, 2.05, 1.0));
      const dt = Math.max(0, t - 14.95);
      // decaying bounces
      const g = 34, e = 0.5;
      let y = 0.47, tt = dt;
      const h0 = p0.y - 0.47, tf = Math.sqrt(2 * h0 / g);
      if (tt < tf) y = p0.y - 0.5 * g * tt * tt;
      else {
        tt -= tf; let v = g * tf * e; y = 0.47;
        for (let k = 0; k < 6; k++) { const dur = 2 * v / g; if (tt < dur) { y = 0.47 + v * tt - 0.5 * g * tt * tt; break; } tt -= dur; v *= e; }
      }
      const roll = 2.6 * (1 - Math.exp(-dt * 0.8)) / 0.8;
      ball.position.set(p0.x - roll * 0.12, y, p0.z - roll);
      ball.rotation.x = -roll / 0.47;
    } else if (t < 18.2) {
      // "fine. one party." hat drops, shades descend
      hero.root.rotation.y = Math.PI;
      ball.visible = false;
      idle(hero, t, 1);
      heroHat.visible = t > 16.72;
      heroHat.position.y = 3.2 * (1 - easeOutBounce(seg(t, 16.72, 17.05)));
      hero.acc.shades.visible = t > 17.18;
      const sh = hero.acc.shades.userData.rest;
      const du = seg(t, 17.18, 17.72); hero.acc.shades.position.set(sh.x, sh.y + 2.2 * (1 - du), sh.z + 0.55 * (1 - du));
      if (t > 17.72) hero.setFace('cool');
      hero.neck.rotation.x = 0.12 * Math.sin(seg(t, 17.74, 17.98) * Math.PI);
      if (t > 17.9) { hero.armR.rotation.x = -0.25; hero.armL.rotation.x = 0.15; }
    } else {
      // walks up to the venue and pushes the doors
      ball.visible = false;
      heroHat.visible = true; hero.acc.shades.visible = true; hero.setFace('cool');
      const z = lerp(-29.6, -35.5, easeOut(seg(t, 18.2, 18.72))) - 1.3 * easeInOut(seg(t, 18.9, 19.7));
      hero.root.position.set(0.55, 0, z); hero.root.rotation.y = Math.PI;
      walk(hero, (t - 18.2) * 9, 1 - seg(t, 18.55, 18.7));
      const push = seg(t, 18.6, 18.74) * (1 - 0.6 * seg(t, 18.9, 19.2));
      hero.armL.rotation.x = lerp(hero.armL.rotation.x, -1.45, push); hero.armR.rotation.x = lerp(hero.armR.rotation.x, -1.45, push);
      if (t > 18.9) walk(hero, (t - 18.9) * 6, 0.5);
    }

    // ---- breath puffs ----
    let pi = 0;
    puffs.forEach((s) => (s.visible = false));
    if (hero.root.visible && t < 16.62) {
      hero.root.updateMatrixWorld(true);
      for (const ht of huffTimes) {
        const a = t - ht;
        if (a < 0 || a > 1.0 || pi >= puffs.length) continue;
        const s = puffs[pi++];
        const mouth = hero.neck.localToWorld(new THREE.Vector3(-0.35 - a * 0.9, 0.35 + a * 0.9, 0.85 + a * 0.8));
        s.position.copy(mouth); s.scale.setScalar(0.3 + a * 1.1);
        s.material.opacity = 0.26 * (1 - a) * Math.min(1, a * 10);
        s.visible = true;
      }
    }

    // ---- snowman ----
    const sp = snowmanPath(t);
    snowman.root.position.copy(sp.p); snowman.root.position.y = sp.hop * 0.9;
    snowman.root.rotation.y = t < 10.95 ? -0.35 : sp.heading;
    const land = t < 10.95 ? 0 : Math.pow(sp.landing, 6);
    snowman.body.scale.set(1 + 0.1 * land, 1 - 0.14 * land, 1 + 0.1 * land);
    snowman.arms.forEach((a, i) => (a.rotation.z = t > 10.95 ? (i ? -1 : 1) * 0.5 * Math.sin((t - 10.95) * 9) : 0));
    snowman.shades.visible = t > 10.42;
    const sr = snowman.shades.userData.rest;
    snowman.shades.position.set(sr.x, sr.y + 2.4 * (1 - seg(t, 10.42, 10.8)), sr.z);
    snowman.head.rotation.y = t > 10.8 && t < 10.95 ? 0.35 * Math.sin((t - 10.8) * 20) : 0;
    snowman.root.visible = t < 12.6 || (t >= 14.8 && t < 16.62);

    // ---- friends (shot 4) ----
    friends.forEach((f, i) => {
      resetPose(f);
      const vis = t > 5.9 && t < 10.2;
      f.root.visible = vis;
      if (!vis) return;
      streetWalk(f, t, 6.2, [1.2, 0.1, 1.0][i], [47.5, 49.3, 51.0][i], 4.5, i * 1.7);
      if (i === 0 && t > 6.75 && t < 7.85) {
        wave(f, t, 'R');
        lookAtYaw(f, hero.root.position, easeInOut(seg(t, 6.75, 7.0)), 1.4);
        f.root.rotation.y = Math.PI;
      }
    });

    // ---- elves conga (shot 5) ----
    elves.forEach((e, i) => {
      resetPose(e);
      const vis = t > 8.0 && t < 12.6;
      e.root.visible = vis;
      if (!vis) return;
      const lead = 49.0 - (t - 8.2) * 3.6;
      e.root.position.set(-1.4 + 0.25 * Math.sin((t * 3 + i) * 1.2), 0, lead + i * 1.55);
      e.root.rotation.y = Math.PI;
      conga(e, (t - 8.2) * 2.6 + i * 0.25);
    });

    // ---- Santa struts past (shot 7) ----
    resetPose(santa);
    santa.root.visible = t > 12.6 && t < 14.8;
    if (santa.root.visible) {
      const dt = t - 12.6;
      const zS = 49.6 - dt * 4.1;
      santa.root.position.set(0.6, 0, zS); santa.root.rotation.y = Math.PI;
      strut(santa, dt * 6.6);
      // lowers his shades and nods at the hero
      const nod = seg(t, 13.45, 13.7) * (1 - seg(t, 14.15, 14.4));
      lookAtYaw(santa, hero.root.position, easeInOut(nod), 1.5);
      const sr2 = santa.acc.shades.userData.rest;
      santa.acc.shades.position.set(sr2.x, sr2.y - 0.22 * easeInOut(nod), sr2.z + 0.04 * nod);
      santa.neck.rotation.x = 0.18 * Math.sin(seg(t, 13.7, 14.05) * Math.PI * 2) * nod;
    }

    // ---- crowd (opening shot) ----
    crowd.forEach((o) => {
      const c = o.c; resetPose(c);
      c.root.visible = t < 2.8;
      if (!c.root.visible) return;
      if (o.queue) {
        c.root.position.set(4.5 + o.k * 0.95, 0, -33.6 + Math.sin(o.k * 2.1) * 0.35);
        c.root.rotation.y = -Math.PI / 2 + Math.sin(o.k) * 0.3;
        dance(c, beat + o.k * 0.13, ['side', 'pump', 'twist'][o.k % 3], 0.45);
      } else {
        const tz = -31.5 + (o.k % 3) * 0.9;
        const dz = Math.max(tz, o.z0 - t * o.speed);
        c.root.position.set(o.x0, 0, dz);
        c.root.rotation.y = Math.PI;
        if (dz > tz) walk(c, o.ph + t * o.speed * 1.55, 1); else dance(c, beat + o.k * 0.2, 'side', 0.4);
      }
    });

    // ---- venue: party pulse, doors, sign, beam ----
    const pulse = Math.exp(-((((beat % 1) + 1) % 1)) * 5.5);
    const hues = [0.92, 0.52, 0.12, 0.78];
    venue.windows.forEach((w) => {
      const hsel = hues[(Math.floor(beat / 2) + w.i) % hues.length];
      w.mat.color.setHSL(hsel, 0.95, 0.5).multiplyScalar(1.1 + 1.6 * pulse);
      w.sils.forEach((s, k) => { s.position.y = (w.i < 4 ? 4.4 - 1.9 : 0) + 0.18 * Math.abs(Math.sin((beat + k * 0.5) * Math.PI)); s.children[2].rotation.z = 0.4 + 0.5 * Math.sin((beat + k) * Math.PI); });
    });
    const open = easeOut(seg(t, TL.dropTime - 0.05, TL.dropTime + 0.45));
    venue.doors[0].rotation.y = -1.75 * open; venue.doors[1].rotation.y = 1.75 * open;
    const flood = seg(t, TL.dropTime - 0.05, TL.dropTime + 0.25);
    venue.interior.color.setRGB(1, 0.78, 0.58).multiplyScalar(lerp(0.4, 2.6, flood));
    venue.beamMat.color.setRGB(1.0, 0.8, 0.6).multiplyScalar(0.07 * flood);
    doorPool.material.color.setRGB(1, 0.62, 0.42).multiplyScalar(lerp(0.25, 1.2, flood));
    doorLight.intensity = lerp(0, 90, flood);
    // the sign outside stays dark: the name is only revealed inside, at the countdown
    venue.signMat.map = venue.signOff;
    venue.signMat.color.setScalar(0.7);

    // bulbs twinkle
    for (let i = 0; i < bulbs.length; i++) {
      const k = 0.78 + 0.22 * Math.sin(t * 2.2 + i * 1.73);
      cc.copy(bulbBase[i]).multiplyScalar(3.4 * k);
      bulbMesh.setColorAt(i, cc);
    }
    bulbMesh.instanceColor.needsUpdate = true;

    // snow volumes follow the shot
    const cam = shot.camera;
    const fwd = tmpV2.set(0, 0, -1).applyQuaternion(cam.quaternion);
    updSnow(snowNear, t, cam.position.x + fwd.x * 11, cam.position.y + fwd.y * 6, cam.position.z + fwd.z * 11, 1.6);
    updSnow(snowFar, t, 0, 20, 10, 2.0);
    if (shot.shadow) setShadowFocus(...shot.shadow);
  }

  const doorLight = new THREE.PointLight('#ffd7b0', 0, 60, 1.6);
  doorLight.position.set(0, 3.4, -36.2);
  scene.add(doorLight);

  return { scene, update, hero, venue };
}

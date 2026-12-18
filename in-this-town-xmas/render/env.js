// Shared outdoor pieces: a clear winter night (no snow: it never snows here),
// the lit hills around a hill town, pines, paper star lanterns, and the power
// cut that blacks it all out, light by light.
import * as THREE from 'three';
import * as U from './lib.js';
import { rbox } from './characters.js';

const { mulberry32, clamp } = U;

export function skyTexture(top = '#03060f', mid = '#0b1530', bottom = '#1d2c50') {
  return U.canvasTexture(4, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// Stars on a dome and a glowing moon sprite.
export function nightSky(scene, { moon = [-150, 170, -330], moonSize = 70, n = 1400, seed = 9 } = {}) {
  scene.background = skyTexture();
  const geo = new THREE.BufferGeometry(); const sp = []; const rs = mulberry32(seed);
  for (let i = 0; i < n; i++) { const a = rs() * Math.PI * 2, e = 0.1 + rs() * 1.3, r = 380; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: new THREE.Color(1.4, 1.4, 1.6), size: 2.2, sizeAttenuation: false, fog: false }));
  scene.add(stars);
  const tex = U.canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.36, 'rgba(255,246,225,1)'); gr.addColorStop(0.42, 'rgba(200,210,255,0.35)'); gr.addColorStop(1, 'rgba(120,140,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(1.8, 1.8, 1.8), fog: false, depthWrite: false }));
  spr.position.set(...moon); spr.scale.setScalar(moonSize); scene.add(spr);
  return { stars, moon: spr };
}

// Before tc the light is on, after it off, with a short stutter as it dies.
export function powerAt(t, tc, salt = 0) {
  if (t < tc - 0.1) return 1;
  if (t >= tc) return 0;
  return Math.floor((t - tc) / 0.033 + salt * 5) % 2 ? 0.2 : 1;
}

// Hill ridges in layers, built facing +z, with thousands of house lights on them.
// Each light has its own cut time from cutOf(worldPos); update(t) applies it.
export function hills({ seed = 3, width = 760, layers = [[0, 40, 26, '#0a101c'], [-70, 62, 34, '#0f182a'], [-150, 84, 30, '#17223a']], lights = 2600, color = null, size = 3.2, bright = 1, spread = 0.92 } = {}) {
  const g = new THREE.Group();
  const r = mulberry32(seed);
  const ridge = layers.map(([z, h, amp], i) => {
    const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
    return (x) => h + amp * (0.55 * Math.sin(x * 0.011 + ph[0]) + 0.3 * Math.sin(x * 0.027 + ph[1]) + 0.15 * Math.sin(x * 0.061 + ph[2]) + 0.07 * Math.sin(x * 0.13 + ph[3])) - 12 * i;
  });
  layers.forEach(([z, , , col], i) => {
    const s = new THREE.Shape();
    s.moveTo(-width / 2, -40);
    for (let x = -width / 2; x <= width / 2; x += 6) s.lineTo(x, ridge[i](x));
    s.lineTo(width / 2, -40); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: col, fog: false }));
    m.position.z = z; g.add(m);
  });
  // lights: clustered villages on the slopes, warm windows, some tube lights, some fairy lights
  const pos = [], base = [], cols = ['#ffd59a', '#ffe7bf', '#ffb36b', '#ffc98a', '#e9f1ff', '#ff4d7a', '#4dffa6', '#ffd23f'];
  const clusters = Array.from({ length: 70 }, () => [(r() - 0.5) * width * spread, Math.floor(r() * layers.length * 0.999), 6 + r() * 26]);
  for (let i = 0; i < lights; i++) {
    const [cx, li, cw] = clusters[Math.floor(r() * clusters.length)];
    const x = cx + (r() - 0.5) * cw * 2;
    const top = ridge[li](x), z = layers[li][0];
    const y = top - 3 - Math.pow(r(), 0.7) * (top + 10) * 0.55;
    pos.push(x, y, z + 0.5);
    const c = new THREE.Color(cols[r() < 0.82 ? Math.floor(r() * 4) : 4 + Math.floor(r() * 4)]).multiplyScalar((li === 2 ? 1.1 : 1.6) * bright);
    base.push(c.r, c.g, c.b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(base.slice(), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false }));
  g.add(pts);
  let cuts = null;
  const v = new THREE.Vector3();
  return {
    group: g,
    // cutOf(worldPos) -> time this light goes out (Infinity = never)
    update(t, cutOf, k = 1) {
      if (!cuts) { g.updateMatrixWorld(true); cuts = new Float32Array(pos.length / 3); for (let i = 0; i < cuts.length; i++) cuts[i] = cutOf(v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(g.matrixWorld)); }
      const a = geo.attributes.color.array;
      for (let i = 0; i < cuts.length; i++) {
        const tw = 0.85 + 0.15 * Math.sin(t * 2.3 + i * 1.7);
        const p = powerAt(t, cuts[i], i * 0.37) * tw * k;
        a[i * 3] = base[i * 3] * p; a[i * 3 + 1] = base[i * 3 + 1] * p; a[i * 3 + 2] = base[i * 3 + 2] * p;
      }
      geo.attributes.color.needsUpdate = true;
    },
    ridge,
  };
}

export function pine(h = 9, col = '#16331f') {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, h * 0.25, 8), U.plastic('#3b2618', { rough: 0.9 }));
  trunk.position.y = h * 0.12; g.add(trunk);
  const m = U.plastic(col, { rough: 0.85 });
  for (let i = 0; i < 4; i++) {
    const r = (0.36 - i * 0.07) * h, hh = h * 0.34;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 9), m); c.position.y = h * (0.3 + i * 0.17); g.add(c);
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// The paper star lantern hung outside homes at Christmas.
export function starLantern(color = '#ff3d3d', scale = 1) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? 0.34 : 0.8, a = (i / 10) * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.6) });
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false }), mat); star.position.z = -0.16;
  g.add(star);
  for (const sx of [-0.22, 0.22]) {
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.9), mat); tail.position.set(sx, -1.1, 0); tail.rotation.z = sx * 0.4; g.add(tail);
  }
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 4), U.plastic('#222')); string.position.y = 1.3; g.add(string);
  g.scale.setScalar(scale);
  g.userData.mat = mat; g.userData.base = mat.color.clone();
  return g;
}

// Black-and-yellow striped hill-road barrier blocks along a line.
export function barrier(x0, x1, z, { h = 1.0, d = 0.55, w = 1.3 } = {}) {
  const g = new THREE.Group();
  const yel = U.plastic('#e8b81c', { rough: 0.7 }), blk = U.plastic('#16161a', { rough: 0.7 });
  let k = 0;
  for (let x = x0; x < x1; x += w) {
    const b = new THREE.Mesh(rbox(w - 0.04, h, d, 0.05), k++ % 2 ? yel : blk);
    b.position.set(x + w / 2, h / 2, z); b.castShadow = true; b.receiveShadow = true; g.add(b);
  }
  return g;
}

export function tex(w, h, draw, repeat) { return U.canvasTexture(w, h, draw, repeat ? { repeat } : {}); }

export const asphalt = () => tex(256, 256, (g, w, h) => {
  g.fillStyle = '#34373d'; g.fillRect(0, 0, w, h);
  const r = mulberry32(12);
  for (let i = 0; i < 5000; i++) { const v = 40 + r() * 40; g.fillStyle = `rgba(${v},${v},${v + 4},0.5)`; g.fillRect(r() * w, r() * h, 2, 2); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(20,20,22,0.5)'; g.lineWidth = 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
}, [8, 8]);

export const concrete = (base = '#7d7a73', rep = [6, 6]) => tex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = mulberry32(5);
  for (let i = 0; i < 40; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 20 + r() * 50); gr.addColorStop(0, 'rgba(0,0,0,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  for (let i = 0; i < 3000; i++) { const v = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},0.05)`; g.fillRect(r() * w, r() * h, 2, 2); }
}, rep);

export { clamp };

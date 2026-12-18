// Renders frames from scene.html with headless Chromium (SwiftShader WebGL).
//   node render/render.cjs --stills 1.3,5.0 --scale 0.5      -> out/stills/*.jpg
//   node render/render.cjs --from 0 --to 25.52 --out out/video.mp4
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'timeline.json'), 'utf8'));
const fps = +arg('fps', TL.fps);
const scale = arg('scale', '1');
const stills = arg('stills', null);
const nocap = arg('nocap', '0');
const outFile = path.resolve(ROOT, arg('out', 'out/video_silent.mp4'));
const from = +arg('from', 0), to = +arg('to', TL.duration);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(d);
  });
});

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${port}/render/scene.html?scale=${scale}&nocap=${nocap}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const grab = async (t) => Buffer.from((await page.evaluate((tt) => window.renderFrame(tt), t)).split(',')[1], 'base64');
  if (stills) {
    const dir = path.join(ROOT, 'out', 'stills');
    fs.mkdirSync(dir, { recursive: true });
    for (const s of stills.split(',')) {
      const t0 = Date.now();
      const buf = await grab(+s);
      fs.writeFileSync(path.join(dir, `t${(+s).toFixed(2)}.jpg`), buf);
      console.log(`still ${s}s in ${Date.now() - t0}ms`);
    }
  } else {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
    const f0 = Math.round(from * fps), f1 = Math.round(to * fps);
    const tStart = Date.now();
    for (let f = f0; f < f1; f++) {
      const buf = await grab(f / fps);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f - f0) % 30 === 0) {
        const el = (Date.now() - tStart) / 1000, done = f - f0 + 1;
        console.log(`frame ${f}/${f1}  ${(el / done).toFixed(2)}s/frame  eta ${((f1 - f - 1) * el / done / 60).toFixed(1)}min`);
      }
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log('wrote', outFile);
  }
  await browser.close();
  server.close();
});

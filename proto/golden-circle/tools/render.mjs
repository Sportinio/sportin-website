// Copy of the explainer-video kit renderer, plus FROM and TO (seconds) env vars to render one part.
// Deterministic frame renderer: drives headless Chrome over CDP, calls the page's
// async seek(t) for every frame, screenshots, and pipes JPEGs into ffmpeg.
//   node render.mjs <projectDir> stills <t1,t2,...> <outDir>
//   node render.mjs <projectDir> video <out.mp4>
// The page must define window.seek(t) (may be async), set window.__ready = true once
// fonts and images are loaded, and may set window.VIDEO = { w, h, fps, dur }.
// Needs Node >= 22 (global WebSocket/fetch), Google Chrome, ffmpeg.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const [projectDir, mode, arg, outDir] = process.argv.slice(2);
if (!projectDir || !mode) { console.error('usage: render.mjs <projectDir> stills|video ...'); process.exit(1); }
const page = path.resolve(projectDir, 'index.html');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(path.join(process.env.TMPDIR || tmpdir(), 'explainer-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`,
  '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let list;
for (let i = 0; i < 100; i++) {
  try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (list.find(x => x.type === 'page')) break; } catch {}
  await sleep(150);
}
const ws = new WebSocket(list.find(x => x.type === 'page').webSocketDebuggerUrl);
await new Promise(r => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1440, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'file://' + page });
for (let i = 0; i < 300; i++) { if (await evaluate('window.__ready===true')) break; await sleep(150); }
if ((await evaluate('typeof seek')) !== 'function') throw new Error('page has no seek(t)');
const V = Object.assign({ w: 1080, h: 1440, fps: 30, dur: 30 }, await evaluate('window.VIDEO || {}'));
await send('Emulation.setDeviceMetricsOverride', { width: V.w, height: V.h, deviceScaleFactor: 1, mobile: false });

const shot = async t => {
  await evaluate(`seek(${t})`);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 });
  return Buffer.from(data, 'base64');
};

if (mode === 'stills') {
  mkdirSync(outDir, { recursive: true });
  for (const t of arg.split(',').map(Number)) writeFileSync(path.join(outDir, `t${t.toFixed(2)}.jpg`), await shot(t));
} else if (mode === 'video') {
  const F0 = Math.round(Number(process.env.FROM || 0) * V.fps);
  const N = Math.round(Number(process.env.TO || V.dur) * V.fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(V.fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = F0; f < N; f++) {
    const buf = await shot(f / V.fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % (V.fps * 3) === 0) console.log(`frame ${f}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
ws.close(); chrome.kill();

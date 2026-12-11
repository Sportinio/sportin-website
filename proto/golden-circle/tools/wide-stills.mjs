// Wide-mode stills (test, 2026-12-09): node tools/wide-stills.mjs <projectDir> <t1,t2,...> <outDir> [winW winH fw dim]
// Opens index.html?wide=1&still=1 at the window size, transparent page background, PNG with alpha per t, plus a
// JPEG of it over the host colour #F7F9FC. Built from the explainer-video kit renderer, plus FROM and TO (seconds) env vars to render one part.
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

const [projectDir, arg, outDir, ww = '1440', wh = '488', fw = '868', dim] = process.argv.slice(2);
if (!projectDir || !arg || !outDir) { console.error('usage: wide-stills.mjs <projectDir> <t,...> <outDir> [winW winH fw dim]'); process.exit(1); }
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
await send('Emulation.setDeviceMetricsOverride', { width: +ww, height: +wh, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
await send('Page.navigate', { url: 'file://' + page + `?wide=1&still=1&fw=${fw}` + (dim ? `&dim=${dim}` : '') });
for (let i = 0; i < 300; i++) { if (await evaluate('window.__ready===true')) break; await sleep(150); }
mkdirSync(outDir, { recursive: true });
for (const t of arg.split(',').map(Number)) {
  await evaluate(`seek(${t})`);
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  const png = path.join(outDir, `w${t.toFixed(2)}.png`); writeFileSync(png, Buffer.from(data, 'base64'));
  await new Promise((r) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=c=0xF7F9FC:s=${ww}x${wh}`, '-i', png,
    '-filter_complex', '[0][1]overlay=format=auto', '-frames:v', '1', '-q:v', '2', png.replace('.png', '.jpg')], { stdio: 'inherit' }).on('close', r));
}
ws.close(); chrome.kill();

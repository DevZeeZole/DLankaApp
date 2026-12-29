// Draws the pictures in art.js to out/*.png. See README.md in this folder.   node render.mjs [names...]
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const dir = process.cwd().replace(/\\/g, '/'), port = 9391, wait = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/page.html', '<script src="bundle.js"></script>');
const browser = spawn(chrome, ['--headless=new', '--enable-gpu', '--ignore-gpu-blocklist', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}/out/profile`, `file:///${dir}/out/page.html`]);
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) { await wait(300); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up yet */ } }
  const socket = new WebSocket(page.webSocketDebuggerUrl), waiting = {};
  let id = 0;
  await new Promise((r) => (socket.onopen = r));
  socket.onmessage = (e) => { const m = JSON.parse(e.data); waiting[m.id]?.(m.result); };
  const run = (expression) => new Promise((r) => { waiting[++id] = r; socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } })); })
    .then((r) => { if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; });
  await wait(800);
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(await run('window.ART'))) {
    const url = await run(`draw('${name}', 256)`);
    fs.writeFileSync(`out/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log(name);
  }
} finally { browser.kill(); }

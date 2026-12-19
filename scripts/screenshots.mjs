// Captures README screenshots of each part of the story at 1440x860.
//
// 1. npm run build && npm run preview   (serves the production build on :4173)
// 2. node scripts/screenshots.mjs        (writes docs/screenshots/*.jpg)
//
// Drives a headless Edge (or Chrome) over the DevTools protocol; no extra packages needed.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL = process.env.SITE_URL ?? 'http://localhost:4173/';
const OUT = 'docs/screenshots';
const PORT = 9333;
const WIDTH = 1440;
const HEIGHT = 860;

/** name, how to get there, and how long to let the scene settle. */
const SHOTS = [
  { name: '01-landing', at: 0, settle: 9000 },
  { name: '02-into-space', dive: 1300 },
  { name: '03-about-earth', at: 0.3, settle: 6000 },
  { name: '04-skills', at: 0.4, settle: 6000 },
  { name: '05-experience', at: 0.59, settle: 6000 },
  { name: '06-projects', at: 0.7, settle: 6000 },
  { name: '07-contact', at: 0.93, settle: 6000 },
  { name: '08-ending', at: 1, settle: 6000 },
];

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = targets.find((target) => target.type === 'page');
      if (page) return new WebSocket(page.webSocketDebuggerUrl);
    } catch {
      // browser still starting
    }
    await sleep(200);
  }
  throw new Error('Could not reach the browser over the DevTools protocol');
}

const browserPath = BROWSERS.find((path) => existsSync(path));
if (!browserPath) throw new Error('No Edge or Chrome found');

const browser = spawn(browserPath, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(tmpdir(), 'portfolio-shots')}`,
  `--window-size=${WIDTH},${HEIGHT}`,
  '--hide-scrollbars',
  '--mute-audio',
  'about:blank',
]);

const socket = await connect();
await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }));
let nextId = 0;
const pending = new Map();
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  pending.get(message.id)?.(message);
  pending.delete(message.id);
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
const evaluate = (expression) => send('Runtime.evaluate', { expression, awaitPromise: true });

await send('Emulation.setDeviceMetricsOverride', {
  width: WIDTH,
  height: HEIGHT,
  deviceScaleFactor: 1,
  mobile: false,
});
mkdirSync(OUT, { recursive: true });

for (const shot of SHOTS) {
  await send('Page.navigate', { url: URL });
  await sleep(9000);
  if (shot.dive) {
    await evaluate('window.scrollBy(0, 40)');
    await sleep(shot.dive);
  } else if (shot.at) {
    await evaluate(
      `window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * ${shot.at})`,
    );
    await sleep(shot.settle);
  }
  const { result } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(join(OUT, `${shot.name}.jpg`), Buffer.from(result.data, 'base64'));
  console.log(`saved ${shot.name}`);
}

socket.close();
browser.kill();

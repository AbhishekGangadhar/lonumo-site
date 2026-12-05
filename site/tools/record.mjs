// Records a smooth scroll through the landing page to an mp4.
//   NODE_PATH=<dir>/node_modules node site/tools/record.mjs [baseUrl] [out.mp4]
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
const require = createRequire(path.join(process.env.NODE_PATH || '.', 'x.js'));
const { chromium } = require('playwright-core');
const BASE = process.argv[2] || 'http://localhost:8077';
const OUT = path.resolve(process.argv[3] || 'shots/landing-scroll.mp4');
const FF = process.env.FFMPEG || path.join(os.homedir(), '.local/bin/ffmpeg');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rec-'));
const W = 1440, H = 900;
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: tmp, size: { width: W, height: H } } });
const page = await ctx.newPage();
const t0 = Date.now();
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(5000); // the hero plays
const lead = (Date.now() - t0) / 1000 - 5.0;
await page.evaluate(() => new Promise((done) => {
  const total = document.documentElement.scrollHeight - innerHeight, dur = 17000, start = performance.now();
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const step = (now) => { const t = Math.min(1, (now - start) / dur); scrollTo(0, total * ease(t)); t < 1 ? requestAnimationFrame(step) : done(); };
  requestAnimationFrame(step);
}));
await page.waitForTimeout(1500);
const video = await page.video().path();
await ctx.close();
await browser.close();
execFileSync(FF, ['-loglevel', 'error', '-y', '-ss', String(Math.max(0, lead)), '-i', video, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', '-r', '30', OUT]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', OUT);

// Full-page screenshots and layout checks with headless Google Chrome via playwright-core.
// Setup once: npm i playwright-core in any folder, then
//   NODE_PATH=<that folder>/node_modules node site/tools/shoot.mjs [baseUrl] [outDir] [tag]
// Serve dist-site first: python3 -m http.server 8077 --directory dist-site
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const require = createRequire(path.join(process.env.NODE_PATH || '.', 'x.js'));
const { chromium } = require('playwright-core');

const BASE = process.argv[2] || 'http://localhost:8077';
const OUT = process.argv[3] || 'shots';
const TAG = process.argv[4] || '';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
fs.mkdirSync(OUT, { recursive: true });

const pages = [['landing', '/'], ['privacy', '/privacy/'], ['support', '/support/']];
const widths = (process.env.WIDTHS || '1440,390').split(',').map(Number);
const browser = await chromium.launch({ executablePath: CHROME });
const report = [];

async function settle(page) {
  // Scroll through once so every drawing is drawn, then wait for the longest one (under 2 s) to finish.
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 300) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(60); }
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1 });
  for (const [name, url] of pages) {
    const page = await ctx.newPage();
    await page.goto(BASE + url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(5200); // the hero sequence is under five seconds
    await settle(page);
    const m = await page.evaluate(() => ({
      docHeight: document.documentElement.scrollHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      wide: [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > window.innerWidth + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('svg.defs'); }).slice(0, 8).map((e) => e.tagName + '.' + (e.className.baseVal ?? e.className)),
    }));
    const file = path.join(OUT, `${name}-${w}${TAG}.png`);
    await page.screenshot({ path: file, fullPage: true });
    report.push({ file, ...m });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));

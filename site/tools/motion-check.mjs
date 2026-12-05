// Checks motion and fallbacks: hero frames, reduced motion, JavaScript off.
//   NODE_PATH=<dir>/node_modules node site/tools/motion-check.mjs [baseUrl] [outDir]
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(path.join(process.env.NODE_PATH || '.', 'x.js'));
const { chromium } = require('playwright-core');
const BASE = process.argv[2] || 'http://localhost:8077';
const OUT = process.argv[3] || 'shots';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: CHROME });

// Counts anything a reader could miss: undrawn strokes, faded drawings, zero-opacity text.
const hiddenCount = () => {
  const bad = [];
  document.querySelectorAll('.draw').forEach((el) => {
    const cs = getComputedStyle(el);
    if (parseFloat(cs.strokeDashoffset) > 0.01) bad.push('undrawn:' + el.closest('svg').className.baseVal);
  });
  document.querySelectorAll('main *, header *, footer *').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.opacity === '0' || cs.visibility === 'hidden') bad.push('opacity0:' + el.tagName + '.' + (el.className.baseVal ?? el.className));
  });
  return { bad: bad.slice(0, 10), count: bad.length, jsClass: document.documentElement.className };
};

const result = {};
// 1. hero frames with motion
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  const t0 = Date.now();
  for (const t of [600, 2100, 3300, 5200]) {
    await page.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
    await page.locator('.hero__art').screenshot({ path: `${OUT}/hero-frame-${t}.png` });
  }
  result.motionBeforeScroll = await page.evaluate(hiddenCount);
  await ctx.close();
}
// 2. reduced motion: nothing hidden at first paint, full page shot
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(200);
  result.reducedMotion = await page.evaluate(hiddenCount);
  await page.screenshot({ path: `${OUT}/landing-1440-reduced-motion.png`, fullPage: true });
  await ctx.close();
}
// 3. JavaScript off
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(6000);
  result.noJs = await page.evaluate(hiddenCount);
  await page.screenshot({ path: `${OUT}/landing-390-no-js.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(result, null, 1));

// Validates dist-site: internal links and anchors, images and assets exist, one h1, alt text, ids unique,
// lang set; reports page weights. If playwright-core is reachable (NODE_PATH) and a server runs on baseUrl,
// it also measures what the browser really downloads.
//   NODE_PATH=<dir>/node_modules node site/tools/validate.mjs [baseUrl]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = path.join(ROOT, 'dist-site');
const BASE = process.argv[2] || 'http://localhost:8077';
const problems = [];
const pages = { '/': 'index.html', '/privacy/': 'privacy/index.html', '/support/': 'support/index.html', '/404.html': '404.html' };
const html = Object.fromEntries(Object.entries(pages).map(([u, f]) => [u, fs.readFileSync(path.join(DIST, f), 'utf8')]));
const ids = (s) => [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const size = (p) => (fs.existsSync(p) ? fs.statSync(p).size : 0);
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

for (const [url, s] of Object.entries(html)) {
  const h1 = (s.match(/<h1\b/g) || []).length;
  if (h1 !== 1) problems.push(`${url}: ${h1} h1 elements`);
  if (!/<html lang="en">/.test(s)) problems.push(`${url}: no lang`);
  if (!/<a class="skip" href="#main">/.test(s) || !/<main id="main">/.test(s)) problems.push(`${url}: skip link or main missing`);
  const all = ids(s); const dup = all.filter((x, i) => all.indexOf(x) !== i);
  if (dup.length) problems.push(`${url}: duplicate ids ${[...new Set(dup)].join(', ')}`);
  for (const m of s.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="[^"]+"/.test(m[0])) problems.push(`${url}: img without alt ${m[0].slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) problems.push(`${url}: img without width/height`);
  }
  // every local reference: href, src, srcset
  const refs = [...s.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1])
    .concat([...s.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' ')[0])));
  for (const r of refs) {
    if (/^(https?:|mailto:)/.test(r)) continue;
    const [p, hash] = r.split('#');
    const clean = p.split('?')[0];
    let target = url, file;
    if (clean) {
      target = clean;
      file = clean.endsWith('/') ? path.join(DIST, clean, 'index.html') : path.join(DIST, clean);
      if (!fs.existsSync(file)) { problems.push(`${url}: broken link ${r}`); continue; }
    }
    if (hash) {
      const doc = html[target];
      if (!doc) problems.push(`${url}: anchor into non-page ${r}`);
      else if (!ids(doc).includes(hash)) problems.push(`${url}: missing anchor #${hash} in ${target}`);
    }
  }
  // JSON-LD parses
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { problems.push(`${url}: JSON-LD does not parse`); }
  }
}
for (const f of ['robots.txt', 'sitemap.xml', 'site.webmanifest', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'og.jpg', '404.html']) {
  if (!fs.existsSync(path.join(DIST, f))) problems.push(`missing ${f}`);
}
JSON.parse(fs.readFileSync(path.join(DIST, 'site.webmanifest'), 'utf8')).icons.forEach((i) => { if (!fs.existsSync(path.join(DIST, i.src))) problems.push(`manifest icon missing ${i.src}`); });

// static weights
const out = [];
out.push('Validation of dist-site/');
out.push(problems.length ? `PROBLEMS (${problems.length}):\n  ` + problems.join('\n  ') : 'Links, anchors, images, h1, alt, ids, lang, JSON-LD: all OK');
out.push('');
out.push('Static weights (bytes on disk, uncompressed):');
const shared = ['styles.css', 'main.js', 'fonts/atkinson-next.woff2', 'fonts/caveat-brush.woff2', 'favicon.svg'].reduce((a, f) => a + size(path.join(DIST, f)), 0);
for (const [u, f] of Object.entries(pages)) {
  const s = html[u];
  const imgs = [...new Set([...s.matchAll(/<source type="image\/avif" srcset="([^"]+)"/g)].map((m) => m[1].split(',')[0].trim().split(' ')[0]))];
  const img1x = imgs.reduce((a, i) => a + size(path.join(DIST, i)), 0);
  const img2x = imgs.reduce((a, i) => a + size(path.join(DIST, i.replace('-300.', '-600.'))), 0);
  out.push(`  ${u.padEnd(11)} html ${kb(size(path.join(DIST, f))).padStart(9)} | + css, js, two fonts, favicon ${kb(shared)} | lazy screenshots (AVIF) ${kb(img1x)} at 1x, ${kb(img2x)} at 2x`);
}

// measured in a real browser
try {
  const require = createRequire(path.join(process.env.NODE_PATH || '.', 'x.js'));
  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  out.push('');
  out.push(`Measured in Chrome from ${BASE} (bytes received, no cache, no compression on the test server):`);
  for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 3]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    const pending = []; const external = [];
    page.on('requestfinished', (req) => {
      if (!req.url().startsWith(BASE)) external.push(req.url());
      pending.push(req.sizes().then((z) => z.responseBodySize + z.responseHeadersSize).catch(() => 0));
    });
    const tally = async () => { const v = await Promise.all(pending); return [v.reduce((a, b) => a + b, 0), v.length]; };
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const [first, firstCount] = await tally();
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 400) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(40); }
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
    const [bytes, count] = await tally();
    out.push(`  ${w}px at ${dpr}x: first view ${kb(first)} in ${firstCount} requests; whole page after scrolling ${kb(bytes)} in ${count} requests; requests to other hosts: ${external.length}`);
    await ctx.close();
  }
  await browser.close();
} catch (e) {
  out.push('(browser measurement skipped: ' + e.message.split('\n')[0] + ')');
}
console.log(out.join('\n'));
process.exit(problems.length ? 1 : 0);

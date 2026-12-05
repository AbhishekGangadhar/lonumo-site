// Hard-rule scan over the built site and its source. Prints a report; exit code 1 if anything is found.
//   node site/tools/hard-rules.mjs > build/HARD-RULE-GREP.txt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'site/config.json'), 'utf8'));
const TEXT = /\.(html|css|js|mjs|json|xml|txt|svg|webmanifest|sh|md)$/;
const SELF = path.join('site', 'tools', 'hard-rules.mjs'); // this file names the banned things on purpose
const files = [];
const walk = (d) => fs.readdirSync(d).forEach((f) => {
  const p = path.join(d, f);
  if (fs.statSync(p).isDirectory()) { if (f !== 'node_modules') walk(p); } else if (TEXT.test(f)) files.push(p);
});
walk(path.join(ROOT, 'dist-site'));
walk(path.join(ROOT, 'site'));
const rel = (p) => path.relative(ROOT, p);
const scanned = files.filter((f) => rel(f) !== SELF);

const checks = [];
const check = (name, fn) => { const hits = []; for (const f of scanned) fn(rel(f), fs.readFileSync(f, 'utf8'), hits); checks.push({ name, hits }); };
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

// 1. Exclamation marks in anything a person reads: visible text, alt and aria text, meta content, comments, strings.
check('Exclamation marks in visible text, alt text, meta, comments and strings', (f, s, hits) => {
  const add = (where, txt, i) => { if (txt.includes('!')) hits.push(`${f}:${lineOf(s, i)} ${where}: ${txt.trim().slice(0, 100)}`); };
  if (/\.(html|svg|xml)$/.test(f)) {
    for (const m of s.matchAll(/<!--([\s\S]*?)-->/g)) add('comment', m[1], m.index);
    const noTags = s.replace(/<!--[\s\S]*?-->/g, '').replace(/<!doctype[^>]*>/gi, '').replace(/<\?xml[^>]*\?>/g, '');
    const body = noTags.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, (m) => (m.startsWith('<script type="application/ld+json"') ? m.replace(/<[^>]+>/g, ' ') : ''));
    for (const m of body.matchAll(/>([^<]+)</g)) add('text', m[1], s.indexOf(m[1]));
    for (const m of body.matchAll(/\s(alt|aria-label|content|title|placeholder)="([^"]*)"/g)) add(m[1], m[2], s.indexOf(m[2]));
  } else if (/\.(css|js|mjs)$/.test(f)) {
    for (const m of s.matchAll(/\/\*[\s\S]*?\*\/|(^|[^:'"])\/\/[^\n]*/g)) add('comment', m[0], m.index);
    for (const m of s.matchAll(/'([^'\n]*)'|"([^"\n]*)"/g)) add('string', m[1] ?? m[2], m.index);
  } else if (/\.(json|webmanifest|txt|md)$/.test(f)) {
    for (const m of s.matchAll(/!/g)) add('text', s.slice(Math.max(0, m.index - 40), m.index + 40), m.index);
  }
});

// 2. Fonts.
check('Banned fonts (Outfit, Figtree, Fredoka, Nunito, Inter), system-ui, Google Fonts', (f, s, hits) => {
  for (const m of s.matchAll(/\b(Outfit|Figtree|Fredoka|Nunito|Inter)\b|system-ui|-apple-system|fonts\.googleapis|fonts\.gstatic/g)) hits.push(`${f}:${lineOf(s, m.index)} ${m[0]}`);
  for (const m of s.matchAll(/font-family\s*:\s*([^;}]+)/g)) {
    const fams = m[1].split(',').map((x) => x.trim().replace(/^["']|["']$/g, ''));
    for (const fam of fams) if (!['Atkinson Hyperlegible Next', 'Caveat Brush', 'sans-serif', 'cursive', 'var(--ui)', 'var(--hand)', 'inherit'].includes(fam)) hits.push(`${f}:${lineOf(s, m.index)} font-family ${fam}`);
  }
});

// 3. External URLs.
const allowed = [
  [config.appStoreUrl, 'App Store placeholder from config'],
  [config.domain, 'the site\'s own domain from config (canonical, og:url, sitemap)'],
  ['https://www.apple.com/legal/', 'Apple standard licence (Terms of use)'],
  ['https://reportaproblem.apple.com/', 'Apple refunds (support page)'],
  ['http://www.w3.org/', 'XML namespace identifier, never fetched'],
  ['http://www.sitemaps.org/schemas/', 'sitemap namespace identifier, never fetched'],
  ['https://schema.org', 'JSON-LD vocabulary identifier, never fetched'],
  ['http://localhost:8077', 'local preview server used by the screenshot tools in site/tools, not shipped'],
];
if (config.posthogHost) {
  allowed.push([config.posthogHost, 'PostHog ingestion host from config']);
  allowed.push([config.posthogHost.replace('.i.posthog.com', '-assets.i.posthog.com'), 'PostHog assets host from config']);
}

const allowedSeen = new Map();
check('External http(s) URLs other than the allowed list', (f, s, hits) => {
  for (const m of s.matchAll(/https?:\/\/[^\s"'<>)`\\]+/g)) {
    const a = allowed.find(([p]) => m[0].startsWith(p));
    if (a) allowedSeen.set(a[0], a[1]); else hits.push(`${f}:${lineOf(s, m.index)} ${m[0]}`);
  }
});

// 4 and 5. Colours.
const hsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d === 0) return [0, 0, l];
  const sat = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60; if (h < 0) h += 360;
  return [h, sat, l];
};
const colours = (s) => {
  const out = [];
  for (const m of s.matchAll(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![\w-])/g)) {
    let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join('');
    out.push({ txt: m[0], i: m.index, rgb: [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) });
  }
  for (const m of s.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/g)) out.push({ txt: m[0], i: m.index, rgb: [+m[1], +m[2], +m[3]] });
  for (const m of s.matchAll(/hsla?\(\s*([\d.]+)(deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/g)) out.push({ txt: m[0], i: m.index, hslv: [+m[1], m[3] / 100, m[4] / 100] });
  return out;
};
const scanColours = (f) => /\.(html|css|svg|js|mjs|json|webmanifest)$/.test(f);
check('Red-ish colours (red, crimson, tomato and kin; any colour with hue 350 to 10 and real saturation)', (f, s, hits) => {
  if (!scanColours(f)) return;
  for (const m of s.matchAll(/\b(red|crimson|tomato|firebrick|darkred|maroon|indianred|orangered|salmon|lightcoral)\b/gi)) hits.push(`${f}:${lineOf(s, m.index)} word "${m[0]}"`);
  for (const c of colours(s)) {
    const [h, sat, l] = c.hslv || hsl(...c.rgb);
    if ((h >= 350 || h <= 10) && sat > 0.2 && l > 0.1 && l < 0.95) hits.push(`${f}:${lineOf(s, c.i)} ${c.txt} (hue ${h.toFixed(0)})`);
  }
});
check('Cream or beige colours (cream, beige, ivory and kin; light warm colours)', (f, s, hits) => {
  if (!scanColours(f)) return;
  for (const m of s.matchAll(/\b(cream|beige|ivory|linen|antiquewhite|wheat|papayawhip|blanchedalmond|bisque|oldlace|cornsilk|seashell|floralwhite)\b/gi)) hits.push(`${f}:${lineOf(s, m.index)} word "${m[0]}"`);
  for (const c of colours(s)) {
    const [h, sat, l] = c.hslv || hsl(...c.rgb);
    if (h >= 25 && h <= 65 && sat > 0.15 && l > 0.82) hits.push(`${f}:${lineOf(s, c.i)} ${c.txt} (hue ${h.toFixed(0)}, lightness ${l.toFixed(2)})`);
  }
});

// 6. Words and marks.
check('Streak and guilt words, fire emoji, bar charts', (f, s, hits) => {
  for (const m of s.matchAll(/streak|don['’]t break|break the chain|🔥|bar[ -]?chart|skyline/gi)) hits.push(`${f}:${lineOf(s, m.index)} ${m[0]}`);
});

let total = 0;
const out = [];
const d = new Date(); const pad = (n) => String(n).padStart(2, '0');
out.push(`Hard-rule scan, ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} local time`);
out.push(`Scanned ${scanned.length} text files in dist-site/ and site/ (this scanner itself is skipped: it names the banned things).`);
out.push('');
for (const c of checks) {
  total += c.hits.length;
  out.push(`[${c.hits.length ? 'FOUND ' + c.hits.length : 'clean'}] ${c.name}`);
  for (const h of c.hits) out.push('    ' + h);
}
out.push('');
out.push('Allowed URLs that occur (not hits):');
for (const [u, why] of allowedSeen) out.push(`    ${u}  (${why})`);
out.push('');
out.push(total ? `RESULT: ${total} hit(s)` : 'RESULT: clean');
console.log(out.join('\n'));
process.exit(total ? 1 : 0);

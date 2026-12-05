// Builds the static site from site/src + site/config.json into dist-site/.
// Usage: node site/build.mjs            (full build, renders og.png with Google Chrome if it is installed)
//        node site/build.mjs --no-og    (skip the Open Graph image render)
//        node site/build.mjs --icons    (also re-render the PNG favicons into site/static)
// No dependencies beyond Node itself.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SITE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(SITE);
const SRC = path.join(SITE, 'src');
const STATIC = path.join(SITE, 'static');
const OUT = path.join(ROOT, 'dist-site');
const args = new Set(process.argv.slice(2));

const config = JSON.parse(fs.readFileSync(path.join(SITE, 'config.json'), 'utf8'));
const basePath = String(config.basePath || '').replace(/\/$/, '');
const posthogKey = String(config.posthogKey || '').trim();
const posthogHost = String(config.posthogHost || '').trim().replace(/\/$/, '');
const read = (p) => fs.readFileSync(p, 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const get = (obj, key) => key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const sha = (s, n = 10) => crypto.createHash('sha256').update(s).digest('hex').slice(0, n);

// ---------------------------------------------------------------- drawings
// The SVGs come from the design generator. Here each drawing gets its one-shot timing (DESIGN.md section 9).
const svgs = {};
for (const f of fs.readdirSync(path.join(SRC, 'svg'))) {
  if (f.endsWith('.svg')) svgs[f.slice(0, -4)] = read(path.join(SRC, 'svg', f)).trim();
}
const drawTag = /<path\b[^>]*\bclass="[^"]*\bdraw\b[^"]*"[^>]*\/>/g;
const sequence = (svg, timing) => {
  let i = 0;
  return svg.replace(drawTag, (tag) => {
    const [d, t, extra] = timing(i++);
    tag = tag.replace(/ style="[^"]*"/, '');
    if (extra) tag = tag.replace(/class="/, `class="${extra} `);
    return tag.replace(/\/>$/, ` style="--d:${d.toFixed(3)}s;--t:${t}s"/>`);
  });
};
const prep = {
  hero: (s) => s.replace(/class="hand t-ink fadein" font-size="34"/g, 'class="hand t-ink write" font-size="34"'),
  stick: (s) => sequence(s, (i) => (i < 10 ? [i * 0.06, 0.18] : i === 10 ? [0.75, 0.28] : [1.1, 0.32])),
  tally21: (s) => sequence(s, (i) => [i * 0.045, 0.28]).replace('<svg class="art art--tally"', '<svg style="--ring-d:1.27s" class="art art--tally"'),
  'twin-build': (s) => sequence(s, (i) => [i * 0.06, 0.28]),
  'twin-quit': (s) => sequence(s, (i) => [i * 0.06, 0.28]),
  slip: (s) => sequence(s, () => [0.74, 0.42, 'slow']),
  cairn: (s) => {
    const cut = s.lastIndexOf('</g>', s.indexOf('<ellipse')) + 4;
    let head = s.slice(0, cut), tail = s.slice(cut);
    let n = 0;
    head = head.replace(/<path d="([^"]*)" pathLength="1" class="s (c-[a-z0-9]+)" stroke-width="([\d.]+)"\/>/g, (m, d, c, w) => {
      const k = n++;
      const [dl, t] = k === 0 ? [0, 0.7] : k === 1 ? [0.3, 0.42] : [0.45 + (k - 2) * 0.03, 0.16];
      return `<path d="${d}" pathLength="1" class="s draw ${c}" stroke-width="${w}" style="--d:${dl.toFixed(2)}s;--t:${t}s"/>`;
    });
    tail = tail.replace(/<(path|text|ellipse)\b([^>]*?)class="/g, '<$1$2class="late ');
    return head + tail;
  },
};
for (const k of ['tick1', 'tick2', 'tick3', 'tick4', 'tick5']) {
  prep[k] = (s) => sequence(s, (i) => [i * 0.12, 0.28]).replace('<svg class="tick"', '<svg data-draw class="tick"');
}
for (const [k, fn] of Object.entries(prep)) svgs[k] = fn(svgs[k]);

// ---------------------------------------------------------------- template helpers
const partials = {};
for (const f of fs.readdirSync(path.join(SRC, 'partials'))) partials[f.replace(/\.html$/, '')] = read(path.join(SRC, 'partials', f));

const SHOT_SIZES = {
  main: '(max-width: 640px) 72vw, 300px',
  cairn: '(max-width: 640px) 72vw, 340px',
  small: '(max-width: 420px) 112px, (max-width: 640px) 132px, (max-width: 860px) 170px, (max-width: 1100px) 200px, 230px',
};
const SHOT_KIND = { 'lookback-cairn-explainer-closed': 'cairn', '15-quit-foothold': 'small', '09-kept-shelf-quit': 'small' };
const usedImages = new Set();
const shot = (attrs) => {
  const a = Object.fromEntries([...attrs.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  const sizes = SHOT_SIZES[SHOT_KIND[a.name] || 'main'];
  const set = (ext) => [300, 600].map((w) => { usedImages.add(`${a.name}-${w}.${ext}`); return `${basePath}/img/${a.name}-${w}.${ext} ${w}w`; }).join(', ');
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${basePath}/img/${a.name}-300.jpg" srcset="${set('jpg')}" sizes="${sizes}" width="900" height="1956" loading="lazy" decoding="async" alt="${a.alt}"></picture>`;
};

const render = (tpl, vars) => {
  let out = tpl, prev;
  do {
    prev = out;
    out = out
      .replace(/\{\{> ([\w-]+)\}\}/g, (_, n) => partials[n] ?? fail(`missing partial ${n}`))
      .replace(/\{\{svg:([\w-]+)\}\}/g, (_, n) => svgs[n] ?? fail(`missing svg ${n}`))
      .replace(/\{\{shot ([^}]*)\}\}/g, (_, a) => shot(a))
      .replace(/\{\{([\w.]+)\}\}/g, (m, k) => {
        const raw = get(vars, k);
        if (raw === undefined) fail(`missing value ${k}`);
        return k.startsWith('raw.') || k === 'content' || k === 'page.jsonld' || k === 'inlineScript' || k === 'posthogSnippet' ? raw : esc(raw);
      });
  } while (out !== prev);
  return out;
};
function fail(msg) { throw new Error(msg); }

// ---------------------------------------------------------------- pages
const css = read(path.join(SRC, 'styles.css'));
const js = read(path.join(SRC, 'main.js'));
// Sets "js" so drawings may animate. If main.js never runs (blocked, failed), the class is taken off and every drawing shows finished.
const inlineScript = "if('IntersectionObserver' in window){var d=document.documentElement;d.classList.add('js');window.addEventListener('load',function(){setTimeout(function(){if(window.__chalk===undefined)d.classList.remove('js')},50)})}";
const inlineHash = crypto.createHash('sha256').update(inlineScript).digest('base64');
const posthogOn = Boolean(posthogKey && posthogHost);
const posthogAssetsHost = posthogHost.replace('.i.posthog.com', '-assets.i.posthog.com');
const posthogScript = posthogOn ? `!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
posthog.init(${JSON.stringify(posthogKey)},{api_host:${JSON.stringify(posthogHost)},person_profiles:"identified_only",persistence:"memory",disable_session_recording:true,autocapture:false,capture_pageview:true});
document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a||!window.posthog||!posthog.capture)return;var href=a.href;if(!href)return;if(a.getAttribute("data-ph")==="app_store_clicked"||href.indexOf("apps.apple.com")!==-1){posthog.capture("app_store_clicked",{url:href});return}if(/^https?:/i.test(href)&&href.indexOf(location.origin)!==0){posthog.capture("outbound_click",{url:href})}},true);` : '';
const posthogSnippet = posthogOn ? `<script>${posthogScript}</script>` : '';
const posthogHash = posthogOn ? crypto.createHash('sha256').update(posthogScript).digest('base64') : '';
const scriptSrc = ["'self'", `'sha256-${inlineHash}'`];
if (posthogOn) scriptSrc.push(`'sha256-${posthogHash}'`, posthogAssetsHost);
const connectSrc = posthogOn ? `${posthogHost} ${posthogAssetsHost}` : "'none'";
const csp = [
  "default-src 'self'", `script-src ${scriptSrc.join(' ')}`, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:", "font-src 'self'", `connect-src ${connectSrc}`, "object-src 'none'", "base-uri 'self'", "form-action 'none'",
].join('; ');

const now = new Date();
const base = {
  ...config,
  basePath,
  year: String(now.getFullYear()),
  csp, inlineScript,
  posthogSnippet,
  cssHash: sha(css), jsHash: sha(js),
  ogImageAlt: `${config.appName}: ${config.tagline} A cairn of three chalk stones on a slate board.`,
};

const fmtDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const pages = [];
for (const f of ['index.html', 'privacy.html', 'support.html', '404.html']) {
  const raw = read(path.join(SRC, 'pages', f));
  const m = raw.match(/^<!--page\s*([\s\S]*?)-->\s*/);
  if (!m) fail(`no page meta in ${f}`);
  const meta = JSON.parse(m[1]);
  const body = raw.slice(m[0].length);
  for (const k of ['title', 'description', 'ogTitle', 'ogDescription']) meta[k] = render(meta[k], base);
  pages.push({ file: f, meta, body });
}

const faqFrom = (html) => {
  const list = html.slice(html.indexOf('class="faq__list"'));
  return [...list.matchAll(/<summary><span>([\s\S]*?)<\/span>[\s\S]*?<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map((q) => ({
    '@type': 'Question',
    name: q[1].replace(/<[^>]+>/g, '').trim(),
    acceptedAnswer: { '@type': 'Answer', text: q[2].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim() },
  }));
};
const jsonld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const write = (rel, data) => { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); };

for (const p of pages) {
  const { meta } = p;
  const isHome = meta.id === 'home';
  const vars = {
    ...base,
    page: {
      ...meta,
      home: isHome ? '#top' : `${basePath}/`,
      homeLabel: isHome ? 'top of page' : 'home',
      anchorBase: isHome ? '' : `${basePath}/`,
      updated: meta.updated ? fmtDate(meta.updated) : '',
      jsonld: '',
    },
    updated: meta.updated ? fmtDate(meta.updated) : '',
  };
  const content = render(p.body, vars);
  const blocks = [];
  if ((meta.jsonld || []).includes('app')) {
    blocks.push(jsonld({
      '@context': 'https://schema.org', '@type': 'MobileApplication',
      name: config.appName, description: meta.description, url: `${config.domain}/`,
      operatingSystem: `${config.minOS} or later`, applicationCategory: 'HealthApplication',
      downloadUrl: config.appStoreUrl, isAccessibleForFree: true,
      author: { '@type': 'Person', name: config.copyrightHolder },
    }));
  }
  if ((meta.jsonld || []).includes('faq')) {
    blocks.push(jsonld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqFrom(content) }));
  }
  vars.page.jsonld = blocks.join('\n') + (meta.noindex ? '\n<meta name="robots" content="noindex">' : '');
  vars.content = content;
  let html = render(read(path.join(SRC, 'layout.html')), vars);
  html = html.replace(/\n{3,}/g, '\n\n');
  const outFile = meta.id === 'home' ? 'index.html' : meta.id === 'notfound' ? '404.html' : `${meta.id}/index.html`;
  write(outFile, html);
}

// ---------------------------------------------------------------- static files
write('styles.css', css.replaceAll('url("/fonts/', `url("${basePath}/fonts/`));
write('main.js', js.replace("var root = document.documentElement;", "window.__chalk = true;\n  var root = document.documentElement;"));
write('favicon.svg', read(path.join(SRC, 'favicon.svg')));
const copyDir = (from, to) => {
  for (const f of fs.readdirSync(from)) {
    const s = path.join(from, f), d = path.join(OUT, to, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, path.join(to, f));
    else if (to !== 'img' || usedImages.has(f)) { fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(s, d); }
  }
};
copyDir(path.join(STATIC, 'fonts'), 'fonts');
copyDir(path.join(STATIC, 'img'), 'img');
for (const f of ['favicon-32.png', 'apple-touch-icon.png', 'icon-512.png']) {
  if (fs.existsSync(path.join(STATIC, f))) fs.copyFileSync(path.join(STATIC, f), path.join(OUT, f));
}

const lastmod = now.toISOString().slice(0, 10);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${config.domain}/sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
  ['/', '/privacy/', '/support/'].map((u) => `  <url><loc>${esc(config.domain + u)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')
}\n</urlset>\n`);
write('site.webmanifest', JSON.stringify({
  name: config.appName, short_name: config.appName, description: config.tagline, start_url: `${basePath}/`, display: 'browser',
  background_color: '#1E2A2D', theme_color: '#1E2A2D',
  icons: [
    { src: `${basePath}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' },
    { src: `${basePath}/icon-512.png`, sizes: '512x512', type: 'image/png' },
    { src: `${basePath}/favicon.svg`, sizes: 'any', type: 'image/svg+xml' },
  ],
}, null, 2) + '\n');
write('.nojekyll', '');

// ---------------------------------------------------------------- images rendered with headless Chrome
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const haveChrome = fs.existsSync(CHROME);
const shotHtml = (html, out, w, h, transparent) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chalk-'));
  const file = path.join(tmp, 'page.html');
  fs.writeFileSync(file, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${path.join(tmp, 'profile')}`, '--force-device-scale-factor=1', `--window-size=${w},${h}`, '--virtual-time-budget=4000',
    ...(transparent ? ['--default-background-color=00000000'] : []), `--screenshot=${out}`, 'file://' + file], { stdio: 'ignore' });
  fs.rmSync(tmp, { recursive: true, force: true });
};
const fontData = (f) => `data:font/woff2;base64,${fs.readFileSync(path.join(STATIC, 'fonts', f)).toString('base64')}`;

if (haveChrome && !args.has('--no-og')) {
  const og = render(read(path.join(SRC, 'og.html')), { ...base, raw: { caveat: fontData('caveat-brush.woff2'), atkinson: fontData('atkinson-next.woff2') } });
  const tmpOg = path.join(os.tmpdir(), 'chalk-og.png');
  shotHtml(og, tmpOg, 1200, 630, false);
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', tmpOg, '--out', path.join(OUT, 'og.jpg')], { stdio: 'ignore' });
  fs.copyFileSync(path.join(OUT, 'og.jpg'), path.join(STATIC, 'og-fallback.jpg'));
  console.log('og.jpg rendered');
} else if (fs.existsSync(path.join(STATIC, 'og-fallback.jpg'))) {
  fs.copyFileSync(path.join(STATIC, 'og-fallback.jpg'), path.join(OUT, 'og.jpg'));
  console.log('og.jpg copied from the last render in site/static (Chrome not used; the name in it may be old)');
}
if (haveChrome && args.has('--icons')) {
  const svg = read(path.join(SRC, 'favicon.svg'));
  const page = (s) => `<!doctype html><html><body style="margin:0;background:transparent">${s.replace('<svg ', '<svg width="512" height="512" ')}</body></html>`;
  const tmp512 = path.join(os.tmpdir(), 'chalk-icon-512.png');
  shotHtml(page(svg), tmp512, 512, 512, true);
  fs.copyFileSync(tmp512, path.join(STATIC, 'icon-512.png'));
  execFileSync('sips', ['-z', '32', '32', tmp512, '--out', path.join(STATIC, 'favicon-32.png')], { stdio: 'ignore' });
  const square = svg.replace(/rx="14"/, 'rx="0"');
  const tmpSq = path.join(os.tmpdir(), 'chalk-icon-sq.png');
  shotHtml(page(square), tmpSq, 512, 512, false);
  execFileSync('sips', ['-z', '180', '180', tmpSq, '--out', path.join(STATIC, 'apple-touch-icon.png')], { stdio: 'ignore' });
  for (const f of ['favicon-32.png', 'apple-touch-icon.png', 'icon-512.png']) fs.copyFileSync(path.join(STATIC, f), path.join(OUT, f));
  console.log('icons rendered');
}

// ---------------------------------------------------------------- report
let total = 0;
const walk = (d) => fs.readdirSync(d).forEach((f) => { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : (total += fs.statSync(p).size); });
walk(OUT);
console.log(`built ${pages.length} pages into dist-site/ (${(total / 1024).toFixed(0)} KB in all) for "${config.appName}"`);

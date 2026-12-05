# Lonumo marketing site

A static site for the iPhone app Lonumo (pronounced LOH-noo-moh). Source in `site/`, built output in `dist-site/` (the folder to deploy). No framework, no dependencies, no third-party requests.

## Rename the app or change links

Everything that can change lives in **`site/config.json`**:

| Key | What |
|---|---|
| `appName` | The app's name, used in every page, title, meta tag, the OG image, JSON-LD and the manifest |
| `tagline` | Used in the OG image and the manifest |
| `appStoreUrl` | The App Store link behind every Download button (placeholder now) |
| `domain` | Canonical URLs, Open Graph URLs, robots.txt and sitemap.xml. Planned production domain: `https://lonumo.app` (not bought yet) |
| `basePath` | Prefix for asset and page paths. Use `/lonumo-site` while the site is on GitHub Pages at `https://abhishekgangadhar.github.io/lonumo-site/`. Set it to `""` when `lonumo.app` is connected, then rebuild. |
| `posthogKey`, `posthogHost` | PostHog project key and EU host. When both are set, the build injects a privacy-first snippet (memory persistence, no session recording, page views and outbound clicks only). Clear both to emit nothing. |
| `supportEmail` | The mailto on /support and /privacy (placeholder: support@lonumo.app) |
| `copyrightHolder` | Footer copyright and the privacy page contact line |
| `termsUrl` | Apple's standard licence (Terms of use) |
| `minOS` | The iOS version in the copy |

Prices and `trialDays` may still appear in `site/config.json`, unused. The site does not show prices, trial lengths or currency.

Then rebuild:

```sh
node site/build.mjs
```

That rewrites `dist-site/` completely, including `og.jpg` (rendered with the installed Google Chrome; without Chrome the last rendered image is reused and the build says so). No copy depends on the name, so a rename is that one edit.

Other build flags: `--no-og` skips the OG render, `--icons` re-renders the PNG favicons from `site/src/favicon.svg`.

## Serve locally

```sh
python3 -m http.server 8077 --directory dist-site
# open http://localhost:8077
```

## Layout of the source

```
site/config.json        the swappable values
site/build.mjs          the build (Node 18+, no packages)
site/src/layout.html    the page shell: head, meta, header, footer
site/src/partials/      header, footer, chalk SVG filters
site/src/pages/         index (landing), privacy, support, 404; each starts with a JSON meta block
site/src/svg/           chalk drawings from the design generator (design/mock/_src/gen.py)
site/src/styles.css     all styles; motion only under prefers-reduced-motion: no-preference
site/src/main.js        one-shot drawing observer (the page is complete without it)
site/src/og.html        the Open Graph image template
site/static/            fonts (WOFF2 subsets), optimised screenshots, PNG icons
site/tools/             image pipeline and checks (below)
```

Template tokens: `{{appName}}` and any config key, `{{svg:name}}`, `{{shot name="..." alt="..."}}`, `{{> partial}}`.

## Tools and checks

```sh
bash site/tools/images.sh                 # re-make screenshots (AVIF, WebP, JPEG at 300 and 600 px) with ffmpeg
node site/tools/hard-rules.mjs            # hard-rule scan; result in build/HARD-RULE-GREP.txt
# these need playwright-core (npm i playwright-core in any folder) and the local server running:
NODE_PATH=/path/node_modules node site/tools/validate.mjs       # links, anchors, images, a11y basics, page weights
NODE_PATH=/path/node_modules node site/tools/shoot.mjs http://localhost:8077 shots   # full-page screenshots
NODE_PATH=/path/node_modules node site/tools/motion-check.mjs http://localhost:8077 shots
NODE_PATH=/path/node_modules node site/tools/record.mjs http://localhost:8077 shots/landing-scroll.mp4
```

Build notes: `build/DEVIATIONS.md`, `build/OPEN-QUESTIONS.md`, `build/PRIVACY-FACTS.md`, `build/VALIDATION.txt`. The design is in `design/`.

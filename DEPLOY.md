# Deploying Lonumo

The public site is the static files in `docs/` (a copy of `dist-site/`), served by GitHub Pages from the `lonumo-site` repository.

**Live URL:** https://lonumo.com/

Rebuild and refresh `docs/` before you push:

```sh
node site/build.mjs
rm -rf docs
cp -R dist-site docs
# docs/CNAME must contain lonumo.com
# then commit and push
```

GitHub Pages serves `docs/index.html` at the site root, `docs/privacy/index.html` at `/privacy/`, and `docs/404.html` for unknown paths. A `.nojekyll` file is included so GitHub does not run Jekyll on the files.

DNS is hosted on Cloudflare, **DNS only** (not proxied), so GitHub can issue the HTTPS certificate:

- Apex `lonumo.com`: four A records (`185.199.108.153`, `.109.153`, `.110.153`, `.111.153`) and four AAAA records (`2606:50c0:8000::153` through `8003::153`)
- `www.lonumo.com`: CNAME to `abhishekgangadhar.github.io`

Do not proxy these records (orange cloud) or GitHub cannot complete HTTPS.

## Analytics

The PostHog project key and EU host live in `site/config.json`. The snippet is privacy-first: memory-only persistence (no cookies), no session recording, no person profiles unless identified, and autocapture off except page views and outbound clicks. App Store buttons send `app_store_clicked`. To turn the snippet off, clear both fields and rebuild.

# Deploying Lonumo

The public site is the static files in `docs/` (a copy of `dist-site/`), served by GitHub Pages from the `lonumo-site` repository.

**Live URL today:** https://abhishekgangadhar.github.io/lonumo-site/

Rebuild and refresh `docs/` before you push:

```sh
node site/build.mjs
rm -rf docs
cp -R dist-site docs
# then commit and push
```

GitHub Pages serves `docs/index.html` at the site root, `docs/privacy/index.html` at `/privacy/`, and `docs/404.html` for unknown paths. A `.nojekyll` file is included so GitHub does not run Jekyll on the files.

## Connecting lonumo.app later

The domain is not registered yet. When it is:

1. In `site/config.json`, set `"domain": "https://lonumo.app"` (already set) and `"basePath": ""`.
2. Rebuild (`node site/build.mjs`) and copy `dist-site` to `docs/` again.
3. In the GitHub repo: **Settings → Pages → Custom domain**, enter `lonumo.app`.
4. Add a `docs/CNAME` file containing only:

   ```
   lonumo.app
   ```

   Do not add this file before the DNS is in place, or the `github.io` URL will break.
5. At the DNS host, point the domain at GitHub Pages:

   - For the apex `lonumo.app`, four A records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`, and AAAA records to `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, and `2606:50c0:8003::153`.
   - For `www.lonumo.app`, a CNAME to `abhishekgangadhar.github.io`.
6. Wait for DNS, then enable **Enforce HTTPS** on the Pages settings page.
7. Confirm that https://lonumo.app/, https://lonumo.app/privacy/, https://lonumo.app/support/, and a made-up path (the 404 page) all work.

## Analytics

The PostHog project key and EU host live in `site/config.json`. The snippet is privacy-first: memory-only persistence (no cookies), no session recording, no person profiles unless identified, and autocapture off except page views and outbound clicks. App Store buttons send `app_store_clicked`. To turn the snippet off, clear both fields and rebuild.

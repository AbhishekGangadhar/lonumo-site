# Open questions from the build

Design-phase questions are in design/OPEN-QUESTIONS.md; these are the ones still open after the build, plus new ones.

1. **Prices and trial do not match the app.** The site shows the brief's numbers: 7-day trial, Lifetime $59.99. `HabitOne/Config/HabitOne.storekit` has a 2-week trial (`P2W`) and Lifetime 79.99, and the StoreKit tests assert both. Whatever App Store Connect holds on launch day must match the site. Every price and the trial length live in `site/config.json`, so the fix is one edit and `node site/build.mjs`.
2. **Placeholders to replace before launch** (all in `site/config.json`): `appStoreUrl` (`https://apps.apple.com/app/id0000000000`), `domain` (`https://habitone.example`), `supportEmail` (`support@habitone.example`).
3. **The app's own privacy link** points at `https://habitone.app/privacy` (`HabitOne/Features/Paywall/PurchaseFlow.swift:103`). When the domain is chosen, the app and `config.domain` must agree, and the path must be `/privacy/` (or the host must redirect `/privacy`).
4. **Widgets on the Pro list.** "Cairn widgets for the Home Screen and Lock Screen" is built in code, but `notes/pro.md` says none was placed on a real Home or Lock Screen. Confirm on a device or cut the line.
5. **App Store button.** The chalk plate with plain text is kept (design OPEN-QUESTIONS 3). If Apple's official badge is wanted, it must be downloaded from Apple and used unmodified.
6. **Font licence file.** Both fonts are SIL OFL 1.1 and credited on /support. The OFL asks that the licence travel with redistributed font files; consider adding `OFL.txt` next to the WOFF2 files in `site/static/fonts/` (the text was not available offline here).
7. **Hosting.** The output is plain static files. The host must serve `404.html` for missing paths and directory `index.html` for `/privacy/` and `/support/`. Brotli or gzip compression on the host would cut the HTML (72 KB) and CSS (27 KB) to about a quarter. If the host sets its own security headers, the CSP meta tag can move there.
8. **Backups** (design question 11) are still unverified, so neither page says the data is in an iCloud or Finder backup. The support page says deleting the app deletes the data, which is true either way for the copy on the phone.
9. **Server logs.** The privacy page says the host "may keep basic request logs". Once the host is chosen, check what it logs and for how long, and make that sentence exact.

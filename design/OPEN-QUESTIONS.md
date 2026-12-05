# Open questions

For the CEO and the builder. Each one says what the mock does today, so nothing blocks the build.

## Must be decided before the site goes live

1. **Trial length and Lifetime price do not match the app's code.**
   The brief says: yearly has a 7-day free trial, Lifetime is $59.99. The mock shows exactly that.
   The iOS repo says otherwise in every place I looked: `HabitOne/Config/HabitOne.storekit` (trial `P2W`, Lifetime 79.99), `StoreKitTests` (asserts 14 days and 79.99), `DECISIONS.md` item 3, `RELEASE-NOTES.md`, and the paywall screenshots in `source-assets/shots/paywall-*.jpg` ("14 days free", "$79.99").
   The App Store will show whatever App Store Connect holds. The site must match it on launch day. Until someone confirms, the trial length and all nine prices live in one config block (see DESIGN.md, "Config") so they can be changed in one place.
   Because of this mismatch **the mock uses no paywall screenshot**. If the numbers are settled and new paywall shots are taken, one could go beside the price list.

2. **The App Store link is a placeholder**: `https://apps.apple.com/app/id0000000000`. One config value. The button looks the same either way and says nothing about "coming soon", as the brief asks.

3. **The App Store button.** The mock uses the app's own chalk plate with the words "Download on the App Store" and no Apple logo. Apple's marketing guidelines prefer the official black badge artwork. Decide: keep the chalk plate (fits the page, plain text link), or swap in Apple's official badge SVG (downloaded from Apple, unmodified, with their clear-space rules). I recommend the chalk plate in the hero and close, and no Apple logo drawn by us anywhere.

4. **The name.** Every "HabitOne" in the mock is wrapped in `<span class="app-name">` and no line of copy depends on the name. The wordmark is the name set in Caveat Brush, nothing more. If the name changes, also change: the page title, the OG image, the favicon only if it gains a letter (the proposed favicon is a tally mark, so it survives a rename).

5. **Domain and contact.** The app's paywall links to `https://habitone.app/privacy` (a TODO in `PurchaseFlow.swift`). The site needs a real domain, and the support page needs a real contact address. The mock links to `privacy/` and `support/` and shows no email.

6. **Legal entity for the footer.** The footer has no copyright line because I do not know the seller name that will appear on the App Store. Add "© 2026 <seller>" when known.

## Claims I kept, and what they rest on

7. **"The daily habit is free."** The brief said "one habit is free [verify]". The code has no habit-count gate. What is gated is listed in `ProFeature` (`HabitOne/Purchases/ProGate.swift`): cairn history, replay and stone detail, Pick next plans, the library, windows longer than 21 days, the cairn and Lock Screen widgets, smart reminders, extra board themes, export. Everything else is free, for every habit, one after another. The mock says "One habit in focus, then the next, and the next" under "Always free". If a habit limit is planned for 1.0, that line and the FAQ answer must change.

8. **Features left off the page on purpose**, because the notes say they are not built or not verified: Auto-log (both sources marked "Later"), iCloud sync (not built), StandBy (drawn in the gallery, never placed on a device), extra chalk colours (preview only). The Pro list says "Cairn widgets for the Home Screen and Lock Screen"; `notes/pro.md` says the widgets build but none was placed on a real Home Screen or Lock Screen. Confirm on a device before launch or cut that line.

9. **"No ads."** True by construction (no network code, no packages), but the app's own About text says "no account and no analytics" and does not mention ads. Fine to keep; noting that it is our sentence, not the app's.

10. **"No network needed."** The app makes no network calls of its own. StoreKit talks to Apple when someone opens the paywall or buys. The privacy page should say that plainly. If the line reads as too absolute, cut it to three ticks: no account, no ads, no analytics.

11. **Backups.** The FAQ says the data is "in the app, on your iPhone" and that there is no account and no server. I did not write "it is in your iPhone backup" because nobody verified that the App Group store is included in iCloud or Finder backups. If it is verified, add one sentence; people will ask what happens when they change phones.

12. **Trial reminder.** `notes/pro.md` says the app schedules a local notification two days before the trial ends. With a 7-day trial that would be day 5, if the code derives it from the trial length. The mock does not mention the reminder. If it is confirmed, add "The app reminds you two days before it ends" to the trial FAQ; it is a good honest line.

13. **iOS version.** The FAQ says "iPhone, with iOS 17 or later", from the README. Confirm against the deployment target of the shipped build.

14. **"Why 21 days?"** The answer makes no scientific claim and says so ("a starting window, not a promise that a habit is automatic by then"). Keep it that way; do not add study citations.

## Design choices worth a second opinion

15. **Caveat Brush for headings.** The brief asks for Caveat Brush on hand-drawn headings and numerals. The app itself is stricter (`Typography.swift`: "Tiny accents only; never for body or numbers"; app titles are Atkinson 800 and numerals are drawn chalk glyphs). I followed the brief: display headings and prices are Caveat Brush, everything you read at length is Atkinson. If the CEO wants the site closer to the app, the fallback is Atkinson 800 for h2 and Caveat Brush only for the h1 and hand notes. The mock holds up either way.

16. **The smoking example.** The quit screenshots are the app's own "Smoking / smoke-free" example, which is the clearest case of a day that cannot be judged at noon. If a softer example is wanted on the public page ("Doomscrolling in bed", "Sugar after dinner"), new screenshots are needed; the copy names smoking in two places.

17. **Screenshots carry sample data** (352 days, five stones). The cairn in the closing section is labelled "an example", as the app does. The Look back screenshot is not labelled; its alt text describes it as a screen of the app. If that reads as a claim about a real person, add the hand note "an example" beside it.

18. **Video.** `source-assets/video/onboarding-full-build.mp4` (53 s) is the real onboarding story. The mock does not use it: the page tells the same story with live chalk drawings and real stills, loads faster, and has no player chrome. If a video is wanted, the place for it is a quiet "Watch the first minute" wavy link under the hero button that opens the clip in a `<dialog>`, muted, with controls, never autoplaying.

19. **Scroll-drawn strokes.** In the mock the story drawings are tied to scroll position with CSS view timelines (Chrome and Safari 26; other browsers show the finished drawing). DESIGN.md specifies a one-shot observer for the build instead, so each drawing plays once at the app's real durations. The builder should follow DESIGN.md, not the mock's scrubbing.

20. **Language and region.** One English page. The rupee toggle is manual on purpose (no geo-IP, no script, nothing sent anywhere), which also keeps the privacy claims simple.

21. **The rupee sign is in neither font.** Atkinson Hyperlegible Next and Caveat Brush both lack U+20B9 (checked in their cmap tables). The brief asks for the real character, so the mock keeps it as text and lets that single glyph fall back to the system face, sized and weighted to sit with the digits (`.rs` in the stylesheet). It looks acceptable on Apple devices; on other systems the fallback glyph will differ. Alternatives, if this is not good enough: (a) a hand-drawn chalk rupee as inline SVG with the real character kept as visually hidden text for screen readers and copy and paste, or (b) show rupee prices wholly in Atkinson 800 instead of Caveat Brush so the fallback glyph has a closer neighbour. I would pick (a) for the three large prices only.

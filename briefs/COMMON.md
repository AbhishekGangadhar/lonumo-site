# HabitOne marketing site: common brief

Project: ~/Projects/habitone-site (git repo, separate from the iOS app at ~/Projects/habitone-ios, which you must treat as READ-ONLY).
Do NOT touch App Store Connect, the iOS project, or anything outside ~/Projects/habitone-site. Do NOT deploy anywhere. Do not publish, send or post anything.
Progress file: ~/Projects/habitone-site/PROGRESS.md. Append one line per milestone (`HH:MM who: what`). If you were cut off before, read it and the files that exist, then continue instead of redoing work.
Commit to git in this repo at each milestone.

## The product
HabitOne is a native iOS habit tracker. One habit in focus at a time, in 21-day rounds. Quitting a habit has the same weight as building one. When you finish a habit the app recommends the next one, and what you have finished compounds into a cairn (a small stack of stones left to mark the way; each habit you finish adds one). Design is the moat: a "Pen & Chalk" slate chalkboard look, hand-drawn chalk strokes, a quiet voice. Local only: data stays on the device, no account, no network.
The app name is NOT locked ("HabitOne" is a working name). The site must read well under a different name, so all copy should reference the name through one variable/config and avoid puns that only work with this name.

## Story the page tells (this is the onboarding story from the app)
Every January, a list of ten New Year's resolutions. By February, wiped. Willpower is one stick of chalk: spread it across ten things and it wears to a stub. So: one habit at a time, Day 0 then 21 days. Building a habit: you press "Done for today". Quitting a habit: at 6pm there is nothing to press; at 11:30pm a grey "I slipped today" if it happened; at 8am the next morning "Was yesterday smoke-free?" and a Yes counts the day. You set it down, and it is kept. Each finished habit adds a stone to your cairn, and it only grows. Quit habits are treated exactly as seriously as build habits.
Real source material to READ (read-only):
- ~/Projects/habitone-ios/onboarding-stories/ (the 5 concepts, COMPARISON.md; the chosen one is concept-1 merged with concept-5) and ~/Projects/habitone-ios/HabitOne/Features/Onboarding/ (the real onboarding copy in the Swift source)
- ~/Projects/habitone-ios/design/DESIGN-SPEC.md, ~/Projects/habitone-ios/HabitOneShared/DesignSystem/ (Palette.swift, Typography.swift, Motion.swift, Spacing.swift: the real design tokens), ~/Projects/habitone-ios/HabitOneShared/Chalk/ (how chalk strokes are drawn), ~/Projects/habitone-ios/DECISIONS.md, notes/cairn.md, notes/b3-onboard.md, notes/b4-fixes.md, RELEASE-NOTES.md, README.md. An ANIMATIONS.md is not present; the animation intent lives in Motion.swift and the onboarding notes and Story/ folder.
- Fonts: ~/Projects/habitone-site/fonts/ (Atkinson Hyperlegible Next variable, Caveat Brush). Those are the only two fonts.
- Real app screenshots (JPEG, 900px wide, 1206x2622 aspect) in ~/Projects/habitone-site/source-assets/shots/ and onboarding stills in source-assets/onboarding/, screen recordings in source-assets/video/. LOOK at them (use your image reading) before designing: use them as the real product shots.

## Pricing (show exactly this)
- Yearly $29.99 per year, with a 7-day free trial (preselected, "Best value" in the app)
- Monthly $4.99 per month
- Lifetime $59.99 once
- India: yearly Rs 1,499, monthly Rs 299, lifetime Rs 3,999 (write the rupee sign as the real character).
Purchases are handled by Apple (StoreKit). The app is free to download, one habit is free [verify in ~/Projects/habitone-ios/HabitOneShared/Pro and notes/pro.md what is actually free vs Pro; state only what the code does].
CTA: "Download on the App Store" button linking to a PLACEHOLDER URL (there is no live listing yet). Use https://apps.apple.com/app/id0000000000 style placeholder held in config, and show "Coming soon to the App Store" wording is NOT needed; the button just is the CTA, but the config makes the link easy to swap.

## HARD RULES (a grep and a visual check will be run on the output)
- Pen & Chalk chalkboard look matching the app: dark slate board, chalk-white strokes, chalk dust, hand-drawn line quality. Use the app's real palette from Palette.swift.
- Fonts: ONLY Atkinson Hyperlegible Next (body, UI) and Caveat Brush (hand-drawn headings and numerals). BANNED: Outfit, Figtree, Fredoka, Nunito, Inter, system-ui-as-a-design-font, Google Fonts links. Self-host the two font files.
- NO red anywhere (no red hues, no error-red). Slips and misses are grey. NO cream or beige backgrounds. 
- NO exclamation marks anywhere in visible copy, alt text, meta, or code comments in shipped files.
- No streak shame, no guilt copy ("don't break the chain" etc.), no fire emoji, no urgency or scarcity tricks, no fake testimonials, no fake review counts or ratings, no made-up user numbers or press logos.
- No bar charts, no skyline-like block charts.
- Calm tone. Short sentences. Plain words.
- Never claim features the app does not have. Check the code and notes when unsure.
- Accessibility: contrast AA at least, real text (not text-in-images), alt text on screenshots, visible focus rings, prefers-reduced-motion respected, keyboard operable.

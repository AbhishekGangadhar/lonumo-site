# HabitOne landing page: design

Phase 1 deliverable. The visual source of truth is `mock/index.html` + `mock/styles.css`; this document says why it looks that way and gives the builder every word, token and timing. Screenshots of the mock are in `shots/`. Decisions that are not mine to make are in `OPEN-QUESTIONS.md`.

`{name}` below means the app name from config. It is "HabitOne" today and may change.

---

## 1. Concept

**The page is the board.** Not a website about a chalkboard app: one continuous slate board, written on from top to bottom in the order the app's own onboarding tells its story.

**The one idea:** ten resolutions get wiped, one stroke stays. The hero shows exactly that, once, in under five seconds: a January list is chalked up, struck through, wiped to a smear, and one heavy chalk stroke is drawn beside it. Everything after the hero is that one stroke followed forward: it becomes Day 0, then a tally of 21, then a stone, then a cairn.

**Where the boldness is spent:** the hero drawing, and the fact that nothing on the page is a card. Screens are not shown in device mockups; they are chalk-outlined areas of the same board. Prices are a chalked price list, not three pricing cards. Section markers are tally marks, so the page counts itself. Everything else is quiet: one text column, one accent per habit kind, a lot of empty board.

**What it must never look like:** a SaaS template (gradient hero, three feature cards, logo row, testimonial slider). There are no gradients as decoration, no drop shadows, no icons in circles, no stats row, no testimonials, no press logos.

**Voice:** the app's. Short sentences, plain words, no exclamation marks, no urgency. Where the app already has a sentence for something, the page uses that sentence (sources are noted in section 3).

### Design plan in brief

| Axis | Choice |
|---|---|
| Colour | Slate Board `#1E2A2D` everywhere. Chalk White `#F2F4F3` ink. Sky `#8EC8F0` for building and for the one action. Sun `#F4D35E` for quitting. Grey `#A4A7A9` only for slips. Mint, Lilac, Tangerine appear only inside the cairn. |
| Type | Caveat Brush for headings, hand notes, prices. Atkinson Hyperlegible Next 600 to 800 for everything read at length. Nothing else. |
| Layout | Left-aligned, asymmetric, two unequal columns that swap sides beat by beat; collapses to "drawing first, words under it", which is the layout of the app's own story screens. |
| Line | Every rule, outline and underline is hand-drawn: wobbled paths with chalk grain. No CSS box borders at rest except hairline dividers in lists. |
| Motion | One orchestrated moment (the hero). After that, drawings are drawn once as they arrive. Nothing loops. Nothing slides in. |

---

## 2. Config (one place for everything that may change)

The builder keeps these in a single config module and renders from it. No literal name, price or store URL anywhere else.

```js
export const site = {
  name: "HabitOne",                                   // working name, not locked
  appStoreUrl: "https://apps.apple.com/app/id0000000000",   // placeholder
  termsUrl: "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/",
  trialDays: 7,                                       // see OPEN-QUESTIONS 1
  windowDays: 21,
  minOS: "iOS 17",
  prices: {
    us: { yearly: "$29.99", yearlyPerMonth: "$2.50", monthly: "$4.99", lifetime: "$59.99" },
    in: { yearly: "₹1,499", yearlyPerMonth: "₹125",  monthly: "₹299",  lifetime: "₹3,999" },
  },
};
```

`yearlyPerMonth` is the yearly price divided by 12, the way the app's paywall shows it (`PlanMath.monthlyEquivalent`). Copy rule: no pun or phrase may depend on the name. "One habit at a time" is a description of the product, not a play on "HabitOne", and reads the same under any name.

---

## 3. Structure and exact copy

Sections in order. Headings marked H are Caveat Brush. Copy that comes from the app is marked with its source (`StoryCopy` = `HabitOne/Features/Onboarding/Story/StoryModel.swift`).

### 3.0 Top bar

Not sticky. It scrolls away with the board.

- Wordmark: `{name}` in Caveat Brush, links to top.
- Links (hidden under 1100 px): `How it works` (to the story), `Pricing`, `Questions`.
- Button, small chalk plate: `Download` → `appStoreUrl`.
- Skip link, first in the DOM: `Skip to the page`.

### 3.1 Hero

- H1: **One habit at a time.** (two lines: "One habit" / "at a time.")
- Lede: Every January, a list of ten. By February, the board is wiped. `{name}` gives your whole effort to one habit for 21 days. Build it or quit it. Then you choose the next.
- Button, chalk plate: **Download on the App Store** → `appStoreUrl`
- Note under the button: Free to download. For iPhone.
- Drawing (right; above the words on small screens): the January board. See section 4.

### 3.2 The story (`#how`)

Each beat opens with a small chalk tally: one stroke, two, three, four, then a full gate of five. They are decoration for sighted readers (`aria-hidden`); the headings carry the order.

**Beat 1 · tally of one**
- H2: **Willpower is one stick of chalk.** (`StoryCopy`)
- Body: Spread over ten habits, it is worn to a stub and every mark is thin. Given to one, it leaves a mark that stays. (`StoryCopy`)
- Drawing: ten thin marks under a brace, "a tenth each"; a stub of chalk, "a stub"; then one heavy Sky stroke with the whole stick beside it, "all of it, to one".

**Beat 2 · tally of two**
- H2: **Today is Day 0. Then 21 days.** (`StoryCopy`)
- Body: Short enough to finish. Long enough to stick. Then the habit is kept, and you choose the next. (`StoryCopy`)
- Drawing: a tally of 22 Sky strokes (the start day, then 21) in gates of five, inside a dashed ring. Hand labels "start day" with an arrow, and "day 21".
- Hand note under it: or pick 14 days, if that suits the habit better

**Beat 3 · tally of three**
- H2: **Building a habit.** (`StoryCopy`)
- Body: When you have done it, tap **Done today**. One chalk stroke, and that is the whole job. (`StoryCopy`)
- Quiet line: A mark on a board, the way people have always counted days.
- Time label above the screen: sun glyph, "7:30 am"
- Screen: `today-after-first-session-release.jpg`
- Hand note with arrow beside the screen: one stroke, and the day is marked

**Beat 4 · tally of four**
- H2: **Quitting has no moment to mark.** (`StoryCopy`)
- Body: A day without smoking is only known once it is over. So a quit habit is counted differently, and just as seriously.
- A dotted trail runs left to right behind three time labels. Under each, a screen, an h3 and a line:

| Time | Screen | h3 | Line |
|---|---|---|---|
| sun, 6:00 pm | `02-quit-midday.jpg` | Nothing to press. | At six in the evening you have not smoked. But the day is not over, so there is no button that says you did it. |
| moon, 11:30 pm | `04-quit-slipped-today.jpg` | Some nights, it happens. | One tap on **I slipped today**. No lecture. A grey mark goes beside your count, and your count is exactly where it was. |
| sun, 8:00 am | `03-quit-checkin.jpg` | After a good day, one question. | *Was yesterday smoke-free?* (Caveat Brush) Yes is the stroke. If you already marked a slip, the app does not ask. |

**The equals line (no tally marker; it closes beats 3 and 4)**
- H2: **Same marks, same count, same weight.** (the app's line on the Build or quit screen, `OnboardingSteps.swift`)
- Three small figures on one baseline, each with a hairline and a caption:
  - Sky tally of seven. **Read 10 pages** / Building. 7 days counted.
  - Sun tally of seven, same size, same weight. **Smoke-free** / Quitting. 7 days counted.
  - Grey loop and pebble. **A slip** / A grey loop and a pebble. It never erases anything and never changes a count.

This is where quit habits are shown as equals: the two tallies are the same drawing in two chalks, side by side, at the same size. The quit beat is also longer than the build beat on purpose (three screens against one). The quit model is the part of the app nobody else has.

**Beat 5 · a full gate of five (`#cairn`)**
- H2: **You set it down. It is kept.** (`StoryCopy`)
- Body: When the 21 days are done, the habit becomes a stone. The next habit you finish goes on top. The stack is your cairn, and it only grows.
- Disclosure, closed by default, same wording and behaviour as Look back in the app: **What's a cairn?** → A cairn is a small stack of stones left to mark the way. Each habit you finish adds one. (`StoryCopy.cairnMeaning`)
- Screen: `lookback-cairn-explainer-closed.jpg`
- Hand note with arrow: quit habits and build habits, in one stack
- Two smaller rows under it, screen left, words right:
  - `15-quit-foothold.jpg` · h3 **Day 21 is called Foothold.** · The stone lands. Then you choose your next habit, or keep going with this one. Either way, every counted day stays.
  - `09-kept-shelf-quit.jpg` · h3 **Finished habits rest on the Kept shelf.** · One tap keeps a kept habit counting, and its stone keeps growing. The board stays clear for the one habit in focus.

### 3.3 Free and Pro (`#pricing`)

- H2: **Free to keep. Pro adds depth.**
- Body: The app is free to download, and the daily habit is free for as long as you use it. Free never takes away progress. (last sentence is the paywall's own)

Two lists, hairline under each h3, hand-drawn ticks (Mint for free, Sky for Pro):

**Always free**
1. One habit in focus, then the next, and the next
2. Logging, slips and the morning check-in
3. 14 and 21 day windows, for every habit
4. Foothold, your cairn and the Kept shelf
5. One suggestion for your next habit, or write your own
6. The Today widget and one daily reminder
7. The slate board and eight chalk colours

**`{name}` Pro adds**
1. Full cairn history, back to any date
2. Plans for your next three habits, and a library of 40
3. Longer windows: 30, 66, or any length from 7 to 90 days
4. Cairn widgets for the Home Screen and Lock Screen
5. Smart reminders, with quiet hours
6. Four more slate boards
7. Export as JSON, CSV or a printable cairn poster

Both lists come from `ProFeature` in `HabitOne/Purchases/ProGate.swift` (`points` and `staysFree`). Not listed, because not built: Auto-log, iCloud sync, StandBy, extra chalks.

**The price list.** One chalk-outlined panel. Inside it:

- Toggle (radio group, legend "Prices in"): `Dollars` (default) · `Rupees`
- Three rows. Plan name in Caveat Brush on the left, a dotted leader, the price in Caveat Brush on the right with its period in Atkinson, one line under the name.

| Plan | Tag | Price (Dollars) | Price (Rupees) | Line under the name |
|---|---|---|---|---|
| Yearly | Best value | $29.99 a year | ₹1,499 a year | **7 days free**, then $2.50 (₹125) a month, billed yearly. |
| Monthly | | $4.99 a month | ₹299 a month | Billed each month. |
| Lifetime | | $59.99 once | ₹3,999 once | Pay once. No subscription. |

- Fine print under the panel: Purchases are handled by Apple. The App Store shows the price for your country, and it may differ from the prices here. Cancel any time in Settings, under your Apple ID subscriptions.

Rules for this section: the rows are not buttons and nothing is selectable (buying happens in the app). No "most popular", no strike-through prices, no countdown, no "save 50%". "Best value" is the only tag, because the app itself shows it. The toggle works with no script: two radio inputs and `:has()`; where `:has()` is missing, both currencies show side by side and the toggle is hidden.

### 3.4 Privacy (`#privacy`)

- H2: **It stays on your iPhone.**
- Lede: Everything you log stays on your iPhone. Nothing is sent anywhere.
- Four ticks: No account · No ads · No analytics · No network needed
- Quiet line: Reminders are local notifications. Purchases go through the App Store. [Read the privacy page](privacy/) (wavy underline, as the app's `WavyLink`)

Source: the app's About text ("Everything you log stays on this iPhone. There is no account and no analytics, and nothing is sent anywhere. Reminders are local notifications. Purchases go through the App Store.") and the README ("no network, no analytics, no packages"). Say nothing beyond this: no "encrypted", no "secure", no compliance badges.

### 3.5 Questions (`#questions`)

- H2: **Questions**
- Under it: Something else on your mind? [Ask on the support page](support/)
- Nine `<details>`, all closed. Summary is the question; a hand-drawn plus loses its upright when open.

1. **Why only one habit at a time?**
   Because effort is one supply. Spread over ten habits, each one gets a thin mark. Given to one, it holds. You still end up with many habits. You just start them one after another.
2. **Why 21 days?**
   It is short enough to finish and long enough to stick. It is a starting window, not a promise that a habit is automatic by then. You can pick 14 days instead. Longer windows are part of Pro.
3. **What happens after the 21 days?**
   The habit's stone lands on your cairn. You can choose your next habit or keep going with this one. A finished habit moves to the Kept shelf, where one tap a day keeps it counting.
4. **How does quitting a habit work?**
   A quit day is only known once it is over. So during the day there is nothing to press, only a quiet **I slipped today** if you need it. The next morning the app asks one question about yesterday. Yes counts the day.
5. **What if I slip, or miss a day?**
   A slip is a grey mark beside your count. It never erases anything and never changes a count. A day you do not log is simply not counted. Nothing resets.
6. **What is free, and what is Pro?**
   The daily habit is free: logging, the check-in, 14 and 21 day windows, your cairn, the Kept shelf, one widget and one reminder. Pro adds history, plans, longer windows, more widgets, smart reminders, more boards and export. Pro never locks anything you already made.
7. **How do the free trial and cancelling work?**
   The yearly plan starts with 7 days free. Nothing is charged during the trial. Apple handles the purchase, and you can cancel any time in Settings, under your Apple ID subscriptions. If you cancel, your habits and counted days stay.
8. **Where is my data?**
   In the app, on your iPhone. There is no account and no server, so there is nothing to sign in to. Pro can export everything as a file.
9. **Which devices does it run on?**
   iPhone, with iOS 17 or later.

The builder also emits these nine as `FAQPage` structured data (section 13).

### 3.6 Close

- Drawing (left): the example cairn. See section 6.
- H2 at display size: **Start with one.**
- Line: You can change anything later. (both from `StoryCopy`, the pick screen)
- Button: **Download on the App Store** → `appStoreUrl`
- Note: Free to download. For iPhone.

### 3.7 Footer

The app's chalk tray: a thin ledge across the full width with three sticks of chalk lying on it (white, Sky, Sun), then a Board Deep band.

- Wordmark `{name}`
- Links: `Privacy` · `Support` · `Terms of use` (Apple's standard licence, `termsUrl`, the same link the paywall uses)
- Fine print: iPhone and App Store are trademarks of Apple Inc.
- The font licences (both SIL OFL) are credited on the Support page, as in the app's About screen.

---

## 4. The hero in detail

**On screen at 1440:** top bar; then two columns. Left: the H1 at about 132 px in Caveat Brush, chalk white, two lines; the lede in muted Atkinson, four lines; the Sky plate; the note. Right: the drawing, about 620 px wide, no frame. The left edge of the H1 and the wordmark share one margin. Nothing else. The first screen holds only these.

**The drawing (inline SVG, 600 × 520 units):**
- Hand label "1 Jan" top left; "Feb" under it.
- Ten rows, each a wobbly chalk tick box and a resolution in Caveat Brush: Run, Read more, Sleep early, No sugar, Meditate, Save money, Journal, Less phone, Drink water, Learn guitar (the app's list, `StoryCopy.resolutions`).
- Seven are struck through. Then the whole column of words is wiped to a pale smear. The ten tick boxes stay, empty and sharp.
- Two broad, faint smear marks cross the list where the felt passed.
- To the right, one heavy Sky stroke, full height of the list, with a little chalk dust at its foot, and a hand note "Day 0" with a curved arrow.
- A hand-drawn ground line under everything.

**The first five seconds** (motion allowed):

| t (s) | What happens | Duration, easing |
|---|---|---|
| 0.00 | Headline, lede and button are already there. They never animate. | |
| 0.15 to 1.35 | The ten resolutions are written, top to bottom, 110 ms apart. | 220 ms each, `--ease-std` (mock: fade; build: left-to-right write-in, see 9) |
| 1.60 to 2.46 | Seven strike lines are drawn, 100 ms apart. | 260 ms each, `--ease-chalk` |
| 2.70 to 3.65 | Two passes of the felt (wide smear strokes, 2.70 and 3.15), while the words blur and fade to 20%. | 500 ms per pass, `--ease-chalk`; the wipe itself 900 ms, `--ease-slow` |
| 3.30 | "Feb" appears under "1 Jan". | 240 ms, `--ease-std` |
| 3.90 | The one heavy stroke is drawn, top to bottom. | 340 ms, `--ease-chalk` |
| 4.15 | Dust settles at its foot. | 500 ms fade |
| 4.35 | "Day 0" and its arrow. | 400 ms fade |
| 4.75 | Still. It never replays, loops or reacts to scroll. | |

**How it should feel:** somebody writes a hopeful list quickly, crosses most of it out, wipes it with two tired strokes, and then makes one deliberate mark. The page's largest type has been sitting there calmly the whole time, saying what that mark means. The viewer has understood the product before reading the lede.

The four key frames are in `shots/hero-motion-frames.png`.

**Reduced motion:** the finished board is shown from the first frame (smeared list, empty boxes, "Feb", the stroke, "Day 0"). No fades, no drawing.

**No script, slow network, fonts late:** the finished board is the base CSS state; animation only adds to it. With `font-display: swap` the list may flash in the fallback face for a moment; the two font files are preloaded to keep that short.

---

## 5. The scroll story

The page is the app's onboarding, laid end to end. The merged flow the app ships (concept 1 as the spine, concept 5 for the day) maps like this:

| App story screen | On the page |
|---|---|
| 1 Every January, a list. 2 By February, the board is wiped. | Hero drawing and lede |
| 3 Willpower is one stick of chalk. | Beat 1 |
| 4 Today is Day 0. Then 21 days. | Beat 2 |
| 5 Building a habit. | Beat 3, with the real Today screen |
| 6 Quitting has no moment to mark. 7 Some nights, it happens. 8 After a good day, one question. | Beat 4: one day, three real screens under a dotted trail |
| (Build or quit: "Same marks, same count, same weight.") | The equals line |
| 9 You set it down. It is kept. | Beat 5, with Look back, Foothold and Kept |
| 10 Pick your one habit | Close: "Start with one." |

**How the list fails.** In the hero, by being wiped. The words do not vanish: they stay as a smear behind everything that follows, the way a wiped board keeps its ghost. The app's line "next January, the same list again" is not repeated; the smear says it.

**How one habit compounds.** By the same mark growing through the page: one stroke (hero) → the same stroke as Day 0 at the head of a tally of 22 (beat 2) → a single stroke and "1 day counted" on the real Today screen, with the first small stone under it (beat 3) → seven strokes, twice (equals line) → a stone marked 22 landing (Foothold screen) → five stones, 352 days (Look back screen) → the drawn cairn with a dotted outline on top, "your next stone" (close). Sky carries through all of it.

**How quit habits appear as equals.**
1. The H1's lede says "Build it or quit it" in one breath.
2. Beat 4 gets more room than beat 3, and its copy says "counted differently, and just as seriously".
3. The equals line draws the two tallies identically, in two chalks.
4. In the cairn, the hand note points at the real screenshot: "quit habits and build habits, in one stack". The largest stone in that real cairn is a quit habit.
5. No language of sin or failure anywhere. The quit example is named for what is gained ("Smoke-free").

**Slips** are grey and small every time they appear: the loop in the 11:30 pm screen, the grey figure in the equals line, the pebble at the foot of the closing cairn. They are never the subject of a headline.

---

## 6. The cairn explainer

Three layers, from light to full:

1. **In the copy:** "the habit becomes a stone. The next habit you finish goes on top. The stack is your cairn, and it only grows." Nobody needs to open anything to follow the page.
2. **The disclosure** "What's a cairn?" with the app's one-sentence definition. It mirrors the control on the app's Look back screen, which is visible in the screenshot right beside it.
3. **The closing drawing** (inline SVG, 600 × 500): the app's own example cairn from story screen 9. A ground line and a ruler with ticks; three chalk-filled stones stacked, Sun 64, Sky 43, Mint 22, numerals in Caveat Brush in On Chalk; one grey pebble at the foot; a dotted outline of a stone on top with the hand note "your next stone"; hand notes "it only grows" and "a cairn" with an arrow; small labels "an example" and "marks the way"; a dotted trail with an arrowhead going past under the ground line.

It is labelled "an example" because it is not the visitor's. No bars, no columns: stones are rounded, uneven, and different widths, and they are stacked, not charted.

---

## 7. Screens: which, where, and how they are framed

All from `source-assets/shots/`, 900 × 1956. Serve as AVIF/WebP with JPEG fallback, `width`/`height` set, `loading="lazy"` on all (none is above the fold), `sizes` matched to the widths below.

| Where | File | Shown at (1440 / 390) |
|---|---|---|
| Beat 3, Building | `today-after-first-session-release.jpg` | 300 / 245 px wide |
| Beat 4, 6:00 pm | `02-quit-midday.jpg` | 300 / 245 |
| Beat 4, 11:30 pm | `04-quit-slipped-today.jpg` | 300 / 245 |
| Beat 4, 8:00 am | `03-quit-checkin.jpg` | 300 / 245 |
| Beat 5, cairn | `lookback-cairn-explainer-closed.jpg` | 340 / 245 |
| Beat 5, Foothold | `15-quit-foothold.jpg` | 230 / 132 |
| Beat 5, Kept shelf | `09-kept-shelf-quit.jpg` | 230 / 132 |

Good alternates if any is retaken: `08-today-kept-quit-rows.jpg` (Day 21 of a build habit), `05-quit-day21-checkin.jpg` (the Yes that reaches Foothold), `11-widgets-checkin.jpg` (the Today widget). Not used: every `paywall-*` and `soft-paywall*` shot (they show a 14-day trial and other prices; OPEN-QUESTIONS 1), the menu sheets, the onboarding stills (the page redraws that story live instead of showing pictures of it).

**The frame: drawn on, not put in a device.** No phone bezel, no notch art, no shadow, no tilt, no glass. The screenshot's own background is the page's board colour, so the screen reads as an area of the same board. Treatment:

- The image is clipped to a rounded rectangle, radius 13.5% of width / 6.2% of height (close to the display corners).
- 9 px outside it (7 px on the small ones) runs a chalk line: 2.6 px, Chalk White at 92%, wobbled and grained with the `#outline` filter. It looks like somebody drew a box round that part of the board.
- Notes are written beside it in Caveat Brush with a hand-drawn arrow, tilted 3 degrees.
- Time labels sit above it, on the trail.

Alt text for each is in the mock and must stay complete: it says what the screen shows and reads out the words on it, since those words are the product.

---

## 8. Tokens

All from the app. Colour: `Palette.swift`. Type sizes for UI text: `Typography.swift`. Spacing and radii: `Spacing.swift`. Motion: `Motion.swift`. The mock's `:root` block is the reference; reproduced here.

```css
:root {
  /* board */
  --board: #1E2A2D;          /* Slate Board, the only page background */
  --board-deep: #151E20;     /* chalk tray front, footer band */
  --board-raised: #27363A;   /* reserved: dialogs, if any */
  --board-line: rgba(242, 244, 243, 0.22);   /* hairline dividers */
  --ledge: #33454A;          /* the tray's lip (site only, between board and raised) */
  /* ink */
  --ink: #F2F4F3;            /* Chalk White */
  --muted: #C3CDCE;          /* secondary text */
  --on-chalk: #182326;       /* text on any chalk-filled plate or stone */
  /* habit chalks */
  --sky: #8EC8F0;            /* building; the one action colour */
  --sun: #F4D35E;            /* quitting; focus ring */
  --mint: #8EE3C6;
  --lilac: #C4B3F7;
  --tangerine: #F6A24D;
  --lime: #CFE77A;
  --aqua: #4FB9C9;
  /* slip */
  --slip: #A4A7A9;           /* neutral grey: loops and pebbles only */

  /* type */
  --ui: "Atkinson Hyperlegible Next", sans-serif;
  --hand: "Caveat Brush", cursive;
  --fs-display: clamp(4rem, 2.2rem + 7.4vw, 8.25rem);     /* h1, closing h2 */
  --fs-display-2: clamp(2.6rem, 1.7rem + 3.4vw, 4.5rem);  /* h2 */
  --fs-lede: clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem);
  --fs-body: clamp(1.0625rem, 1.02rem + 0.2vw, 1.125rem);
  --fs-h3: 1.3125rem;        /* the app's title style: 21 / 26, weight 800 */
  --fs-small: 0.9375rem;
  --fs-note: clamp(1.375rem, 1.2rem + 0.6vw, 1.75rem);    /* hand notes */

  /* spacing: 4 px base, as Spacing.swift */
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 20px; --s6: 24px; --s8: 32px;
  --s10: 40px; --s12: 48px; --s16: 64px; --s24: 96px; --s32: 128px; --s40: 160px;
  --gutter: clamp(24px, 6vw, 96px);
  --air: clamp(96px, 13vw, 200px);     /* between sections */
  --measure: 34rem;                    /* text column */

  /* radii, as Radii */
  --r-s: 9px; --r-m: 12px; --r-l: 16px; --r-xl: 28px;

  /* motion, as Motion.swift */
  --ease-std: cubic-bezier(0.2, 0.8, 0.2, 1);      /* fades, rises */
  --ease-chalk: cubic-bezier(0.3, 0, 0.15, 1);     /* anything drawn as a stroke */
  --ease-slow: cubic-bezier(0.4, 0, 0.2, 1);       /* the wipe, unhurried marks */
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
  --t-press: 90ms; --t-quick: 180ms; --t-fade: 240ms; --t-stroke: 280ms; --t-settle: 420ms; --t-draw: 700ms;
}
```

**Colour rules**
- One background. No section gets a tinted panel; rhythm comes from space and from drawings.
- Sky is the only fill colour for buttons. Sun is for quit-habit marks and the focus ring. A page view should never show more than Sky, Sun and grey outside the cairn.
- Grey (`--slip`) is only ever a slip. Do not use it for disabled states, borders or body text.
- The palette has no error colour and the page has no error states. Rose and Peach from the kit are not used on the site: they sit close to the warm end, and the hard rule is easier to keep without them.
- Stroke widths, from `StrokeWidth`: rule 1.5, outline 2.4, ring 2.8, tally 6.8, slip 8.4 (scaled with each drawing).

**Type rules**
- Caveat Brush: h1, h2, plan names, prices, hand notes, time labels, the question quoted in beat 4, text inside drawings. Always weight 400, never letter-spaced, never all caps. Minimum 21 px.
- Atkinson Hyperlegible Next: everything else. Body 600, links and labels 700, h3 and buttons 800. Never lighter than 600 (the app's rule; lighter weights go thin on slate).
- Line height 1.6 for body, 0.92 to 1.0 for display. `text-wrap: balance` on headings. Text column never wider than 34 rem (44 rem for the two wide intros).
- Sentence case everywhere. No uppercase labels, no eyebrows above headings.

**Fonts.** Self-hosted from `fonts/`: `AtkinsonHyperlegibleNext-Variable.ttf` (weight axis, declare `font-weight: 200 800`) and `CaveatBrush-Regular.ttf`. The builder converts both to WOFF2 (subset to Latin and typographic punctuation). **Neither font contains the rupee sign (U+20B9)**; I checked both cmap tables. The page still writes the real character. In the mock it sits in `<span class="rs">`, set in the UI stack at weight 800 and 0.6 em beside Caveat Brush digits, so that one glyph falls back to the system face and is sized to match (see OPEN-QUESTIONS 21). `font-display: swap`, both preloaded. No third-party font host, no other families, fallback stack is generic only (`sans-serif`, `cursive`).

**The chalk itself (three SVG filters, defined once per page)**
- `#chalk` for strokes: low-frequency turbulence displaces the edge by about 2.4 px, then a high-frequency grain mask (alpha = 2.62 − 3.4 × noise at frequency 0.95, the app's `ChalkGrain.stroke` numbers) eats small holes in it.
- `#chalkfill` for filled stones (lighter grain, as `ChalkGrain.fill`).
- `#rough` for button plates and `#outline` for the lines round screens and the price list (stronger wobble, same grain).
- The board: `--board` plus a 240 px tiled speckle at 20% and three very faint off-white radial hazes (2.8% to 4.5%), like a board that has been wiped many times. No vignette band, no gradient you can see as a gradient.
- Every hand-drawn path is generated from seeded jitter and Catmull-Rom smoothing, a port of the app's `Wobble.swift`. The generator is `mock/_src/gen.py`; its output is in `mock/_src/svg/`.

---

## 9. Motion spec

Principles, from the app: marks appear by being drawn, never by scaling or sliding. One thing moves at a time. Nothing loops. Nothing is erased except the January list, which is the other approach's board.

Trigger for everything outside the hero, **in the build**: an `IntersectionObserver` adds `.is-drawn` to a figure once, when 35% of it is visible, and never removes it. (The mock approximates this with CSS view timelines tied to scroll position; the build should not scrub.) Without script, everything is in its finished state.

| # | Element | What draws | Duration, easing | Trigger | Reduced motion |
|---|---|---|---|---|---|
| M1 | Hero list | Ten words written top to bottom, 110 ms apart. Build: reveal each with a left-to-right clip so it reads as writing. | 220 ms each, `--ease-std` | Page load, t = 0.15 s | Shown finished (wiped) |
| M2 | Hero strikes | Seven lines, `stroke-dashoffset` 1 → 0, 100 ms apart | 260 ms each, `--ease-chalk` | t = 1.6 s | Shown finished |
| M3 | Hero wipe | Two wide smear strokes drawn (2.70 s, 3.15 s); the words go to opacity 0.2, blur 3.4 px | 500 ms each; wipe 900 ms, `--ease-slow` | t = 2.7 s | Shown finished |
| M4 | Hero stroke | One Sky stroke top to bottom; dust fades in; "Day 0" and arrow fade in | 340 ms `--ease-chalk`; 500 ms; 400 ms | t = 3.9, 4.15, 4.35 s | Shown finished |
| M5 | Stick of chalk | Ten thin marks left to right, 60 ms apart; the brace; then the heavy stroke | 180 ms each; 280 ms; 320 ms; all `--ease-chalk` | In view, once | Shown finished |
| M6 | Tally of 22 | Strokes in order, 45 ms apart, each crossing stroke last in its gate; then the ring fades in | 280 ms each `--ease-chalk`; ring 420 ms `--ease-std` | In view, once | Shown finished |
| M7 | Twin tallies | Sky and Sun drawn at the same time, stroke for stroke, 60 ms apart; then the grey loop | 280 ms each; loop 420 ms `--ease-slow` (the app's slip loop) | In view, once | Shown finished |
| M8 | Closing cairn | Ground line drawn; three stones fade in bottom to top, 180 ms apart, each settling 6 px; dotted outline and notes last | line 700 ms `--ease-chalk`; stones 280 ms `--ease-std`; notes 240 ms | In view, once | Shown finished; no settle |
| M9 | Button press | Plate scales to 0.97 | 90 ms ease-out, back on release | Pointer or key down | Colour change only |
| M10 | Disclosures | Plus mark's upright collapses; chevron turns; answer appears | 180 ms `--ease-std` | Toggle | Instant |
| M11 | Price toggle | Prices swap | None (instant) | Radio change | Same |
| M12 | Hover | Links gain a wavy underline or turn Sky; the plate lightens | No transition | Hover | Same |

Not animated, on purpose: headings, body text, screenshots (no parallax, no fade-up on scroll), the top bar, the footer.

Reduced motion is one rule: under `prefers-reduced-motion: reduce`, no animation and no transition runs, smooth scrolling is off, and every drawing is in its finished state from first paint. The finished state is the base stylesheet; motion is only ever added inside `prefers-reduced-motion: no-preference`. The full-page screenshots in `shots/` were taken with reduced motion forced, so they are also the reference for this fallback.

Performance: animate only `stroke-dashoffset`, `opacity` and (once, in the hero) `filter`. The grain filters are static; do not animate filter parameters. Each drawing is under 60 paths.

---

## 10. Responsive spec

Breakpoints at 1100, 860, 640 and 420 px. Fluid type and gutters between them. Reference screenshots: `shots/final-1440-full.png`, `final-1024-full.png`, `final-768-full.png`, `final-390-full.png`.

**1440 (and up).** Content column 1280 px max, 96 px gutters. Two columns everywhere. Hero 0.84 : 1 (words : drawing). Beat 1 has the drawing on the left; beats 3 and 5 have the screen on the right; beat 4 is three equal columns under one trail; equals line is three columns; lists are two columns; the price list is one panel, 980 px max, left-aligned; questions 1 : 1.6 with the heading on the left; close has the cairn on the left. H1 132 px, h2 72 px. Section gap 187 px. Screens 300 px wide (340 for Look back), with hand notes beside them.

**1024.** Same structure. Gutters 61 px. Top-bar links are gone (under 1100); wordmark and the small Download plate remain. H1 about 110 px, h2 about 62 px. Screens in beat 4 shrink with their columns (about 270 px). The two rows under the cairn stack into one column (screen 200 px, words beside it). Hand notes narrow to 9 ch.

**768.** Under 860 the two-column beats become one column, in this order: drawing, then words, for the hero (as in the app's story screens); words, then drawing, for the beats. Hero drawing 460 px max, left-aligned. Still three across: the quit day (screens about 200 px), the equals figures, and still two across: the free and Pro lists. The price list keeps its dotted leaders. Screens for beats 3 and 5 are 300 px, left-aligned, with the hand note to their right. H1 about 92 px.

**390.** Under 640 everything is one column, 24 px gutters.
- Top bar: wordmark and the small Download plate.
- Hero: drawing (full column width), H1 64 px on two lines, lede, full-width plate, note.
- The quit day turns to run down the page: a dotted vertical line at the left with the three time labels on it, each followed by its screen (72% of the column, 245 px) and words.
- Equals figures stack.
- Under the cairn, each row is a 132 px screen (112 px under 420) with its words beside it.
- Price list: plan name and tag on one line, price under it, line under that; no leaders. The toggle fits on one line ("Prices in", "Dollars", "Rupees").
- The four privacy ticks become one column under 420.
- Buttons in the hero and close are full width; minimum tap target 44 px everywhere (the plate is 60 px tall).
- H2 about 42 px, body 17 px, hand notes 21 px.
- Section gap 88 px.
- Total length about 12,600 px. Long, but it is one story read once, and the first screen already carries the headline and the button.

See also `mock/MOBILE-NOTES.md`.

---

## 11. Accessibility

- **Contrast** (on `--board`): ink 13.3:1, muted 9.1:1, Sky 8.2:1, Sun 10.1:1, Mint 9.8:1, slip grey 6.1:1; On Chalk on Sky 8.9:1. On the footer band (`--board-deep`) every one of these is higher. Everything passes AA; body text passes AAA. The smeared list in the hero is intentionally faint: it is decoration inside an image that has a full text alternative.
- **Real text.** Every word on the page is text, including words inside drawings (SVG `<text>`). Screenshots are the only raster images and each has descriptive alt text that includes the words on screen.
- **Drawings** are `role="img"` with an `aria-label` that tells the same story as the picture (adapted from the app's VoiceOver descriptions in `StoryCopy.drawing`). Tally markers, arrows, glyphs and the tray are `aria-hidden`.
- **Structure.** One `h1`; `h2` per section; `h3` inside. Landmarks: `header`, `nav` (labelled "Page"), `main`, `footer`, `nav` (labelled "Site"). The quit day is an ordered list. Lists are lists.
- **Keyboard.** Everything reachable in DOM order: skip link, wordmark, links, Download, hero button, the cairn disclosure, the two price radios (arrow keys switch, as native radios), privacy link, support link, nine questions, closing button, footer links. Disclosures are native `<details>`. No focus traps, no hover-only content.
- **Focus ring.** 3 px Sun outline, 4 px offset, on every focusable element (`:focus-visible`), including the visually restyled radios. Sun on slate is 10.1:1.
- **Motion.** Section 9. Nothing flashes; nothing moves for longer than five seconds; nothing autoplays with sound.
- **Zoom and text size.** Type is in rem and clamps; layout holds at 200% zoom (it falls into the narrower layouts). No text in fixed-height boxes.
- **Language.** `lang="en"`. Prices are text with real currency signs; the rupee sign is the character U+20B9 (never an image, never "Rs").
- **Colour is never the only signal.** Build and quit are named in words beside their tallies; "Best value" is a text tag; the selected price region is the checked radio as well as the ring.

---

## 12. Privacy and honesty claims

Only these, and only in these words or weaker:

| Claim | Basis |
|---|---|
| Everything you log stays on your iPhone. Nothing is sent anywhere. | App About text; README "no network" |
| No account | App About text |
| No analytics | App About text; README |
| No ads | No network code and no packages (OPEN-QUESTIONS 9) |
| No network needed | README (OPEN-QUESTIONS 10) |
| Reminders are local notifications. | App About text |
| Purchases go through the App Store / are handled by Apple. | StoreKit 2, `Entitlements.swift` |
| Free never takes away progress. Pro never locks anything you already made. | `ProGate` doc comment and paywall copy |
| Cancel any time in Settings, under your Apple ID subscriptions. | `ProCopy.cancelNote` |

Never on the page: user counts, ratings, stars, reviews, quotes, press logos, awards, "loved by", "science-backed", "proven", "guaranteed", habit-formation statistics, streak language, countdowns, limited offers, comparison tables against other apps.

The site itself should hold to the same standard as the app: no analytics script, no cookies, no third-party requests (fonts and images are self-hosted), so the privacy page can say so. If the CEO wants visit counts, that is a decision to take knowingly (it would be the only tracking anywhere in the product).

---

## 13. SEO and sharing

- `<title>`: `{name}: one habit at a time, on a chalkboard` (48 characters with the current name)
- Meta description: A habit tracker for iPhone that keeps one habit in focus for 21 days. Build one or quit one. Each habit you finish adds a stone to your cairn. Everything stays on your iPhone. (173 characters)
- `og:title`: `{name}: one habit at a time`
- `og:description`: Ten resolutions wear one stick of chalk to a stub. Give it all to one habit for 21 days. Build it or quit it.
- `og:type` website; `twitter:card` summary_large_image; canonical URL; `theme-color` `#1E2A2D`; `color-scheme` dark.
- **`og:image` concept (1200 × 630):** the slate board. Left two thirds: "One habit at a time." in Caveat Brush, chalk white, about 120 px, two lines, with the grain filter. Right third: the closing cairn (Sun 64, Sky 43, Mint 22, the grey pebble, the ground line), no labels. Bottom left, small: `{name}` in Caveat Brush. Nothing else: no phone, no badge, no price. Rendered from the page's own SVG and fonts at build time so a rename regenerates it.
- Structured data: `SoftwareApplication` (name from config, `operatingSystem` iOS, `applicationCategory` HealthApplication, offers from config; no `aggregateRating`, since there are none) and `FAQPage` from section 3.5.
- Headings carry the search phrases naturally ("one habit at a time", "building a habit", "quitting", "21 days"); do not add keyword text.
- `/privacy` and `/support` are indexable, each with its own title: `Privacy · {name}`, `Support · {name}`.

---

## 14. /privacy and /support

Same board, same top bar and footer, no drawings except one small one each. One text column, 34 rem, left-aligned at the page margin. The builder writes the content from the code facts; this is layout and tone.

**/privacy**
- H1 (display-2 size): **Privacy**
- First line, lede size, before anything else: the short version in one or two sentences (what stays on the phone; that there is no account, no analytics, no ads).
- Then short sections with Atkinson 800 h2s at h3 size, each two or three sentences: What the app stores · Where it is kept · What leaves your iPhone (purchases through Apple; nothing else) · Notifications · Widgets · Export (Pro) · This website (what the site itself does and does not collect) · Deleting your data (delete the app) · Changes to this page · Contact.
- A dated line at the foot: "Last updated" and the date, muted.
- One small drawing at the top right on wide screens: a single chalk tick box, ticked. Hidden under 860.
- Tone: the same short sentences as the page. No legal boilerplate voice, no "we value your privacy". Say what is true and stop. If a lawyer adds required clauses, they go under the plain version, not instead of it.

**/support**
- H1: **Support**
- Lede: one line on how to reach a person and how long a reply usually takes (only if that is known).
- A chalk plate or wavy link for the contact route (email link from config).
- "Before you write": a short list of `<details>`, same component as the landing page, for the practical questions the landing page does not cover: restoring a purchase, cancelling a trial, changing the reminder time, moving a start day, what "Not anymore" does, what to do when a morning check-in was missed, how to export, how to replay the story (Settings, How it works). Answers come from `RELEASE-NOTES.md` and the notes, checked against the code.
- A link back to the landing page's questions.
- Acknowledgements at the foot: both fonts are under the SIL Open Font License (as in the app's About screen).
- One small drawing: the grey loop and pebble with the hand note "nothing is erased". Hidden under 860.

Both pages: no hero, no CTA band. A quiet "Download on the App Store" wavy link in the footer area is enough.

---

## 15. Assets to produce

| Asset | Concept | Notes |
|---|---|---|
| Favicon | One gate of five: four chalk-white uprights and a Sky crossing stroke, on a Slate Board rounded square. | SVG favicon plus 32 px PNG and 180 px apple-touch-icon. At 16 px, simplify to two uprights and the crossing stroke. It is the app's counting mark and survives a rename. If the app icon is final by then, use the app icon instead. |
| OG image | Section 13 | 1200 × 630 PNG, under 300 KB, generated at build |
| Chalk SVG drawings | Hero board; stick of chalk; tally of 22; twin tallies (Sky, Sun); slip loop and pebble; closing cairn; five tally markers; hand rule; dotted trail; sun and moon glyphs; tick; plus; two note arrows; chalk tray | All exist in `mock/_src/svg/` and inline in `mock/index.html`. The builder may take them as they are. They are generated by `mock/_src/gen.py` (seeded, deterministic). |
| Chalk filters | `#chalk`, `#chalkfill`, `#rough`, `#outline` | In the mock's first `<svg>`; ship inline once per page |
| Board texture | 240 px speckle tile | Inline data URI in the stylesheet; keep it inline (no request) |
| Fonts | Two WOFF2 files, subset | Section 8 |
| Screenshots | Seven, section 7 | AVIF and WebP at 1x and 2x of the display widths, JPEG fallback |
| App Store button | Chalk plate with text (current), or Apple's official badge | OPEN-QUESTIONS 3 |
| Small drawings for /privacy and /support | Ticked box; loop and pebble | From the same generator |

---

## 16. Notes for the builder

- The mock is static HTML and CSS with no script. Keep it that way where you can: the only script the build needs is the one-shot observer for drawings (section 9). The page must be complete and correct with script off.
- `mock/index.html` is generated: edit `mock/_src/index.src.html` and `mock/_src/gen.py`, then run `python3 design/mock/_src/gen.py`.
- Wrap or template every `{name}`; in the mock they are `<span class="app-name">`.
- Do not add sections. If something new must go on the page, it replaces something.
- Before shipping, run the hard-rule checks from `briefs/COMMON.md` over the built output, and read every sentence once more against the app's code: the page should never promise what the build in the store does not do.
- `bash shots/shoot.sh <tag>` retakes the review screenshots (1440 direct; 390 through an iframe, since headless Chrome will not lay out narrower than 500 px).

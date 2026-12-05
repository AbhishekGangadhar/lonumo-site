# Mobile notes for the mock

Reference: `../shots/final-390-full.png` (and `final-768-full.png` for the in-between layout). Full spec: `../DESIGN.md`, section 10.

## What changes under 640 px
- One column, 24 px gutters, 88 px between sections.
- Hero: the drawing comes first, then the headline, lede and a full-width button. This is the layout of the app's own story screens (drawing on top, words under it), so the page and the app open the same way.
- The headline is 64 px on two lines and must stay on two lines down to 320 px ("One habit" / "at a time.").
- The quit day turns to run down the page. The horizontal dotted trail is replaced by a dotted vertical line on the left; the three time labels sit on it. Do not turn this into a carousel: all three moments must be readable by scrolling alone.
- Screens are 72% of the column (245 px at 390), left-aligned, with the hand note written to their right in the space left over. If a translation or a longer note does not fit in 6.5 ch, move the note under the screen; do not shrink it under 21 px.
- The two rows under the cairn keep the screen beside the words (132 px screen; 112 px under 420).
- Price list: no dotted leaders. Plan name and "Best value" on one line, price under it, the line under that. The region toggle must fit on one line; that is why its labels are the single words "Dollars" and "Rupees".
- The top bar keeps only the wordmark and the small Download plate. There is no menu button: the three in-page links are not needed on a page this linear.

## What stays the same
- Every word. Nothing is hidden on mobile.
- Every drawing. They scale with the column; text inside them was sized so that the smallest label is about 12 px at 390.
- Tap targets: 44 px minimum; the main button is 60 px tall and full width.
- The hero plays the same five-second sequence. The scroll drawings behave the same.

## Things to check on real phones
- 320 px wide (iPhone SE first generation, zoomed displays): the price rows and the hand notes beside screens are the tightest spots.
- Dynamic Type or browser text zoom at 200%: headings wrap to three or four lines; nothing is clipped because nothing has a fixed height.
- Safari renders SVG turbulence filters more slowly than Chrome. If scrolling stutters on older iPhones, the first thing to drop is the `#outline` filter on the screen frames (use a plain 2.6 px line), then the grain on the board tile. Keep the grain on the hero stroke and the tallies.
- The screenshot capture note: headless Chrome will not lay out narrower than 500 px, so `shots/shoot.sh` renders the 390 view inside an iframe.

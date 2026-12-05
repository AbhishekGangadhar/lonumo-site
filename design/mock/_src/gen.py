#!/usr/bin/env python3
"""Generates the hand-drawn chalk SVGs for the mock and assembles index.html from index.src.html.
Run: python3 design/mock/_src/gen.py   (deterministic: every shape is seeded)"""
import math, random, pathlib, re

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent

def f(n): return ("%.1f" % n).rstrip("0").rstrip(".")

def cr(pts, closed=False):
    """Catmull-Rom through points as cubic beziers (the app's Wobble.smooth)."""
    n = len(pts)
    d = "M%s %s" % (f(pts[0][0]), f(pts[0][1]))
    if n < 3:
        return d + "".join(" L%s %s" % (f(x), f(y)) for x, y in pts[1:])
    def g(k):
        return pts[k % n] if closed else pts[max(0, min(n - 1, k))]
    m = n if closed else n - 1
    for i in range(m):
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += " C%s %s %s %s %s %s" % (f(c1[0]), f(c1[1]), f(c2[0]), f(c2[1]), f(p2[0]), f(p2[1]))
    return d + ("Z" if closed else "")

def wl(x1, y1, x2, y2, r, amp=1.4, step=30):
    """A hand-drawn line: points along it, jittered."""
    L = math.hypot(x2 - x1, y2 - y1)
    k = max(2, int(round(L / step)))
    pts = []
    for i in range(k + 1):
        t = i / k
        a = amp * (0.5 if i in (0, k) else 1)
        pts.append((x1 + (x2 - x1) * t + r.uniform(-a, a), y1 + (y2 - y1) * t + r.uniform(-a, a)))
    return cr(pts)

def wrect(x, y, w, h, rad, r, amp=1.2, step=22):
    rad = min(rad, w / 2, h / 2)
    pts = []
    def edge(xa, ya, xb, yb):
        L = math.hypot(xb - xa, yb - ya); k = max(1, int(round(L / step)))
        for i in range(k): pts.append((xa + (xb - xa) * i / k, ya + (yb - ya) * i / k))
    def arc(cx, cy, a0):
        for i in (1, 2):
            a = a0 + math.pi / 2 * i / 3
            pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    edge(x + rad, y, x + w - rad, y); pts.append((x + w - rad, y)); arc(x + w - rad, y + rad, -math.pi / 2)
    edge(x + w, y + rad, x + w, y + h - rad); pts.append((x + w, y + h - rad)); arc(x + w - rad, y + h - rad, 0)
    edge(x + w - rad, y + h, x + rad, y + h); pts.append((x + rad, y + h)); arc(x + rad, y + h - rad, math.pi / 2)
    edge(x, y + h - rad, x, y + rad); pts.append((x, y + rad)); arc(x + rad, y + rad, math.pi)
    pts = [(px + r.uniform(-amp, amp), py + r.uniform(-amp, amp)) for px, py in pts]
    return cr(pts, closed=True)

def stone(cx, cy, w, h, r, amp=0.045, n=14, power=2.7):
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n + r.uniform(-0.06, 0.06)
        c, s = math.cos(a), math.sin(a)
        px = math.copysign(abs(c) ** (2 / power), c) * w / 2
        py = math.copysign(abs(s) ** (2 / power), s) * h / 2
        k = 1 + r.uniform(-amp, amp)
        pts.append((cx + px * k, cy + py * k))
    return cr(pts, closed=True)

class Seq:
    """Hands out timing to strokes: 'time' = delays in seconds, 'view' = scroll ranges in percent."""
    def __init__(self, mode, start=0.0, gap=0.09, dur=0.3, v0=14, v1=40, total=24):
        self.mode, self.t, self.gap, self.dur = mode, start, gap, dur
        self.i, self.v0, self.v1, self.total = 0, v0, v1, total
    def style(self, dur=None, gap=None, at=None):
        dur = dur or self.dur
        if at is not None: self.t = at
        if self.mode == "time":
            s = "--d:%ss;--t:%ss" % (f2(self.t), f2(dur))
            self.t += (gap if gap is not None else self.gap) + 0
        else:
            a = self.v0 + (self.v1 - self.v0) * min(1, self.i / max(1, self.total - 1))
            s = "--s:%s%%;--e:%s%%" % (f(a), f(a + 7))
        self.i += 1
        return s
def f2(n): return ("%.2f" % n).rstrip("0").rstrip(".")

def P(d, cls, w, style="", extra=""):
    st = ' style="%s"' % style if style else ""
    return '<path d="%s" pathLength="1" class="%s" stroke-width="%s"%s%s/>' % (d, cls, f(w), st, (" " + extra) if extra else "")

def tally(count, x, y, h, sp, w, colour, r, seq=None, lean=5):
    """Gates of five: four uprights and a crossing stroke. Returns (svg, width)."""
    out, cx, i = [], x, 0
    while i < count:
        n = min(5, count - i)
        ups = min(4, n)
        for k in range(ups):
            ux = cx + k * sp
            d = wl(ux + lean + r.uniform(-2, 2), y + r.uniform(-3, 3), ux + r.uniform(-2, 2), y + h + r.uniform(-3, 3), r, amp=1.1, step=h / 3)
            out.append(P(d, "s draw " + colour, w, seq.style() if seq else ""))
        if n == 5:
            d = wl(cx - sp * 0.55, y + h * 0.78 + r.uniform(-3, 3), cx + 3 * sp + sp * 0.6 + lean, y + h * 0.2 + r.uniform(-3, 3), r, amp=1.3, step=h / 2.5)
            out.append(P(d, "s draw " + colour, w, seq.style() if seq else ""))
        cx += (ups - 1) * sp + sp * 2.1
        i += n
    return "\n".join(out), cx - sp * 2.1 + sp - x

def svg(vb, body, cls="", label=None, extra=""):
    a = ' role="img" aria-label="%s"' % label if label else ' aria-hidden="true"'
    return '<svg class="%s" viewBox="%s" xmlns="http://www.w3.org/2000/svg"%s%s>\n%s\n</svg>' % (cls, vb, a, (" " + extra) if extra else "", body)

A = {}

# ---------------------------------------------------------------- hero: the January list, wiped; one stroke
def hero():
    r = random.Random(11)
    items = ["Run", "Read more", "Sleep early", "No sugar", "Meditate", "Save money", "Journal", "Less phone", "Drink water", "Learn guitar"]
    widths = [58, 138, 150, 118, 122, 150, 100, 144, 150, 168]
    b = []
    b.append('<text x="14" y="52" class="hand t-muted" font-size="30" style="--d:.05s">1 Jan</text>')
    b.append('<text x="14" y="92" class="hand t-ink fadein" font-size="30" style="--d:3.3s">Feb</text>')
    boxes, ink = [], []
    struck = [0, 1, 2, 3, 5, 6, 8]
    k = 0
    for i, (it, wd) in enumerate(zip(items, widths)):
        y = 44 + i * 47
        boxes.append(P(wrect(112, y - 20, 22, 22, 4, r, amp=1.0, step=11), "s c-ink", 2.2, extra='opacity=".62"'))
        ink.append('<text x="152" y="%s" class="hand t-ink fadein" font-size="34" style="--d:%ss;--t:.22s">%s</text>' % (y, f2(0.15 + i * 0.11), it))
        if i in struck:
            d = wl(146, y - 10 + r.uniform(-3, 3), 152 + wd + 8, y - 12 + r.uniform(-4, 4), r, amp=1.6, step=40)
            ink.append(P(d, "s draw c-ink", 3, "--d:%ss;--t:.26s" % f2(1.6 + k * 0.1)))
            k += 1
    b.append('<g class="boxes">' + "\n".join(boxes) + "</g>")
    b.append('<g class="wipe">' + "\n".join(ink) + "</g>")
    # the felt's two passes: wide, faint smears
    sm = [P(wl(120, 80, 360, 250, r, amp=6, step=80), "s draw smear", 120, "--d:2.7s;--t:.5s"),
          P(wl(380, 300, 130, 470, r, amp=6, step=80), "s draw smear", 130, "--d:3.15s;--t:.5s")]
    b.append('<g class="smears">' + "\n".join(sm) + "</g>")
    # the one heavy stroke
    hs = [P(wl(452, 150, 440, 452, r, amp=2.2, step=70), "s draw c-sky", 20, "--d:3.9s;--t:.34s")]
    specks = "".join('<circle cx="%s" cy="%s" r="%s"/>' % (f(438 + r.uniform(-26, 30)), f(462 + r.uniform(-4, 16)), f(r.uniform(0.8, 2))) for _ in range(16))
    b.append('<g filter="url(#chalk)">' + "\n".join(hs) + "</g>")
    b.append('<g class="c-sky fadein" fill="currentColor" opacity=".7" style="--d:4.15s;--t:.5s">' + specks + "</g>")
    b.append('<g class="fadein" style="--d:4.35s;--t:.4s"><text x="486" y="118" class="hand t-ink" font-size="30" transform="rotate(-4 486 118)">Day 0</text>'
             + P("M500 130 C 506 150 498 166 474 172", "s c-ink", 2.4) + P("M486 162 L473 172 L488 180", "s c-ink", 2.4) + "</g>")
    b.append(P(wl(96, 506, 560, 502, r, amp=1.2, step=60), "s c-line", 1.6))
    A["hero"] = svg("0 0 600 520", "\n".join(b), "art art--hero",
        "A slate board. Ten New Year's resolutions were chalked on it on the first of January: " + ", ".join(items) +
        ". By February the list is wiped to a pale smear and only the empty tick boxes are left. Beside it, one heavy chalk stroke: Day 0 of one habit.")

# ---------------------------------------------------------------- the stick of chalk
def stick():
    r = random.Random(23)
    q = Seq("view", total=16)
    b, thin = [], []
    for i in range(10):
        x = 24 + i * 38
        thin.append(P(wl(x + 3, 56, x, 168, r, amp=1.2, step=40), "s draw c-ink", 3.2, q.style()))
    b.append('<g filter="url(#chalk)" opacity=".86">' + "\n".join(thin) + "</g>")
    b.append(P("M14 190 C 14 206 22 204 52 204 L 340 204 C 370 204 378 206 378 190", "s draw c-muted", 2, q.style()))
    b.append('<text x="196" y="252" text-anchor="middle" class="hand t-muted" font-size="38">a tenth each</text>')
    # the stub
    b.append('<g transform="rotate(24 430 150)"><rect x="416" y="140" width="28" height="19" rx="4" class="f-ink" filter="url(#chalk)"/></g>')
    b.append('<text x="432" y="118" text-anchor="middle" class="hand t-muted" font-size="34" transform="rotate(-3 432 118)">a stub</text>')
    # one heavy stroke, and the stick whole again
    b.append('<g filter="url(#chalk)">' + P(wl(604, 22, 588, 282, r, amp=2, step=70), "s draw c-sky", 26, q.style()) + "</g>")
    b.append('<g transform="rotate(-58 664 256)"><rect x="612" y="243" width="104" height="26" rx="6" class="f-sky" filter="url(#chalk)"/></g>')
    b.append('<text x="664" y="112" class="hand t-ink" font-size="40" transform="rotate(-3 664 112)">all of it,</text>')
    b.append('<text x="664" y="154" class="hand t-ink" font-size="40" transform="rotate(-3 664 154)">to one</text>')
    b.append(P(wl(520, 304, 790, 300, r, amp=1.2, step=60), "s c-line", 1.6))
    A["stick"] = svg("0 0 810 320", "\n".join(b), "art art--stick",
        "One stick of chalk makes ten thin marks, a tenth each, and is worn down to a stub. Then the same stick, whole again, makes one heavy stroke.")

# ---------------------------------------------------------------- Day 0 then 21 days
def tally21():
    r = random.Random(5)
    q = Seq("view", total=30, v0=12, v1=42)
    b = []
    # start day stroke stands a little apart in the first gate, like the app: 22 strokes in gates of five
    t, w = tally(22, 60, 96, 150, 30, 11, "c-sky", r, q)
    b.append('<g filter="url(#chalk)">' + t + "</g>")
    ring = wrect(24, 62, w + 78, 220, 34, r, amp=2.2, step=44)
    b.append(P(ring, "s ring c-ink", 2.4, "", 'stroke-dasharray=".006 .006" opacity=".85"'))
    b.append('<text x="40" y="34" class="hand t-ink" font-size="36" transform="rotate(-3 40 34)">start day</text>')
    b.append(P("M92 44 C 96 62 86 76 70 86", "s c-ink", 2.2) + P("M82 84 L69 87 L72 73", "s c-ink", 2.2))
    b.append('<text x="%s" y="322" text-anchor="end" class="hand t-ink" font-size="36">day 21</text>' % f(w + 96))
    A["tally21"] = svg("0 0 %s 336" % f(w + 130), "\n".join(b), "art art--tally",
        "A chalk tally. The first stroke is the start day, then twenty-one more in gates of five, with a ring drawn round the finished window.")

# ---------------------------------------------------------------- beat markers: the page counts itself
def ticks():
    for n in range(1, 6):
        r = random.Random(40 + n)
        t, w = tally(n, 8, 5, 30, 10, 4.4, "c-ink", r, None, lean=2)
        A["tick%d" % n] = svg("0 0 %s 40" % f(max(w, 8) + 20), '<g filter="url(#chalk)">' + t + "</g>", "tick")

# ---------------------------------------------------------------- twin tallies: same marks, same count, same weight
def twins():
    for name, colour, seed in (("twin-build", "c-sky", 71), ("twin-quit", "c-sun", 72)):
        r = random.Random(seed)
        q = Seq("view", total=8, v0=10, v1=30)
        t, w = tally(7, 16, 14, 96, 22, 8.5, colour, r, q)
        A[name] = svg("0 0 %s 124" % f(w + 36), '<g filter="url(#chalk)">' + t + "</g>", "art art--twin")
    r = random.Random(9)
    loop = "M12 86 C 30 92 46 78 44 52 C 42 22 20 18 20 44 C 20 70 48 92 78 80"
    b = '<g filter="url(#chalk)">' + P(loop, "s draw c-slip", 8.4, "--s:14%;--e:30%") + "</g>"
    b += '<ellipse cx="96" cy="100" rx="11" ry="6.5" class="f-slip" filter="url(#chalk)"/>'
    A["slip"] = svg("0 0 116 112", b, "art art--slip")

# ---------------------------------------------------------------- the cairn (the onboarding example)
def cairn():
    r = random.Random(31)
    b = []
    gx0, gx1, gy = 40, 560, 420
    b.append(P(wl(gx0, gy, gx1, gy - 2, r, amp=1.3, step=60), "s c-line2", 2))
    # ruler
    b.append(P(wl(96, 96, 98, gy, r, amp=1, step=80), "s c-muted", 1.8))
    for i in range(1, 9):
        y = gy - i * 38
        b.append(P("M%s %s L%s %s" % (88 if i % 2 == 0 else 92, f(y), 104, f(y + r.uniform(-1, 1))), "s c-muted", 1.6))
    stones = [(300, 356, 250, 124, "f-sun", "64", 54), (298, 246, 206, 100, "f-sky", "43", 48), (304, 158, 150, 78, "f-mint", "22", 42)]
    for i, (cx, cy, w, h, col, num, fs) in enumerate(stones):
        b.append('<g class="stone" style="--k:%d"><path d="%s" class="%s" filter="url(#chalkfill)"/>' % (i, stone(cx, cy, w, h, random.Random(60 + i)), col)
                 + '<text x="%s" y="%s" text-anchor="middle" class="hand t-onchalk" font-size="%s">%s</text></g>' % (cx, f(cy + fs * 0.33), fs, num))
    b.append('<ellipse cx="446" cy="412" rx="12" ry="7" class="f-slip" filter="url(#chalk)"/>')
    # the dotted place for the next stone
    b.append('<path d="%s" class="s c-ink dotted" stroke-width="2.4"/>' % stone(306, 86, 112, 56, random.Random(77)))
    b.append('<text x="392" y="60" class="hand t-ink" font-size="28" transform="rotate(-3 392 60)">your next stone</text>')
    b.append(P("M388 68 C 380 74 374 78 366 80", "s c-ink", 2.2))
    b.append('<text x="40" y="76" class="hand t-ink" font-size="30" transform="rotate(-4 40 76)">it only grows</text>')
    b.append('<text x="470" y="236" class="hand t-ink" font-size="30">a cairn</text>')
    b.append(P("M494 248 C 492 276 462 286 428 280", "s c-ink", 2.2) + P("M440 270 L427 280 L441 289", "s c-ink", 2.2))
    b.append('<text x="300" y="454" text-anchor="middle" class="t-muted small" font-size="19">an example</text>')
    # the trail that goes past it
    b.append('<path d="M20 478 C 160 470 300 486 566 472" class="s c-muted trail" stroke-width="2.6"/>')
    b.append(P("M556 462 L570 472 L557 483", "s c-muted", 2.2))
    b.append('<text x="566" y="452" text-anchor="end" class="t-muted small" font-size="19">marks the way</text>')
    A["cairn"] = svg("0 0 600 500", "\n".join(b), "art art--cairn",
        "An example cairn drawn in chalk: three stones stacked on a ground line, marked 64, 43 and 22 days counted, with one grey pebble at the foot. A dotted outline on top shows where the next stone goes. A dotted trail goes past it.")

# ---------------------------------------------------------------- small pieces
def bits():
    r = random.Random(3)
    A["rule"] = svg("0 0 1200 8", P(wl(4, 4, 1196, 4, r, amp=1.1, step=70), "s c-line", 1.6, "", 'vector-effect="non-scaling-stroke"'), "rule", extra='preserveAspectRatio="none"')
    A["trail"] = svg("0 0 1200 24", '<path d="M4 12 C 300 6 700 18 1180 11" class="s c-muted trail" stroke-width="2.6" vector-effect="non-scaling-stroke"/>', "daytrail", extra='preserveAspectRatio="none"')
    A["sun"] = svg("0 0 32 32", '<g filter="url(#chalk)"><circle cx="16" cy="16" r="7" class="f-sun"/>' + "".join(
        '<path d="M%s %s L%s %s" class="s c-sun" stroke-width="2"/>' % (f(16 + 10.5 * math.cos(a)), f(16 + 10.5 * math.sin(a)), f(16 + 14 * math.cos(a)), f(16 + 14 * math.sin(a)))
        for a in [i * math.pi / 4 for i in range(8)]) + "</g>", "glyph")
    A["moon"] = svg("0 0 32 32", '<path d="M21 5 C 12 6 7 13 9 20 C 11 27 20 29 26 24 C 18 25 13 17 21 5Z" class="s c-ink" stroke-width="2.2" filter="url(#chalk)"/>', "glyph")
    A["check"] = svg("0 0 24 24", '<path d="M4 13 L10 19 L20 6" class="s" stroke-width="2.8"/>', "ico")
    A["plus"] = svg("0 0 24 24", '<path d="M12 4.5 L12 19.5" class="s v" stroke-width="2.6"/><path d="M4.5 12 L19.5 12.4" class="s" stroke-width="2.6"/>', "ico plus")
    A["arrow-l"] = svg("0 0 70 40", P("M66 8 C 50 4 28 10 8 28", "s c-ink", 2.2) + P("M22 30 L7 29 L11 15", "s c-ink", 2.2), "note-arrow")
    A["arrow-r"] = svg("0 0 70 40", P("M4 8 C 20 4 42 10 62 28", "s c-ink", 2.2) + P("M48 30 L63 29 L59 15", "s c-ink", 2.2), "note-arrow")
    # the chalk tray
    A["tray"] = svg("0 0 1200 40", '<rect x="0" y="16" width="1200" height="5" class="f-ledge"/><rect x="0" y="21" width="1200" height="19" class="f-deep"/>'
        '<g filter="url(#chalk)"><rect x="48" y="6" width="58" height="11" rx="3" class="f-ink"/><rect x="214" y="6" width="74" height="11" rx="3" class="f-sky"/><rect x="304" y="8" width="30" height="9" rx="3" class="f-sun"/><rect x="1010" y="6" width="46" height="11" rx="3" class="f-ink"/></g>',
        "tray", extra='preserveAspectRatio="xMinYMid slice"')

for fn in (hero, stick, tally21, ticks, twins, cairn, bits): fn()

src = (HERE / "index.src.html").read_text()
missing = []
def sub(m):
    k = m.group(1)
    if k not in A: missing.append(k); return ""
    return A[k]
html = re.sub(r"<!--svg:([a-z0-9-]+)-->", sub, src)
(OUT / "index.html").write_text(html)
(HERE / "svg").mkdir(exist_ok=True)
for k, v in A.items(): (HERE / "svg" / (k + ".svg")).write_text(v + "\n")
print("wrote index.html, %d drawings, missing: %s" % (len(A), missing))

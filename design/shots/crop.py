#!/usr/bin/env python3
"""Crops the tall headless screenshots to the page (the footer band is the last flat board-deep row) and cuts review tiles."""
import sys, os
from PIL import Image
tag = sys.argv[1]
os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.makedirs("tiles", exist_ok=True)
deep = (21, 30, 32)
for w, th in ((1440, 1500), (390, 1700)):
    im = Image.open(f"{tag}-{w}-full.png").convert("RGB")
    if w == 390:                       # a 500 px window: keep the 390 px iframe and find the page end
        im = im.crop((0, 0, 390, im.size[1]))
        px = im.load(); W, H = im.size
        # below the page the iframe shows the board texture; the footer band is the last run of flat rows
        y = H - 1
        while y > 0 and not all(px[x, y] == deep for x in (6, W // 2, W - 8)): y -= 1
        im = im.crop((0, 0, W, y + 1))
    else:
        px = im.load(); W, H = im.size
        y = H - 1
        while y > 0 and not all(px[x, y] == deep for x in (3, W // 2, W - 4)): y -= 1
        im = im.crop((0, 0, W, y + 1))
    im.save(f"{tag}-{w}-full.png")
    W = im.size[0]; n = 0
    for top in range(0, im.size[1], th):
        im.crop((0, top, W, min(im.size[1], top + th))).save(f"tiles/{tag}-{w}-{n:02d}.png"); n += 1
    print(w, im.size, n, "tiles")

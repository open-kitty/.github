"""Recompresses the rendered social preview PNGs and checks GitHub's 1 MB limit.

    python3 assets/repositories/compress.py

Saves each card losslessly with Pillow's optimiser. Only a card still over 1 MB is
quantised to a 256-colour palette, which would band the illustrated skies and glows.
"""
import glob
import os

from PIL import Image

LIMIT = 1_000_000
HERE = os.path.dirname(os.path.abspath(__file__))
for path in sorted(glob.glob(os.path.join(HERE, '*', '*-social-preview.png'))):
    im = Image.open(path)
    assert im.size == (1280, 640), (path, im.size)
    before = os.path.getsize(path)
    if im.mode != 'RGB':  # a finished palette image, such as the Wayfinder banner card: check only
        assert before < LIMIT, (path, before)
        print(f'{os.path.relpath(path, HERE)}: {before // 1024} KiB (kept as is)')
        continue
    im.save(path, optimize=True, compress_level=9)
    if os.path.getsize(path) >= LIMIT:
        im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(path, optimize=True)
    after = os.path.getsize(path)
    assert after < LIMIT, (path, after)
    print(f'{os.path.relpath(path, HERE)}: {before // 1024} KiB -> {after // 1024} KiB')

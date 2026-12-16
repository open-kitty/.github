"""Compresses the rendered social preview PNGs to well under GitHub's 1 MB limit.

    python3 assets/repositories/compress.py

Quantises each card to a 256-colour palette with Floyd-Steinberg dithering (Pillow),
which keeps the purple gradients smooth at a fraction of the size.
"""
import glob
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
for path in sorted(glob.glob(os.path.join(HERE, '*', '*-social-preview.png'))):
    im = Image.open(path).convert('RGB')
    assert im.size == (1280, 640), (path, im.size)
    before = os.path.getsize(path)
    im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(path, optimize=True)
    after = os.path.getsize(path)
    assert after < 1_000_000, (path, after)
    print(f'{os.path.relpath(path, HERE)}: {before // 1024} KiB -> {after // 1024} KiB')

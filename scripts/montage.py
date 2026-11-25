"""Lembar kontak dari gambar diam hasil scripts/stills.mjs (untuk dicek mata).
usage: python scripts/montage.py <CompositionId> <detik,detik,...> <keluaran.png> [kolom]
Contoh: python scripts/montage.py Dashboard-9x16 2,4.2,8 out/stills/_m.png 6
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

comp, secs, out = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6
root = Path(__file__).resolve().parent.parent / 'out' / 'stills'
ims = []
for s in secs:
    f = root / f"{comp}-t{s.rjust(6, '0')}.jpg"
    if not f.exists():
        cand = [p for p in root.glob(f'{comp}-t*.jpg') if abs(float(p.stem.split('-t')[1]) - float(s)) < 1e-6]
        f = cand[0]
    ims.append((s, Image.open(f)))
w, h = ims[0][1].size
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + 8 * (cols - 1), rows * (h + 18) + 8 * (rows - 1)), (36, 36, 36))
d = ImageDraw.Draw(sheet)
for i, (s, im) in enumerate(ims):
    x, y = (i % cols) * (w + 8), (i // cols) * (h + 26)
    d.text((x + 4, y + 2), f't={s}s', fill=(255, 255, 0))
    sheet.paste(im, (x, y + 16))
sheet.save(out)
print(out, sheet.size)

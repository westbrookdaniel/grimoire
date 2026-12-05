"""Pack every PNG under a folder into one atlas (shelf packing) with a JSON of rects.

  python atlas.py SPRITES_DIR atlas.png [--width 512] [--pad 1]

atlas.json: {name: [x, y, w, h]} where name is the path relative to SPRITES_DIR without .png.
If a frames.json sits next to sprites (from slice_sheet.py), its anchors are merged in as {rect, anchor}.
Draw from it with nearest-neighbour sampling only.
"""
import argparse, json
from pathlib import Path
from PIL import Image

p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('out')
p.add_argument('--width', type=int, default=512); p.add_argument('--pad', type=int, default=1)
o = p.parse_args(); src = Path(o.src)
items = sorted(((str(f.relative_to(src).with_suffix('')), Image.open(f).convert('RGBA')) for f in src.rglob('*.png') if not f.name.startswith('.')), key=lambda t: -t[1].height)
anchors = {}
for fj in src.rglob('frames.json'):
    base = fj.parent.relative_to(src)
    for k, v in json.loads(fj.read_text()).items(): anchors[str(base / k) if str(base) != '.' else k] = v.get('anchor')
x = y = rowh = 0; rects = {}
for name, im in items:
    if im.width > o.width: raise SystemExit(f'{name} wider than atlas')
    if x + im.width > o.width: x = 0; y += rowh + o.pad; rowh = 0
    rects[name] = [x, y, im.width, im.height]; x += im.width + o.pad; rowh = max(rowh, im.height)
H = y + rowh; sheet = Image.new('RGBA', (o.width, H))
for name, im in items: sheet.paste(im, tuple(rects[name][:2]))
sheet.save(o.out)
data = {k: ({'rect': r, 'anchor': anchors[k]} if anchors.get(k) else r) for k, r in rects.items()}
Path(o.out).with_suffix('.json').write_text(json.dumps(data, indent=1))
print(f'{len(rects)} sprites -> {o.out} ({o.width}x{H})')

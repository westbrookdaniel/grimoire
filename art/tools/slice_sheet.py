"""Cut a generated sprite sheet (cols x rows of figures) into frames, snap each, and anchor them.

  python slice_sheet.py SHEET.png OUTDIR --cols 6 --rows 3 --height 16 [pixelsnap options]

  --names a,b,c      row names (e.g. south,east,north or idle,run,jump)
  --anchor bottom|center   bottom = feet (top-down, side-scroll, iso); center = projectiles, icons
Writes OUTDIR/<row>-<col>.png and OUTDIR/frames.json {name: {w, h, anchor:[x,y]}}.
All frames in a sheet share one height so the scale stays consistent across animation frames.
"""
import argparse, json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

import pixelsnap


def cells(a, cols, rows):
    occ = a[:, :, 3] >= 175
    lab, n = ndimage.label(occ, np.ones((3, 3))); cnt = np.bincount(lab.ravel()); box = ndimage.find_objects(lab)
    h, w = occ.shape; parts = {(r, c): [] for r in range(rows) for c in range(cols)}
    for k in range(1, n + 1):
        if cnt[k] < 50: continue
        y, x = box[k - 1]
        parts[min(rows - 1, int((y.start + y.stop) / 2 * rows / h)), min(cols - 1, int((x.start + x.stop) / 2 * cols / w))].append(k)
    for cell, ids in parts.items():
        if not ids: raise SystemExit(f'missing sprite at row {cell[0]} col {cell[1]}')
        big = max(ids, key=lambda k: cnt[k]); by, bx = box[big - 1]
        # keep detached bits near the figure (sparks, flail heads), drop strays
        ids = [k for k in ids if max(bx.start - box[k - 1][1].stop, box[k - 1][1].start - bx.stop, by.start - box[k - 1][0].stop, box[k - 1][0].start - by.stop) < 26]
        x0 = min(box[k - 1][1].start for k in ids); x1 = max(box[k - 1][1].stop for k in ids)
        y0 = min(box[k - 1][0].start for k in ids); y1 = max(box[k - 1][0].stop for k in ids)
        px = a[y0:y1, x0:x1].copy(); px[:, :, 3] = np.isin(lab[y0:y1, x0:x1], ids) * 255
        yield cell, Image.fromarray(px)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('sheet'); p.add_argument('outdir')
    p.add_argument('--cols', type=int, required=True); p.add_argument('--rows', type=int, required=True)
    p.add_argument('--height', type=int, required=True); p.add_argument('--names')
    p.add_argument('--anchor', default='bottom')
    p.add_argument('--palette'); p.add_argument('--colors', type=int, default=32)
    p.add_argument('--matte', default='auto'); p.add_argument('--key')
    o = p.parse_args(); out = Path(o.outdir); out.mkdir(parents=True, exist_ok=True)
    a = pixelsnap.clear_matte(np.asarray(Image.open(o.sheet).convert('RGBA')), o.matte)
    names = o.names.split(',') if o.names else [str(r) for r in range(o.rows)]
    frames = list(cells(a, o.cols, o.rows))
    tallest = max(im.height for _, im in frames)  # one scale for the whole sheet
    meta = {}
    for (r, c), im in frames:
        name = f'{names[r]}-{c}'; tmp = out / f'.{name}.png'; im.save(tmp)
        hh = max(1, round(o.height * im.height / tallest))
        res = pixelsnap.run(tmp, out / f'{name}.png', palette=o.palette, colors=o.colors, height=hh, sprite=True, matte='none', key=o.key)
        tmp.unlink()
        meta[name] = {'w': res.width, 'h': res.height, 'anchor': [res.width // 2, res.height - 1 if o.anchor == 'bottom' else res.height // 2]}
    (out / 'frames.json').write_text(json.dumps(meta, indent=1))
    print(f'{len(meta)} frames -> {out}')

"""Verify that painted screens/rooms open only where the level spec says. Fails loudly.

  python check_edges.py spec.json [--band 6]

spec.json: {"<mask.png>": {"n": [x0, x1], "e": [y0, y1], ...}, ...}
  Keys are paths to masks (white = passable: floor for top-down/iso, air for side-scrollers).
  Each listed side must be open somewhere inside its [from, to] span; everywhere else on every
  side must be closed. Omit a side to require it fully closed.
Exit code 1 on any mismatch. Use it after every art batch for any game built from joined screens
(Zelda-style rooms, Metroidvania rooms, fixed RTS screens, iso chunks).
"""
import argparse, json, sys
from pathlib import Path
import numpy as np
from PIL import Image

p = argparse.ArgumentParser(); p.add_argument('spec'); p.add_argument('--band', type=int, default=6, help='px depth sampled at each edge')
o = p.parse_args(); spec = json.loads(Path(o.spec).read_text()); base = Path(o.spec).parent; bad = 0
for mask, exits in spec.items():
    a = np.asarray(Image.open(base / mask).convert('L')) > 127; h, w = a.shape; b = o.band
    edge = {'n': a[:b].all(0), 's': a[-b:].all(0), 'w': a[:, :b].all(1), 'e': a[:, -b:].all(1)}
    for side, line in edge.items():
        allowed = np.zeros(len(line), bool); span = exits.get(side)
        if span: allowed[max(0, span[0]):span[1] + 1] = True
        leak = np.nonzero(line & ~allowed)[0]
        if len(leak): bad += 1; print(f'FAIL {mask} {side}: open outside its exit at {leak.min()}..{leak.max()}')
        if span and not line[allowed].any(): bad += 1; print(f'FAIL {mask} {side}: exit {span} is painted shut')
print(f'{len(spec)} masks checked, {bad} problems'); sys.exit(1 if bad else 0)

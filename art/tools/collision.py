"""Turn a painted mask into a coarse collision grid the game can load.

  python collision.py MASK.png out.json --cell 8 [--mode walk|solid] [--flip]

MASK: white = the special thing, black = everything else. Ask the artist for it alongside each painting.
  walk  (top-down, isometric screens): white = walkable floor
  solid (side-scrollers, platforms):   white = solid ground / walls
A cell counts when at least half its pixels are white.
out.json: {cell, cols, rows, mode, rle}; rle alternates runs of 0 and 1, row-major, starting with 0.
Tip: treat "not walkable" water or forest as slow and expensive in pathfinding rather than a wall,
so units never strand themselves on an art/mask mismatch.
"""
import argparse, json
import numpy as np
from PIL import Image, ImageOps

p = argparse.ArgumentParser(); p.add_argument('mask'); p.add_argument('out')
p.add_argument('--cell', type=int, default=8); p.add_argument('--mode', default='walk', choices=['walk', 'solid'])
p.add_argument('--flip', action='store_true', help='mirror horizontally (for mirrored reuse of a painting)')
o = p.parse_args()
im = Image.open(o.mask).convert('L')
if o.flip: im = ImageOps.mirror(im)
a = np.asarray(im) > 127; c = o.cell
rows, cols = -(-a.shape[0] // c), -(-a.shape[1] // c)
pad = np.zeros((rows * c, cols * c), bool); pad[:a.shape[0], :a.shape[1]] = a
grid = (pad.reshape(rows, c, cols, c).mean((1, 3)) >= .5).astype(np.uint8).ravel()
runs, cur, n = [], 0, 0
for v in grid:
    if v != cur: runs.append(n); n = 0; cur = v
    n += 1
runs.append(n)
json.dump({'cell': c, 'cols': cols, 'rows': rows, 'mode': o.mode, 'rle': runs}, open(o.out, 'w'))
print(f'{o.out}: {cols}x{rows} cells, {grid.mean() * 100:.0f}% {"walkable" if o.mode == "walk" else "solid"}')

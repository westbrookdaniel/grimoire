"""Snap a generated image onto a true pixel grid and a fixed palette.

Works for any 2D pixel art: top-down, side-scrolling, isometric, portraits, logos, UI.

  python pixelsnap.py IN.png OUT.png [options]

  --palette REF.png|hex.txt   colours to quantise to (ref image's unique colours, or one hex per line)
  --colors N                  no palette given: median-cut the source to N colours (default 32)
  --size WxH                  exact native output size (backgrounds, screens)
  --height H                  native height, width keeps aspect (sprites)
  (neither)                   detect the generator's pixel size and use that
  --sprite                    hard alpha, drop transparent matte, remove lone flecks
  --matte auto|none|#rrggbb   background colour to clear on sprites (auto = flood from corners)
  --key #a,#b,#c,#d           team-colour ramp: magenta-ish cloth is re-painted onto these, dark to light
  --desat 0.1                 pull backgrounds slightly toward grey so sprites pop
  --preview 3                 also write OUT@3x.png (nearest neighbour)
Needs numpy, pillow, scipy.
"""
import argparse
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

BOX, NEAREST, CLEAR = Image.Resampling.BOX, Image.Resampling.NEAREST, 255


def hexes(s):
    return [tuple(bytes.fromhex(h.strip().lstrip('#'))) for h in s.replace('\n', ',').split(',') if h.strip()]


def oklab(c):
    rgb = c.astype(np.float32) / 255
    lin = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    lms = np.cbrt(lin @ np.array([[.4122215, .2119035, .0883025], [.5363325, .6806995, .2817188], [.051446, .107397, .6299787]], np.float32))
    return lms @ np.array([[.2104543, 1.9779985, .025904], [.7936178, -2.4285922, .7827718], [-.004072, .4505937, -.8086758]], np.float32)


def load_palette(arg, img, n):
    if arg and Path(arg).suffix.lower() in ('.png', '.gif', '.webp'):
        a = np.asarray(Image.open(arg).convert('RGBA')).reshape(-1, 4)
        cols = np.unique(a[a[:, 3] > 127][:, :3], axis=0)
        if len(cols) > 250: cols = np.asarray(Image.fromarray(cols[None]).quantize(250).convert('RGB'))[0]
        return np.unique(cols, axis=0).astype(np.uint8)
    if arg: return np.array(hexes(Path(arg).read_text()), np.uint8)
    q = img.convert('RGB').quantize(n, Image.Quantize.MEDIANCUT).getpalette()[:n * 3]
    return np.unique(np.array(q, np.uint8).reshape(-1, 3), axis=0)


def lut(pal):
    @lru_cache(None)
    def build():
        lv = np.arange(32) * 8 + 4
        s = np.stack(np.meshgrid(lv, lv, lv, indexing='ij'), -1).reshape(-1, 3)
        d = oklab(s)[:, None] - oklab(pal)[None]
        return np.argmin((d * d).sum(2), 1).astype(np.uint8).reshape(32, 32, 32)
    return build()


def grid_axis(e):
    e = np.maximum(0, e - ndimage.gaussian_filter1d(e, 3.0))
    if not e.sum(): return 1., 0., 0.
    pos = np.arange(len(e)) + 1; per = np.arange(2, 16.01, .1)
    co = np.exp(-2j * np.pi * pos[None] / per[:, None]) @ e
    st = np.abs(co) / e.sum(); i = int(np.argmax(st))
    return per[i], (-np.angle(co[i]) * per[i] / (2 * np.pi)) % per[i], st[i]


def measure_grid(a):
    rgb = a[:, :, :3].astype(np.int16) * (a[:, :, 3:] > 174)
    return grid_axis(np.abs(np.diff(rgb[::5], axis=1)).mean((0, 2))), grid_axis(np.abs(np.diff(rgb[:, ::5], axis=0)).mean((1, 2)))


def to_indices(a, pal, key, desat):
    c = a[:, :, :3].astype(np.float32)
    if desat: c = (1 - desat) * c + desat * (c @ np.array([.30, .59, .11]))[:, :, None]
    c = np.clip(c, 0, 255).astype(np.int16); r, g, b = c.transpose(2, 0, 1)
    idx = lut(pal)[r >> 3, g >> 3, b >> 3].astype(np.int16)
    if key is not None:  # magenta cloth -> key ramp entries appended after the palette
        cloth = (r > g * 1.3 + 4) & (b > g * 1.25 + 3) & (b > r * .48) & (r > b * .62)
        v = np.maximum(r, b)
        idx[cloth] = len(pal) + np.digitize(v[cloth], np.linspace(0, 255, len(key) + 1)[1:-1])
    idx[a[:, :, 3] < 175] = CLEAR
    return idx


def clear_matte(a, matte):
    if matte == 'none': return a
    rgb = a[:, :, :3].astype(np.int16)
    if matte == 'auto':
        corners = np.array([rgb[0, 0], rgb[0, -1], rgb[-1, 0], rgb[-1, -1]])
        bg = np.median(corners, 0)
        near = np.abs(rgb - bg).max(2) < 28
        # also treat a light neutral checkerboard as matte
        near |= (rgb.min(2) > 177) & (np.ptp(rgb, 2) < 24)
        reach = ndimage.binary_propagation(np.pad(np.zeros_like(near), 1, constant_values=True), mask=np.pad(near, 1, constant_values=True))[1:-1, 1:-1]
    else:
        reach = np.abs(rgb - np.array(hexes(matte)[0])).max(2) < 28
    a = a.copy(); a[reach, 3] = 0
    return a


def snap(idx, grid, size):
    h, w = idx.shape; axes = []
    for n, out, (per, ph, st) in zip((w, h), size, grid):
        if st >= .2 and per <= n / out and n >= 3 * per:
            axes.append(np.minimum(np.arange((ph + per / 2) % per, n, per).astype(int), n - 1))
        else: axes.append(np.arange(n))
    return idx[np.ix_(axes[1], axes[0])]


def bake(idx, size, grid, sprite, nkey_start):
    s = snap(idx, grid, size); vals = np.unique(s); vals = vals[vals != CLEAR]
    if not len(vals): raise SystemExit('empty image (everything transparent?)')
    wts = []
    for v in vals:
        cov = np.asarray(Image.fromarray((s == v).astype(np.uint8) * 255).resize(size, BOX)).astype(np.float32)
        if nkey_start is not None and v >= nkey_start: cov *= 1.35  # team colour wins ties: it must read
        wts.append(cov)
    win = vals[np.argmax(wts, 0)].astype(np.int16)
    if sprite:
        cov = np.asarray(Image.fromarray((s != CLEAR).astype(np.uint8) * 255).resize(size, BOX))
        win[cov < 85] = CLEAR
        lab, _ = ndimage.label(win != CLEAR, np.ones((3, 3))); cnt = np.bincount(lab.ravel())
        win[(lab > 0) & (cnt[lab] == 1)] = CLEAR  # lone flecks only; thin blades survive
    return win


def run(inp, out, palette=None, colors=32, size=None, height=None, sprite=False, matte='auto', key=None, desat=0., preview=0):
    img = Image.open(inp).convert('RGBA'); a = np.asarray(img)
    if sprite: a = clear_matte(a, matte)
    pal = load_palette(palette, img, colors); keyc = np.array(hexes(key), np.uint8) if key else None
    grid = measure_grid(a); h, w = a.shape[:2]
    if size: tw, th = map(int, size.lower().split('x'))
    elif height: th = int(height); tw = max(1, round(w * th / h))
    else:
        tw, th = max(1, round(w / grid[0][0])), max(1, round(h / grid[1][0]))
        if min(grid[0][2], grid[1][2]) < .2: print('warning: no clear pixel grid in the source; pass --size or --height to pin the scale')
    idx = to_indices(a, pal, keyc, desat)
    if sprite:  # crop to content before baking so height means the figure, not the canvas
        ys, xs = np.nonzero(idx != CLEAR)
        if len(ys) and height and not size:
            idx = idx[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = idx.shape; tw = max(1, round(w * th / h))
    win = bake(idx, (tw, th), grid, sprite, len(pal) if keyc is not None else None)
    table = np.zeros((256, 4), np.uint8); full = np.vstack([pal, keyc]) if keyc is not None else pal
    table[:len(full), :3] = full; table[:len(full), 3] = 255
    res = Image.fromarray(table[win.clip(0, 255).astype(np.uint8)])
    res.save(out)
    if preview: res.resize((tw * preview, th * preview), NEAREST).save(Path(out).with_name(Path(out).stem + f'@{preview}x.png'))
    used = len(np.unique(win[win != CLEAR]))
    print(f'{out}: {tw}x{th}, {used} colours, detected source pixel {grid[0][0]:.1f}x{grid[1][0]:.1f} (confidence {grid[0][2]:.2f}/{grid[1][2]:.2f})')
    return res


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('inp'); p.add_argument('out')
    p.add_argument('--palette'); p.add_argument('--colors', type=int, default=32)
    p.add_argument('--size'); p.add_argument('--height', type=int)
    p.add_argument('--sprite', action='store_true'); p.add_argument('--matte', default='auto')
    p.add_argument('--key'); p.add_argument('--desat', type=float, default=0.)
    p.add_argument('--preview', type=int, default=0)
    run(**vars(p.parse_args()))

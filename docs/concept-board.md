# Shared board layout for concept shots

Every concept paints this exact board, so the shots compare like for like.

Canvas 180 x 320. Board cells are 24 x 24. The board's top-left is at (6, 62), so the cell at row r, column c (1-based) starts at x = 6 + 24(c-1), y = 62 + 24(r-1).

Families: **R** ember (red-orange), **Y** sun (gold), **G** jade (green), **B** frost (pale blue), **V** aether (violet). Each family has its own outer silhouette (the artist chooses; keep them distinct in greyscale).

Marks, engraved inside the gem; the outer shape never changes:
- `.` plain (empty centre)
- `h` row clear (horizontal double-ended arrow)
- `v` column clear (vertical double-ended arrow)
- `o` bomb (hollow burst ring)
- `f` chain (forked mark)
- `x` THREAT: dark toothed rim around the gem, with two tiny fuse pips on the upper rim

```
      c1  c2  c3  c4  c5  c6  c7
r1    R.  Yh  G.  Bo  Vv  R.  Gf
r2    Bx  V.  Rh  Y.  Go  Bv  Y.
r3    G.  Ro  B.  Vh  Yf  G.  Rx
r4    Y.  Gh  V.  Rv  B.  Yo  V.
r5    Vh  B.  R.  R.  R.  Gf  Bo
r6    Gv  Y.  Bx  G.  Vo  R.  Y.
r7    B.  Rf  Y.  Vx  G.  B.  Rh
```
24 of the 49 gems are marked (5 of them threats).

## The frozen moment (action)
Freeze the most exciting instant of a cascade:
- The three **R** gems at r5 c3–c5 have just matched and are cracking apart along their facets, throwing chips.
- That match has triggered the row clear at **r5 c1**: a hard, bright horizontal beam runs along row 5 from c1 to c7.
- The beam has reached the bomb at **r5 c7**, which is mid-detonation: a stepped, hard-edged ring expanding over its 3 x 3 (r4–r6, c6–c7), with chunky debris on short arcs.
- The scenery beyond the board answers the hit (the per-direction "big hit" reaction), kicked 2 px off rest.
- Every other gem is calm and fully readable.

## Hand
Three cards at x = 10, 66, 122, y = 234, each 48 x 60. The middle card is lifted 6 px (selected). Each has a 32 x 32 illustration of one spell gesture: (1) a chisel cutting a straight line, (2) an open hand pouring coloured dye, (3) a pale moth in flight. Thin frame. NO text, numbers or letters. Leave the name strip at the foot blank.

## Bars
y 0–24 and y 296–320 are flat near-black ink bars where the HUD will go. Paint nothing there.

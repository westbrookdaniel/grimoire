# Grimoire title lettering

## Choice for the title screen

Use **A, the gilded serif**. At native size the raised G and the two sweeping R legs give it the silhouette of a title stamped on a book. The broad gold faces keep each letter visible against the indigo pattern.

| Sprite | Native size | Weak spot at 1× |
| --- | --- | --- |
| A · Gilded serif | 162 × 35 | The first R’s tail runs under the following I and crowds its foot. |
| B · Carved brass | 160 × 34 | The turquoise inset in the G reads as a glint. Its gem shape comes through at 4×. |
| C · Bronze blackletter | 162 × 36 | The two I stems are slender and their darker bronze gives them the least presence against the patterned background. |

The comparison sheet shows A, B and C from top to bottom on solid `#191E34`. Each row is 180 native pixels wide, the width of the game screen.

## Production and checks

The built-in image generator produced each word in a separate transparent image using the prompts below. The letterforms come from those images. I cropped the transparent margins, fitted the words to their native sizes, and used the dominant gold, bronze or ink colour in each sampled cell to keep the edges clean. I tidied B’s inset on the native grid. The final sprites went through `art/tools/pixelsnap.py` with `--sprite --matte none --palette art/concepts/locked/palette.hex`.

I read all eight letters in each export at 1× and 4× and checked them again at 1× over a crop of the title screen’s geometric pattern. The spelling is **G R I M O I R E** in all three. All visible colours come from the locked palette, alpha is fully opaque or fully transparent, and the comparison is enlarged with nearest-neighbour sampling.

## Image generation prompts

### A · Gilded serif

> Paint a single original pixel-art wordmark reading exactly “GRIMOIRE”, all eight uppercase Latin letters in that order, G R I M O I R E. A gilded title stamped into a wizard's leather-bound folio, represented by the lettering alone, floating on genuine transparency. Broad, stately old-style Roman capitals with sturdy wedge serifs, a handsome slightly oversize initial G, a distinctive sweeping R leg and a deep V in the M. Each I has unmistakable short top and bottom bars. Set all eight letters on one straight baseline with slender strips of air between individual ink outlines. Flat honey-gold letter faces (#ECAF37), one broad pale gold highlight along upper-left planes (#FFD969), bronze undersides (#BD792B), a one-native-pixel near-black ink outline (#100E18). A tiny optional glint cut into one serif. Work like a 1990s game sprite artist at an actual 160 by 40 pixel grid, enlarged nearest-neighbor: strong substantial strokes, large connected pixel clusters, little detail. Wide rectangular word silhouette about four times as wide as tall, closely framed but completely visible. No textures, gradients, metal reflections, scroll, book, banner, border, pictorial emblems or other words. The indigo game background will be added separately. Transparent surrounding space and transparent holes inside the letters.

### B · Carved brass

> Design a single horizontal pixel-art title sprite spelling exactly “GRIMOIRE” (G R I M O I R E, eight uppercase letters). Original rune-carved display lettering for a wizard’s grimoire. Think a brass inscription cut with a broad square chisel: bold block capitals, clipped octagonal corners, deep angular notches, blunt flat terminals, tall diamond-shaped interior of the O, an open G with a clear horizontal spur, prominent diagonal R legs. Each I has a head and foot. Give the massive forms a measured, upright rhythm. A single restrained turquoise lozenge inset into the heavy left stem of the first G may mark the inscription. Keep the letters individually readable with at least one native pixel of clear space, even around the I's. Paint at a virtual resolution of 160 pixels across by 38 pixels tall as though enlarged by nearest neighbor. Thick intentional square pixel clusters; a flat antique brass face #ECAF37, broad patches of pale-gold top-left plane #FFD969, a bronze edge #BD792B, and thin 1-pixel ink contour #100E18. A crisp carved silhouette, no font antialiasing, repeated glyph patterns, scratches, distressed texture or gradients. Use genuine transparency around and through the whole word; no stone tablet, no banner, no background, no line below, no second line of text. Center entire isolated word front-on with all outer strokes visible.

### C · Bronze blackletter

> Paint the uppercase word “GRIMOIRE” exactly once, eight letters G R I M O I R E, for a wizardry pixel game. A bronze blackletter-lite printer's mark, like strong ink strokes on the title page of a medieval spellbook, only the freestanding word itself on transparent alpha. Give it a scribe's broad pen character: heavy upright stems, lozenge-shaped nib starts, slightly hooked forked feet, a pronounced ornamental G and gently pointed capitals. Keep the O bowl very open, make the M valley deep and distinct, show the diagonal leg on both R's, give each I generous space. Use straightforward Latin shapes that can be read instantly, and take the calligraphic character from the contours, never a web of interior strokes. Warm aged bronze faces #BD792B and parchment-gold highlights #EBC69A, deep brown edge #895723, thin dark ink contour #100E18. One large connected highlight per broad stroke, flat colour. True squat chunky pixel typography, on a nominal 160 by 40 pixel grid, magnified using square pixels. Letter strokes must be at least 3 native pixels thick and counters open; evenly spaced single row. Word occupies a wide horizontal rectangle approximately four times as wide as tall. No crest, swashes across other letters, stray ornaments, underline, frame, black ground, gradient, texture, mockup, shadow haze or additional lettering. Leave a clear margin outside every letter and transparent holes in the letter bowls.

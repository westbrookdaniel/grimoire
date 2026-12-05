# GRIMOIRE title lettering, second pass

Use **A, Square Slab**, for the title screen. The square G and short R legs give the word a firm baseline. The broad faces keep the original honey gold visible over the indigo pattern, and the two barred I’s are easy to pick out at phone size.

| Sprite | Native size | Weakest point |
| --- | --- | --- |
| A · Square Slab | 160 × 31 px | The little square openings in both R’s nearly close at 1×. Their diagonal legs do most of the work. |
| B · Rounded Caps | 158 × 33 px | The domed M and short curved highlights give it a candy-like finish. It suits the match-3 side of the game more than the card table. |
| C · Condensed Italic | 156 × 38 px | The slanted G has a narrow opening above its crossbar. On the patterned ground it can momentarily resemble a 6. |

## Comparison and checks

The 4× sheet places the original gilded A beside the new square slab, with the rounded and condensed versions beneath. Each logo uses the same nearest-neighbour scale on solid `#191E34`.

I checked the final sprites at 1× and 4× on a native-size crop of the title screen’s indigo pattern. All three read **G R I M O I R E**. Each sprite uses four locked colours and hard transparency around the word and inside the letter openings.

## Production

The built-in image generator supplied all three sets of letterforms. The first rounded attempt had the same barred I’s and flat rhythm as A. I generated B again with plain I’s, a raised O and softer shoulders. I cropped the generated alpha margins, mapped the faces to the original gold ramp, and fitted each word to the native grid by pixel coverage. I rebuilt the ink edge and the one-pixel lower-right shadow from the snapped faces, added space around the latter half of B, and added one pixel between each pair in C.

Final exports went through `art/tools/.venv/bin/python art/tools/pixelsnap.py` with `--sprite --matte none --palette art/concepts/locked/palette.hex` and each sprite’s native `--size`. The four opaque colours are ink `#100E18`, bronze `#BD792B`, honey gold `#ECAF37` and pale gold `#FFD969`.

## Image generation prompts, verbatim

### A · Square Slab

> Create an original horizontal title sprite for a modern indie match-3 card roguelike. The only text is "GRIMOIRE", exactly eight uppercase letters G R I M O I R E, shown once on one level baseline. Design A: chunky square slab capitals, like bold type stamped on a score counter. Wide squared G with a low horizontal crossbar, blunt diagonal R kicks that stop at the baseline, compact straight slab ends on the two I's, square-cut E, deep M. The slight slab treatment gives the line a sturdy rhythm; keep the feet short and squared. Consistent cap height, strong simple silhouette, a narrow visible gap between the gold faces of every pair. Flat warm ochre-gold faces #ECAF37, one thin pale honey #FFD969 light at the top, bronze #BD792B bottom edge, clean near-black #100E18 one-pixel keyline and a short solid offset shadow two pixels down and right. Think carefully drawn game pixels enlarged in exact squares from a 158 by 32 pixel grid. Sparse stepped corners, big single-colour areas. No medieval lettering, ornament, swashes, bevel facets, texture, gradient, reflective streaks, glints or emblem. Wide straight-on composition, whole word visible and centered in clear space on a genuine transparent alpha background, including counters. Lettering alone, no plaque or scene.

### B · Rounded Caps, first attempt

> Create a small original game-title wordmark for a friendly but confident modern indie card puzzler. Render the single word "GRIMOIRE", all caps, exactly G R I M O I R E. Design B: heavy rounded block sans capitals, short and broad with soft, squared-off pill corners built from big pixel steps. The round shoulders on G, both R bowls and O carry the style. Give the I's compact horizontal caps with rounded ends, an open squared aperture in the G and a clear central valley in the M. Slightly wider O, stout strokes of equal weight, straight baseline, relaxed even separation between the letters; every gold face should have its own dark edge. Cheerful printed arcade lettering in flat honey gold #ECAF37, a pale honey #FFD969 top lip, a single bronze #BD792B lower edge. Fine near-black #100E18 outline and a small solid lower-right drop shadow. Draw it like finished pixel art on a 154 by 30 grid enlarged with nearest neighbor: very few colours, generous counters and deliberate stair steps. Keep it quietly typographic. No bubbles attached to each other, no metallic gradients, texture, medieval serifs, spikes, ornaments, gems or swash. Whole isolated word in one line, with transparent space around it and inside letter holes, actual alpha. No rectangle, sign, card or other words.

### B · Rounded Caps, final

> Letter the word "GRIMOIRE" from scratch in the style of an original modern tabletop puzzle videogame title. It must say G R I M O I R E exactly once. Use a friendly hand-lettered rounded grotesk: the G and O have big egg-shaped counters, the two R's have arched shoulders and springy, short diagonal legs, the two I's are simple uncapped round-ended sticks, the M has two soft shoulders and an unmistakable central dip. The strokes are bold but only about a quarter of cap height, so all bowls stay open. A little playful unevenness: let the round O stand a pixel above the others, tilt the first R gently to the left. Keep the word tightly composed, with breathing room between gold faces and a generally level baseline. Design as a wide single-line mini pixel-art sprite for a 155 by 32 pixel area. Nearest-neighbour chunky, hand-placed square steps describe the rounded contours. Make the faces a single flat honey-ochre #ECAF37 with a few small #FFD969 top-facing highlights; add a short two-pixel deep bronze #BD792B shadow and a precise near-black #100E18 outline. The word itself provides the entire silhouette. No squared slab serifs, collegiate blocks, bubble-balloon gloss, medieval strokes, decorative crosses, cards, stars, plaques, texturing or secondary text. True transparent background all around and through the counters, entire word visible, straight-on.

### C · Condensed Italic

> Design C for the title of an indie deckbuilding puzzle game: one original 2-D pixel-art sprite spelling "GRIMOIRE" exactly, in the sequence G R I M O I R E. Eight tall condensed sans-serif caps, like a tightly set screen-printed arcade tournament poster. Strong uprights, narrow vertical rectangular counters, a deep narrow M notch, blunt terminal cuts and a very slight shared forward slant. Both I's are slim straight pillars. Make the G crossbar very clear and each R's diagonal leg visible, with separate readable glyphs and a level baseline. A tightly composed horizontal word, 150 pixels wide by 37 pixels high at its intended native size. Paint broad flat areas of golden ochre #ECAF37 with a thin light honey #FFD969 rim on the top, a muted bronze #BD792B undershadow, black ink #100E18 keyline and a close hard offset shadow. Exact square-pixel stair steps. The energy comes from the proportions and slant alone; keep all faces plain. No swashes, book styling, outlines within outlines, flourishes, gems, sports stripes, texture, elaborate bevels or backdrop. Isolate the entire single line of text with generous transparent alpha around all edges and through the letter counters. No extra marks or writing.

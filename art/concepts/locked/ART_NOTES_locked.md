# Grimoire · The Broken Seal

The Bell Engine ceramics sit inside a fractured bronze ward. A narrow bone pulse travels away from the split above the board. The three ember caps in row five lift off their bases as the beam reaches the frost bomb on the right.

## Setting and hand

The original Broken Seal lit the masonry, ring and space between the cards. Here the ruined arcade is one indigo silhouette. Broad bronze faces and teal undercuts describe the ring. The first generated plate cut off its sides. I used the wider second plate so both shoulders show through the six-pixel margins, reframed its crown above the board and shifted the scenery two native pixels right from its rest crop. The lit fracture and its short pulse share one edge. The steps below the hand sit in shadow.

I kept the **Broken Seal card frames and illustrations**. Their narrow, rounded bronze rims echo the ward, and the raised dye card can carry the teal accent without adding any fittings behind the hand. I remapped the pale hand and moth to warm bone from the master palette so the beam keeps the brightest ivory. Each painting stays 32 × 32. The middle card sits six pixels higher than its neighbours.

## Bell Engine pixels

I followed the 49 entries of the board table. It specifies four threats, at r2c1, r3c7, r6c3 and r7c4. The sheet contains the 24 family/mark combinations visible in that layout. Its six unused slots are transparent. Every sprite keeps its original position inside a 24 × 24 cell, including its ink outline, engraving and cast shadow.

I rebuilt the action cells from same-mark Bell Engine donors before splitting the three ordinary ember triangles along their facets. The new beam retains the engraved dark marks through its centreline. For the frost blast I isolated the Bell Engine wave against the reconstructed cells, carried its stepped front across the last two columns in bone and patinated teal, and put the hot impact on the shield's right shoulder.

Four unique source cells needed small repairs for the clean sheet. The gold bomb's intact centre came from r4c6. Its covered outer contour matches the gold horizontal special at r1c2. I restored the bottom of the ember vertical cell from the ember horizontal cell, the empty top two rows of the aether bomb from a clean aether cell, and the card-covered bottom two rows of the aether threat from the matching aether shadow. All intact engraving pixels came from their original cells.

## Export and inspection

The native frame is indexed and has 40 used colours. Its embedded palette, the swatches and the hex file have the same order. I used the project pixel tools' grid detection and snapping on the generated plate, then their Oklab colour metric for one indexed pass over the assembled frame. The Bell Engine colours are exact matches. Both bars are solid `#100E18`.

I compared the new frame with Broken Seal side by side at 1× and 4×. The quiet upper band gives the arcade and fracture room to read, and the ember hit draws the eye before the scenery. Across that band, the share of adjacent pixel pairs with a luminance step of at least 16/255 fell from 28.1% to 7.7%. I also inspected the sheet and swatches at both scales, checked every atlas cell against its cleaned Bell donor, and verified every 4×4 preview block against the native PNG.

## Three weak spots at native size

1. The right edge crops the frost shockwave. Its left arc gives the clearest sense of the blast radius.
2. The beam passes through the junction of the ember fractures. The lifted caps read immediately, but the lower pieces take a second look.
3. The seal pulse is a short, still highlight. It can read as a worn bronze edge before the eye finds the illuminated split.

## Image generation prompts, verbatim

### First background study

Reference image: `../broken-seal/concept@4x.png`.

```text
Paint the empty scenery plate for Grimoire's Broken Seal stage. Use the attached reference to recognise the setting. REMOVE all playing pieces, board, playing cards, special effects on the board, and UI. Repaint the setting as a much calmer, hand-clustered low-resolution pixel artwork, front-on and full bleed, portrait 9:16. At native 180 x 320 it must still tell a story in a handful of shapes.
One immense solid patinated bronze spell ring, a proud thick simple arch with a clearly readable outer contour and a deep teal underside. The ring's crown is about 14 percent down the image and its diameter slightly exceeds the image width; the shoulder arcs are clipped at left and right. The centre is empty matte midnight indigo. The relic has one particularly legible split at about one o'clock: one side kicked back slightly, a small, narrow wedge of muted bone light between the broken ends, carrying one clean unbranched short pulse along the top lip. This is the only lit place in the environment. The rest of the ring is dim antique bronze and oxidised teal in two or three broad quiet planes, not gold trim. In the space above the crown, a distant ruined cloister reads in silhouette: a broad broken lintel and one or two unmistakable arch openings against a deep blue-indigo sky. The architecture has real weight. Under the seal low dark flat stone and deep shadow. Large uninterrupted negative spaces. No specular hits elsewhere.
Design for a square board that will cover the middle 94 percent of the width, from 19% to 72% of the height; the crown and one small fracture must be legible in the narrow strip just ABOVE that board, between 8% and 19% of frame height, and the curve should brush both side edges of the board. The bottom 72% to 92% is quiet scenery under cards. Do not draw the board, cards or guides. Hand-authored pixel clusters with hard stepped edges, extremely economical low-contrast scene, no outlines on distant masonry, no block-by-block brick detail, no speckles, dither, gradients, noise, floating particles, highlights in the sky, decorative engravings, second ring of light, lettering, symbols, numerals, figures, borders or decorative HUD bars. The reference's gems and effects will be supplied separately. This output is ONLY the background.
```

### Wider seal, used in the locked frame

Reference image: the generated result of the first background study.

```text
Use case: stylized-concept. Make an original scenery plate for an occult pixel game. Reframe the empty background reference as a slightly wider camera view of the same bronze seal, fully contained in the image. Keep the quiet value hierarchy, the patina underside of the ring, the one bone-lit fracture at one o'clock and the single short pulse that travels along its upper edge. This painting is a straight-on portrait view. The ring must make a complete, slightly tall circle: show its LEFTMOST and RIGHTMOST edges at middle height, with a slim column of unbroken dark indigo scene visible outside each edge. Absolutely no part of the ring should be cut away by the canvas border. Its outer edge should almost touch both sides. Its crown sits roughly one-sixth down the canvas. Form it from four massive, sparsely jointed segments of old bronze, with a clear wide antique bronze face and an oxidised teal inner cut. At the top-right fracture one end sits slightly proud of the other, catching a single narrow line of glowing muted bone light. Most of the bronze stays dark and matte. Give the ring a graphic, simple overall silhouette. The broad space inside the seal is uniform dark shadow. Let two or three distant broken cloister arches rise behind the crown, clearly legible shapes of uneven heights, including one collapsed keystone. Two massive dark stone steps are barely visible below. Midnight indigo, oxidised teal, shadowed bronze and one very small warm bone-light accent. 180-pixel-wide chunky pixel artwork with bold minimal clusters, broad areas of perfectly flat colour. No decorative tick marks, runes, several light sources, glinting edges elsewhere, speckle, bricks, stars, magic particles, gloss or bloom. No grid, gems, cards, characters, text, numbers, HUD, borders. Portrait 9:16.
```

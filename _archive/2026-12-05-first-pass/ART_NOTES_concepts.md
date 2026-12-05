# Grimoire concept art

**Take Candlelit Study forward.** The stacked page edges, hanging bookmark and brass corners make the board feel like a book the player can cast from. The raised sun card sits just beneath that book. At native size, the open pale hand, the three bright flames and the dark gap between them read as parts of one action.

## Reading the alternatives

| Scene | What the eye finds | Trade-off |
| --- | --- | --- |
| Candlelit Study | The candle establishes the room, the cover provides a square playing field and the exposed pages lead down to the hand. | The red imp sits against dark red book spines. Its horns and eyes carry more of the read than its body. |
| Astral Sanctum | The blue slab has the cleanest seams. All six shapes stand away from it, and the suspended chip under the board establishes depth. | The parallel ledge and slab look deliberately staged. There are fewer clues to who uses the place. |
| Dungeon Table | The lantern, stitched rim and two blank polyhedra sell a game in progress. Red and ochre dice remain visible beyond the fan. | The dark side of the Life leaf comes close to the felt value. Its stem and central vein do most of the work. |

## What the frames share

The gameplay pieces, match, hand order and camera registration are identical across the three frames. The board occupies x=16–271 and y=84–339 inclusive. Each row and column is 32 px. Row four, columns four through six contain the only three-match, a horizontal line of Fire. All six schools appear at least six times. The familiars sit in 24×24 slots with their feet at the far ledge, except the eye, which floats three pixels above it. The unrotated card faces are 48×64. The sun card's centre is 30 px above its immediate neighbours.

I used built-in image generation for the three rooms, the creatures, runes, cards and sparks. I registered the generated board seams to the layout, cropped the generated sheets and applied the project's pixel snapping and palette mapping to the scenery and pieces. I placed the sprites on whole native pixels, lifted the matched flames one step up their colour ramp and added shadows from the original silhouettes. Each finished frame was quantised once more. Every palette strip contains exactly the colours present in its native PNG.

The first serpent illustration suggested a letter S once the cards overlapped. I regenerated it as a winged key. I also replaced the flat orange sun with a pale disc, brightened the points of the Arcane eye, and regenerated the dungeon dice after the first shapes read as pyramids. A horizontal discharge replaced the jewel-ring burst from the first sprite sheet. It connects the three contributing cells while keeping the count visible.

## Checks and remaining problems

I inspected all three final images at 288×512 and 1152×2048 and checked the three boards side by side in grayscale. The flame's crown, the shard's straight sides, the bolt's notch, the leaf stem, the crescent's open side and the star-eye were all visible in grayscale. The card faces and scenery passed a visual check for accidental writing. The upscales were compared pixel for pixel with a 4× nearest-neighbour repeat. The exact palette counts are 46 for the study, 47 for the sanctum and 48 for the dungeon.

1. **Imp silhouette.** Its eyes and horns survive at 1×, but the dark red body merges with the study's books. A lighter book spine behind the tail would recover the silhouette without changing the sprite.
2. **Life on felt.** The leaf is easy to distinguish by shape, but it is the first rune to lose its shaded edge in the dungeon. A short lighter rim on the stem side would help there.
3. **Match impact.** The aligned flames are countable, but the thin line can read as a connection held open. A short anticipation frame, a cluster of outward sparks and a quick break in the line are the next motion test.

These are static art studies. Thumb occlusion, drag feel and recognition speed have not been tested on a physical phone.

## Generation prompts

The first three calls used the common environment direction followed by the respective setting paragraph, separated by a space. The two sheet calls, the separate discharge and the two revision prompts follow verbatim. Only the dungeon revision took an existing image as input, the first dungeon background. The playing-piece sheets and the discharge requested transparency.

<details>
<summary>Environment direction shared by the three rooms</summary>

~~~text
Original fantasy pixel-game environment plate, tall narrow 9:16 288x512 native pixel art presented enlarged. You are painting the physical background layer of a playable match-three spell game. Full bleed top-down orthographic composition. A single huge perfectly square and axis-aligned inset PLAYING SURFACE dominates the upper middle, its left/right edges at 5.5% and 94.5% of image width, its top edge about 16% of image height, bottom edge about 66%. Thin material rim immediately outside this square. Inside: dark matte material with an accurately ruled eight-by-eight board, eight columns and eight rows of uniform EMPTY square recesses, very faint low-contrast seams or alternating values; nothing is sitting in any cell. Horizontally-running far edge / small narrow ledge at about 7.5% image height as a future perch. The lower 30% is a quieter expanse of physical surface for a hand of cards to be placed later, with only cropped scenery at the extreme edges. Do not paint cards, creatures, runes, magic spell gems, or spark effects. No people. No writing, no letters, no numerals, no hieroglyphics, no logos or UI anywhere. Picture should feel like a world one can touch. Express surfaces using economical deliberate pixel clusters like a cartridge adventure, uniform native square pixels, 1px edge accents, no gradients, no blurry bloom, no painted brush textures. Genuine low resolution designed for 288x512. Dramatic carefully placed light. No textural pixel confetti.
~~~

</details>

<details>
<summary>Candlelit Study</summary>

~~~text
CANDLELIT STUDY: A bookbinder-wizard's workstation caught after midnight, a honey-beeswax candle at upper left burning in a battered brass saucer, ragged unmarked curled vellum and a brass tool relegated to the far corners. The big playing square is the deep ink-brown inset cover of a weighty enchanted book, with restrained brass corner clasps, visibly bundled irregular golden page edges under the lower lip, a red silk bookmark hanging onto the desk. A warm band of worn dark mahogany in the foreground. Strong asymmetrical composition in the room, maroon and burnt sienna shadows, muted amber light; brightest areas limited to the little candle and a few page edges. Let the page block look like a physical book, not a rectangular wooden tray. Do not fill the quiet bottom with scenery.
~~~

</details>

<details>
<summary>Astral Sanctum</summary>

~~~text
ASTRAL SANCTUM: An ancient weathered square slab of blue slate floats in an inky celestial void. The board top is deep midnight petrol. Its lower face is visible in stepped broken layers, a small suspended sliver of rock below, a fine, broken gold inlay confined to the frame corners. At the top a long narrow fragment of carved dark stone floats as a perch across the central span. Behind everything, a restrained sweeping diagonal river of violet and desaturated turquoise cosmic gas in broad angular stepped contours, a few tiny stars, and a distant crescent planet cropped by one upper corner. Lower field is mostly dark indigo space for the hand; avoid a second slab below. No wooden planks, no candles, no furnishings. The cosmic void and floating stone are the setting, original quiet nocturne palette; avoid sci-fi instrument graphics and circular motifs.
~~~

</details>

<details>
<summary>Dungeon Table</summary>

~~~text
DUNGEON TABLE: Green wool felt stretches across the table of a clandestine game in a torchlit underground stone chamber. The playing square is pressed into a thin carved near-black oak table frame; dark bottle-green squares. Above it, a horizontal far table lip in front of a dim stone wall supports future creatures. At the upper left or upper right a cropped hooded iron lantern, a sliver of warm fire behind riveted metal. On the bottom left/right outer margins, two small solid polyhedral gaming dice with triangular faces and totally BLANK unmarked facets, one aged ochre resin and one old claret, visible against worn green felt. No pips or numerals. Frame the lower quiet central area with a hinted stitched rim of the felt and a dark curved far-off shadow. The grain and fraying stay larger scale and low contrast. Make it instantly read as a slightly ominous tabletop gaming night, forest-green felt, tarnished iron and fire honey, very different from a wooden study.
~~~

</details>

<details>
<summary>Familiars, six runes and preliminary spark sprites</summary>

~~~text
Production sprite sheet, original low-resolution hand-pixelled medieval fantasy puzzle game with inked outlines. TRANSPARENT BACKGROUND. Perfect rectangular arrangement of twelve distinct isolated objects in a FOUR COLUMN by THREE ROW atlas with generous transparent gutters. The cells are invisible; objects never touch. Flat frontal view, no text, no labels or numbers, no floor, backdrop, base, pedestals, or drop shadow. All objects fit centres of their cells with generous gutters and a clear silhouette. Each illustration must read at TWENTY-FOUR PIXELS tall! Make every simulated pixel big, square, uniform, no anti-aliasing, like a very small classic fantasy game. One pixel dark outlines, clear large unbroken colour clusters with only a couple of lit facets. A graphic enamel and ink feel, not oil painting, not detailed trading-card art.
TOP ROW of four ORIGINAL FAMILIARS from left to right: a small plump tawny barn owl with a cream heart-shaped face and little feet, a wide moss-green warty crouching toad with gold eyes and splayed feet, a mischievous tiny brick-red imp with curved ears short horns and a hooked tail, a round floating lavender eyeball with little finlike lids and a single large amber iris (just one eye, no stalks).
MIDDLE ROW of four distinct faceted magical puzzle pieces from left to right: FIRE, a vermilion flame with asymmetric forked prongs, amber heart and wide base; FROST, a tall simple turquoise pointed hexagonal ice shard with vertical sides and sharp top and bottom; STORM, a bold angular ochre-yellow diagonal lightning bolt with two deep notches; LIFE, a broad arched emerald green leaf tilting right on a short stem. Shape itself is the gem; no circle or medallion behind.
BOTTOM ROW from left to right: SHADOW, a deep lilac crescent moon with long tips pointed to the right, a very obvious open bite; ARCANE, a magenta-pink FOUR-POINTED compass star with an eye cut through its middle, a wide symmetrical four-point silhouette; an isolated golden magical burst particle effect with an EMPTY transparent centre, only sharp sparks and little flecks shooting out around a ring with several longer horizontal rays, flat graphic amber and ivory pixels, 2D sprite effect; three free flying orange diamond ember flecks on transparency.
Make these twelve items large and evenly spaced, absolutely nothing between them. White, cream, amber, lavender, emerald, coral and turquoise highlights. Restrained dark outlines and legible shapes. No letters or pretend writing.
~~~

</details>

<details>
<summary>Five original spell cards</summary>

~~~text
An asset strip of FIVE DIFFERENT spell cards for an original hand-pixelled wizard game. Transparent background, EXTRA WIDE landscape composition. FIVE cards side-by-side, exactly 5, all completely visible with a generous transparent gap between each, same size aligned in one horizontal row. Every card a flat straight-on upright full 3:4 rectangle, native 48 px wide x 64 px high, with square corners, a one-pixel ink outer edge, two slim muted parchment/gold border rails and a tiny sparse illuminated manuscript foliage detail in the four corners. No frames around the strip. The card illustration fills the centre almost edge to edge, like a gorgeous tiny medieval woodcut with broad colour fields. Constant large, chunky square pixels, very few colours in each card. Feature one instantly recognisable bold silhouette per card. LEFT to RIGHT: (1) a white long-necked heron with a bent neck on a deep turquoise ground, a cold magic spell; (2) a primrose-yellow coiled serpent on a vermilion ground, tapered curved silhouette; (3) a raised pale human palm holding a burning orange sun against a midnight blue ground, simple magical open hand and sun; (4) a fresh luminous lime fern unfurling from a radish root on forest green; (5) a great pale lilac luna moth with spread wings against aubergine. Thin deep sepia ink keylines. Original playable iconography; use the sumptuous medieval marginalia colours, spare design and readable little icons of a master pixel artist. ZERO writing, no words, no numbers, no runic marks, no banners or cartouches or slots for writing, no ranks or pips, no UI. Do not put extra cards at either end. All five have their full shape and stand separately.
~~~

</details>

<details>
<summary>Horizontal three-rune discharge</summary>

~~~text
A very wide, low, elegant single pixel-art spell effect, isolated on TRANSPARENT BACKGROUND. One slender horizontal streak of amber firelight passing through THREE separate little ignition sites on the SAME horizontal line, left middle right, equally spaced; at each site fine angular gold sparks shoot out diagonally and a few tiny ember chips arc upwards. Design this as a transparent overlay ABOVE three existing red flame game pieces, so keep most of the centres EMPTY and airy, a few small crisp upward flicks/unconnected rays and one thin erratic horizontal connection across all three. Width 96 pixels and 32 pixels high at native resolution. It should trace one horizontal match of three at phone scale with a bright ivory pinprick near its middle. Deliberate angular, readable yellow and peach clusters, crisp square pixels in the material style of a low-resolution medieval-fantasy match puzzle. Mostly negative space. A fast magic discharge caught in one freeze frame, asymmetrical above and below the streak. A slight directional lean to the right. No circles, medallions, balls, ring outlines, square borders, outlines around spark clusters, gemstone icons, letters, numerals, typography, diagrams or background. No smooth gradient glow, no giant fireball, no soft bloom. Transparent PNG.
~~~

</details>

<details>
<summary>Revision to the dungeon dice</summary>

~~~text
Precise object edit to this original 9:16 pixel art. Replace only the two pyramid objects at lower left and lower right with two unmistakably angular MANY-FACED TABLETOP GAMING DICE: on the left an ochre icosahedral twenty-sided die with a large central triangle and several adjacent triangulated little facets inside a nearly round hexagonal outline; on the right a claret-red many-faceted polyhedral die. Both dice have entirely blank triangular faces, NO numbers, pips, markings or letters. Keep them the same little scale, position and light as the original pyramids. Hold all other scenery and the exact board and frame positions fixed: same green felt, stone arch, lantern, thin axis-aligned eight-by-eight empty board, same tall aspect ratio. Use a small number of angular genuinely chunky pixel facets that read at 25 px; avoid jewel highlights to help distinguish them from gems.
~~~

</details>

<details>
<summary>Winged key, sun in hand and brighter Arcane eye</summary>

~~~text
Original medieval fantasy pixel art asset sheet on TRANSPARENT background. Three isolated separate objects in one horizontal row with wide transparent gutters and nothing else: two upright miniature illustrated spell cards followed by one loose puzzle token. At left and centre, two fully visible upright 3:4 rectangular illuminated cards; they will be 48x64 px so use very big simple pixels. Both cards have a clean dark 1px outline and a thin antique gold inset frame with a simple sprig of tiny foliage at each corner. LEFT CARD: a mysterious crooked antique BRASS KEY angled diagonally from lower left to upper right. Large round bow decorated with a little moth-wing detail, and two strongly visible key teeth. Rich muted cinnabar-red background, cream and ochre shading. The key should be instantly legible from a distance. CENTRE CARD: a single upturned pale hand cradling a small brilliant circular GOLDEN SUN. Centre of sun is a large clear pale ivory disc, then a golden band and six short warm orange angular rays. Midnight blue background with abundant clear space, fine slim gold manuscript border. RIGHT OBJECT: one loose magical jewel with the sharp outline of a four-pointed compass star, candy-bright orchid-pink POINTS and one simple magenta iris surrounded by a cream almond eye at its heart. Each of the 4 thick tapered pink rays is bright AND distinct even in thumbnail. Token has a thin dark outline, absolutely no card behind it. All three are graphic pixel engravings in a restrained colour palette. This is a cartridge game, simple expressive silhouettes, controlled square-pixel steps, no blur, gradients, text, letters, numbers, glyphs, labels, banners, signatures or connectors.
~~~

</details>

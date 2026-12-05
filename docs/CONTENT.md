# Grimoire content list (v1 build)

This is the single source of truth for the ids, names and art subjects shared by the code and the art batches. "Lead gem" is the gem you drag. "Landing cell" is where it ends up.

## Spells (32x32 illustration each)
The ribbon name has at most 7 characters (it's shown on the hand card). The full name is shown on the inspect card.

| id | Ribbon | Full name | Rarity | Effect | Art subject (one bold silhouette, school background colour) |
|---|---|---|---|---|---|
| frost | FROST | Frost Nib | starter | Dye the lead gem frost. | a pale icy quill nib dripping frost, on deep teal |
| cinder | CINDER | Cinder Nib | starter | Dye the lead gem ember. | a quill nib glowing like a coal, on dark red |
| stitch | STITCH | Crooked Stitch | starter | Swap diagonally. | a sewing needle trailing a zigzag thread, on violet |
| wick | WICK | Candlewick | starter | Write a row needle on the lead gem. | a candle whose flame streams sideways, on dark red |
| salt | SALT | Salt Chalk | starter | Lift any threat from the lead gem and the landing cell. | a chalk stick drawing a white salt ring, on slate |
| knuckle | KNUCKLE | Knucklebell | starter | After the swap, crack the landing gem (it fires its mark). | a knucklebone with a tiny bell, on bone/umber |
| gild | GILD | Gold Underline | starter | +2 Power if this swipe makes a line. | a gold brush stroke underline, on navy |
| hue | HUE | Borrowed Hue | common | The lead gem takes the colour of the gem it swaps with. | an open hand pouring coloured dye *(reuse the existing DYE art)* |
| moss | MOSS | Lichen Brush | common | Dye the lead gem jade, plus the gem above it. | a stubby brush with green lichen bristles, on forest green |
| kiln | KILN | Kiln Stamp | common | Write a kiln (3x3 burst) on the lead gem. | a small brick kiln mouth with fire inside, on soot |
| lure | LURE | Moth Lure | common | Write a moth on the lead gem. | a pale moth *(reuse the existing MOTH art)* |
| taper | TAPER | Tower Taper | common | Write a column needle on the lead gem. | a tall thin candle with a straight upward flame, on navy |
| bell | BELL | Bellseed | common | Write a bell (relay) on the lead gem. | a seed pod shaped like a small bell, on olive |
| leaf | LEAF | Gilding | common | The lead gem and the landing gem become gilt leaves. | two gold leaves, on deep green |
| broom | BROOM | Broom Bristle | common | Crack 3 gems across the landing cell, perpendicular to the swipe. | a witch's broom head sweeping sparks *(reuse the existing CLEAVE chisel art if needed)* |
| reach | REACH | Longhand | common | Swap with the gem two cells away. | a long pointing hand with an extended finger, on slate |
| hush | HUSH | Borrowed Silence | common | Threats don't tick this swipe. | a finger over lips / a closed eye, on dusk violet |
| hem | HEM | Winter Hem | uncommon | Dye the gems left and right of the landing cell frost. | a frosted hem of cloth with icicles, on teal |
| twins | TWINS | Twin Lanterns | uncommon | Both swapped gems get row needles. | two small lanterns side by side, on navy |
| rubbing | RUBBING | Wax Rubbing | uncommon | Copy the displaced gem's mark onto the lead gem. | a wax seal stamp pressing a mark, on oxblood |
| comet | COMET | Gutter Comet | uncommon | Crack the landing cell and every cell ahead of it to the edge. | a small comet with a straight tail, on midnight |
| brine | BRINE | Salt Hem | uncommon | Lift every threat in the landing column. | a cascading line of salt crystals, on slate blue |
| orrery | ORRERY | Brass Orrery | uncommon | After the swap, rotate the 2x2 below/right clockwise. | a tiny brass orrery with two orbiting balls, on navy |
| sand | SAND | Hourglass Sand | uncommon | +2 swaps this round (burns until next round). | an hourglass with glowing sand, on umber |
| tithe | TITHE | Glass Tithe | rare | Shatter every gem of the lead gem's colour (burns). | a cracked glass chalice, on deep violet |
| choir | CHOIR | Choir of Embers | rare | Turn every frost gem in the landing row ember (burns). | three small singing flames, on dark red |
| margin | MARGIN | Errant Margin | rare | Shift the landing row one cell along the swipe, wrapping (burns). | an arrow looping back on itself across a page edge, on parchment brown |
| echo | ECHO | Echo Vellum | rare | The first needle to fire this swipe also cuts across (burns). | a scroll with a crossed double line, on teal-grey |
| crown | CROWN | Royal Colophon | rare | x3 Power if the opening line holds 2+ specials (burns). | a small royal crown over a seal, on purple |

Starter deck (10): frost x2, cinder, stitch x2, wick x2, salt, knuckle, gild.

## Familiars (24x24 sprite, idle animation done in code)
| id | Name | Effect | Art subject |
|---|---|---|---|
| owl | Tawny Owl | +1 Power when the opening line is 4+. | a plump tawny owl, front view |
| toad | Warty Toad | Lines of 5+ give x2 Power. | a wide moss-green toad |
| imp | Ember Imp | +3 Ink per ember gem broken. | a tiny red imp with horns and a tail |
| hare | Frost Hare | Frost lines give +1 Power. | a white hare with icy ears |
| eel | Lantern Eel | +4 Ink per special that fires. | a curled eel with a glowing lure |
| crow | Ledger Crow | +1 coin per 4 swaps left at round end. | a black crow holding a coin |
| cat | Glass Cat | +3 swaps each round. | a sitting cat made of pale glass |
| beetle | Gilded Beetle | Gilt leaves pay x3 instead of x2. | a gold scarab beetle |
| wisp | Echo Wisp | Cascade Power cap +3 (to +6). | a floating blue will-o'-wisp flame |
| die | Bone Die | 1 in 6 swipes rolls a crit: x2 Power. | a small bone-white twenty-sided die with tiny legs |
| mothq | Moth Queen | Moths hit two targets. | a large pale moth with a crown-like crest |

## Gem marks (drawn in code as engraved glyphs over the locked gem bodies)
Helpers: needle-h, needle-v, kiln, moth, bell, dye, quill, leaf, pearl, wild. Threats (dark toothed rim): knot, briar, snuff, press.

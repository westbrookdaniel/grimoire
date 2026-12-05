# Framing a table that stays still

Use the distance between the objects to tell the player where they are. A candle clipped by the edge, a strip of page edges beneath the board and a familiar resting on a ledge can establish a whole room. The centre then belongs to the 64 runes.

## What to borrow from the references

**Inscryption** gives its cards a place in the world. In the cabin screenshot, the near hand overlaps the table, the play spaces recede towards the dealer, and a few points of light describe the space beyond. The darkness makes the viewer imagine more room than the picture depicts. Give Grimoire a visible near edge and a far perch. Keep the runes square to the screen so the last row is as easy to swap as the first. [Daniel Mullins Games and Devolver's gameplay gallery](https://store.steampowered.com/app/1092790/Inscryption/)

**Potion Craft** gives the bellows, cauldron and mortar a shared ink edge and value range. Their different silhouettes explain what each does. **Cultist Simulator** spreads bright, compact cards over a low-contrast ground. The empty tabletop lets a single card or a pair read as a unit. Use the first game's material consistency for the wood, brass and paper, and the second game's restraint between the board and the hand. [Potion Craft gallery](https://store.steampowered.com/app/1210320/Potion_Craft_Alchemist_Simulator/) · [Weather Factory's gallery](https://weatherfactory.biz/cultist-simulator/)

**Balatro** has broad, slowly changing shapes behind comparatively small, crisp cards. The difference in scale is what makes background motion affordable to the eye. **Dicey Dungeons** goes further with everyday scenery. In the pool scene, the ladder, chair and inflatable swan remain legible behind the equipment because the player sees large shapes with relatively little internal texture. Use a clipped scroll or a single great sweep of nebula to establish place. Keep the tiny hard highlights for important pieces. [Balatro gameplay](https://www.playbalatro.com/) · [Dicey Dungeons developer gallery](https://terrycavanagh.itch.io/dicey-dungeons)

## Three places for the same board

| Setting | Physical support | Ambient motion to try in play |
| --- | --- | --- |
| Candlelit study | Page edges and a brass corner identify a closed ritual folio. A far desk edge supports the familiars. | Change the candle wick and one nearby brass reflection together. Keep the desk grain still. |
| Astral sanctum | A chipped stone edge and a visible underside give a floating slab weight. Deep violet void separates it from the hand. | Move one distant nebula band very slowly. Keep the stars around the board edge fixed during a match. |
| Dungeon table | A broad green felt surface, blank faceted dice and a pool of lantern light imply a game already in progress. | Let a far torch change the light on a stone joint. Keep the lantern and dice at rest while a spell resolves. |

Each proposal uses three depths of contrast. The room carries the darkest and closest values, the physical support gets a readable edge, and the runes get the clearest light-to-dark jump. At rest, no bright prop should suggest a seventh rune or a sixth card. Freeze the periphery on a critical hit and spend the brightest highlight at the match. Check the still before adding motion. It should already identify the room with the board covered.

## Put the HUD in the letterbox

Scale the 288×512 art uniformly by the largest integer that fits the safe viewport. Centre it on whole display pixels. For a 1170 px-wide viewport at 4×, the picture uses 1152 px and the remaining 18 px split into 9 px on each side. Top and bottom space depends on the usable height. Keep a single black field across that space, with no outlines or individual backgrounds around the values.

In the top safe bar, align the ward target to the left and the current score to the right on one baseline. In the bottom safe bar, anchor remaining swaps at the thumb side and group the six school totals in a fixed order. A familiar activation can briefly brighten its matching value. Keep safe-area insets and the home indicator clear. The values stay in place when their digit counts change.

An exact 9:16 device may have no letterbox at the chosen scale. In that case a compact HUD can occupy deliberately quiet strips within the scene, with details on inspection. Test that fallback with the fifth familiar and the largest expected score before committing the art. The concept images contain only the scene and pieces. The scoreboard, animation timing and safe-area fallback are proposals for the playable build.

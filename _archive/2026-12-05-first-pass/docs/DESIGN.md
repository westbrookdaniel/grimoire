# Grimoire (working title)

A roguelike match-3 deckbuilder. It uses Balatro's score thresholds and shop, and a branching map in the style of Slay the Spire. You play on a chaotic rune board, themed on tabletop-RPG wizardry (D&D-style spellcasting, but original: no WotC names, monsters or logos). The run is endless: your score is how far you get.

## Pillars
1. **The board is wild.** About half the runes on screen are special runes at all times. You can't solve it by swapping alone.
2. **Cards tame the board.** The loop is: play a card, swap, play a card, swap. Cards reshape, convert, clear and charge runes, so encounters can ask for combinations you could never make with swaps alone.
3. **Start simple, end absurd.** The starter deck is plain. Shop picks, familiars and upgrades stack until a single turn chains through the whole board.
4. **Mobile first, playable anywhere.** Portrait and one thumb. It adapts to desktop and to mouse, keyboard and gamepad.

## Core loop (one encounter)
- **Board**: 8x8 runes in 6 schools (Fire, Frost, Storm, Life, Shadow, Arcane). Swap neighbours to match 3+. Matches score points and fill mana for their school.
- **Special runes (~50% of the board)**: the refill keeps the board near its *chaos level* (default 50%, set per encounter). See the table below.
- **Hand of 3**: you draw 3 cards from your deck (the grimoire). Playing one draws a replacement. When the deck runs out, the discard pile is shuffled back. Cards cost mana from their school, or nothing for basic cantrips.
- **Ward and clock**: each encounter has a ward (a score threshold) and a time limit (an hourglass, ~60–90 s). Beat the ward before the sand runs out or the run ends. The clock pauses while a card resolves and during cascades, so big turns are never punished. *Open question: timer vs. a fixed number of swaps (Balatro hands). Test both in the prototype.*
- **Scoring**: each match or card scores **Power x Focus** (Balatro's chips x mult). Specials and cards mostly add Focus, so chaining them is how you reach big numbers. A d20 is rolled on each cast: a natural 20 doubles Focus.
- **Familiars** (Balatro's jokers): up to 5 passives on the ledge above the board. For example, an owl adds +Focus per Arcane match, and a toad doubles 5-matches.

## Special runes (starting set, all original)
| Rune | Trigger when matched or activated | Candy-Crush cousin |
| --- | --- | --- |
| Ley Line (H / V) | Clears its row or column | Striped |
| Ember Bomb | Clears a 3x3, then a second 3x3 | Wrapped |
| Prism | Swap with any rune: clears every rune of that school | Colour bomb |
| Chain Spark | Arcs to 4 random runes of its school | Fish |
| Mana Geode | No clear; gives +3 mana of its school | — |
| Glyph x2 / x3 | Multiplies the Focus of the match it's in | — |
| Warded (1–3 pips) | Needs that many matches to break; drops loot | Blocker |
| Cursed | Drains score each second until it's matched | Bomb timer |
| Frozen | Can't be swapped; a match next to it thaws it | Ice |
| Mimic | Changes school each swap | — |
| Wild | Counts as any school | — |
| Hatchling | Spawns a random special when it clears | — |

Blocker and curse specials are the encounter's "threat budget". Helpful specials are the player's. Card effects usually add helpful specials or neutralise threats.

## Cards (spells)
- **Starter deck (10)**: 4x Spark (convert 1 rune to a Ley Line), 3x Shift (swap any two runes, not just neighbours), 2x Gather (+2 mana of a school), 1x Fireball (3x3 clear).
- **Card families**: *Transmute* (change runes' school or type), *Evoke* (spawn specials), *Dispel* (remove curses, frost, wards), *Conjure* (temporary familiars), *Chronomancy* (+time or refunded swaps), *Metamagic* (the next card or match is doubled, extended or copied).
- Spell levels 1–9 act as rarity. Upgrading a card (rest site or shop) adds a "+" version, as in Slay the Spire.
- Controls: drag a card onto the board and release over the target. Untargeted cards cast when dropped anywhere on the board.

## Run structure (endless)
- **Map**: a branching node path, Slay the Spire style. Each **act** has about 8 nodes: Encounter, Elite (stricter ward, more threats), Shop, Rest (upgrade or heal a "life"), Event (a short choice scene) and Treasure. A **Boss** ends each act with a rule twist (e.g. "Shadow runes are cursed" or "no swaps, cards only").
- **Endless scaling**: there is no final act. Each act raises the ward, the chaos level and the threat share, and adds a new boss twist. Your high score is the acts and nodes cleared, plus your best single score.
- **Acts as places**: each act changes the scene, e.g. the study, the sanctum, the dungeon and the next one along. The board stays in the same spot, and only the surroundings change.
- **Shop** (after each encounter or at shop nodes): buy cards, familiars, scrolls (one-shot consumables) and dice (rerolls). You can remove a card for gold, so thinning the deck is a real choice.

## Controls
| Action | Touch | Mouse | Keyboard | Gamepad |
| --- | --- | --- | --- | --- |
| Swap runes | Swipe a rune toward a neighbour | Drag, or click then click a neighbour | Arrows move the cursor, Space picks, arrow swaps | D-pad / stick + A |
| Cast a card | Drag the card onto the board | Drag, or click the card then a cell | 1/2/3 pick a card, then aim and Space | LB/RB pick, aim, A |
| Inspect | Long-press | Hover | I | Y |
Invalid swaps wobble back. Every touch target is at least one 32 px cell (128+ device px at 4x).

## Layout and scaling
- **Native art**: 288x512 portrait (9:16). Integer nearest-neighbour scaling only. One art px is one screen px everywhere. Runes are 32x32 (board 256x256 at x=16, y=84). Cards are 48x64. Familiars are 24x24.
- **Phone portrait**: the scene fills the width at the largest integer scale. Extra height becomes black bars holding the HUD: the ward and score on top, the hourglass and mana at the bottom.
- **Desktop / landscape**: the same 288x512 scene in the middle at the largest integer scale. The space either side holds dimmed act scenery (the map path on the left, deck and discard counts on the right). The game is never stretched or re-laid-out inside the scene.
- Pixel font for all text (chosen with the art lock). No text is painted into the art.

## Art
- One palette (~32–48 colours) is locked from the chosen concept.
- Specials are drawn as an overlay on the base rune (a frame, glow ring or badge), so every special works in all 6 schools without 6x the art. Threat specials (warded, cursed, frozen) use a distinct cool or sickly treatment, so threats and helpers can be told apart at a glance.
- The UI stays out of the art's way: no boxed panels, the HUD sits in the black bars, and the art is dimmed behind overlays.

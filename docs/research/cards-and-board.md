# Grimoire · Cards, swipes and deckbuilding

**Give each swipe one spell.** Tap Frost Nib. The gem under your thumb takes on a frost outline. Swipe it into the gap between two frost pairs. Five gems crack in a line, a bell goes off in the middle, and the next card slides into your hand while the board is still falling. One card, one gesture on the board, one swap spent. The interesting decision was spotting the gap.

The owner has settled the swap-count budget and the action-first feel. Six swaps, the prices, the scoring figures and the card pool below are **prototype proposals**. The worked positions and scores are examples, with no playtest behind them yet.

## How a turn feels

| Rule | First playable version |
|---|---|
| Round | Shuffle the deck and draw three. Start with six swaps, a visible score target and, when present, one encounter condition. The last swipe resolves in full before victory or defeat. Win as soon as both conditions hold at the end of a swipe. |
| Cast | Every swipe carries zero or one spell. Every spell costs that cast opportunity. No mana, banking or separate end-turn button. Tap one of three cards to arm it. Tap a different card to change your mind. The swipe supplies its target and direction. |
| Commit | Release to exchange the two gems, apply the armed spell and then resolve the board. A bare swap must make a line of three or more. A spell also permits a setup move if its printed effect changes a gem, moves it unusually, changes a cell or delays a threat. A scoring-only spell still needs a match. Dragging back, hitting the edge or making an invalid move spends nothing. |
| Resolve | Take a snapshot of opening lines, then clear those lines and any printed direct hits together. A removed special fires its symbol. Resolve the resulting blasts before gravity, refill, then resolve new lines as cascade waves. Only after scoring do surviving threats tick once. |
| Hand | Discard the cast card and draw one. Unplayed cards stay in their slots. A bare swipe turns the whole hand over after it resolves, giving the player a way out of three poor options. When the draw pile runs out, shuffle the discard pile as needed. Draw as many as exist. Cards marked **Burn** stay out until the next round. All owned cards return for the next round. |
| Momentum | As soon as a swipe commits, expose the next hand and accept one changeable card selection during the cascade. Accept board coordinates only when the new board is stable. The player can slap the next spell down during the fireworks without accidentally targeting a falling gem. No animation, hint or pause consumes a swap. |

**Why give the player a cast every time?** In *Puzzle Quest*, matches earn the mana that powers spells. That makes a colour valuable before it completes an attack. In Grimoire the spell is often how the player creates the needed colour in the first place. Charging for the first Frost Nib could strand a hand on the exact board it was drawn to fix. A shared pool of action points introduces a different decision on every move: how many points to reserve for the swipe. Charging one cast opportunity makes the trade immediate. Planting a bell means giving up the diagonal move **on this swipe**. [505 Games on Puzzle Quest](https://505games.com/games/puzzle-quest-immortal/)

*Demon’s Mirror* is the closest precedent. Cards rearrange its grid, then the player traces a chain to claim the tiles. Its developer explicitly describes swaps and destruction as ways to prepare that chain. Grimoire can keep that relationship while letting gravity and newly aligned gems take over automatically after release. *Peglin* offers the useful pacing reference here. The player aims one orb, then all the pegs it strikes get their moment. [Demon’s Mirror](https://store.steampowered.com/app/1600910/) · [Be-Rad on board manipulation](https://steamcommunity.com/app/1600910/discussions/0/598524451529758856/) · [Red Nexus on Peglin](https://rednexus.games/)

**Keep the thumb moving.** Show each card’s verb and footprint in the hand: dye blue, cut a row, step diagonally. On touch, tint the landing cell and outline the guaranteed opening line or blast. Show the setup glyph if it scores zero. One optional hint can point to a legal move that advances the current objective. Avoid ranking every branch or forecasting random refills. Keeping two cards in familiar positions means only one new card usually needs reading. The same arm-and-aim sequence works with card shortcuts and a cursor, or shoulder buttons and a directional pad.

## Thirty spells

The **lead gem** is the one the player drags. The **landing cell** is where it ends up. Colour belongs to the gem, independently of its special symbol. Dye preserves the symbol. Inscribing a special replaces the old symbol and shows the change in the preview. A **wick** clears its row or column when removed. A **bell** clears itself and its four orthogonal neighbours. A **curse** sits on a cell and suppresses the symbol of any gem there until dispelled. Ordinary colour matches still work on cursed cells.

**Costs in both tables:** each card uses one cast. **Burn** adds a once-per-round cost for that physical copy. Every committed play still spends one of the round’s swaps. Timing conditions and sacrifices appear on the card. Setup effects happen once at landing unless the text specifies a later trigger.

### The ten-card apprentice deck

| Card | Copies | Family | Effect |
|---|---:|---|---|
| Frost Nib | 2 | Transmute | Dye the lead gem frost. A frost pair on either side of the landing cell becomes a five. |
| Cinder Nib | 1 | Transmute | Dye the lead gem ember. The fire and frost nibs share an aim gesture. |
| Crooked Stitch | 2 | Reposition | Swap diagonally by one cell. A diagonal setup is legal even when nothing clears. |
| Candlewick | 2 | Make a special | Inscribe a horizontal wick on the lead gem. If it completes a match now, it fires now. Otherwise it stays on the board. |
| Salt Chalk | 1 | Dispel | Lift the curse from the landing cell before the opening line resolves. |
| Knucklebell | 1 | Clear | Crack the lead gem on landing, firing any active symbol it carries. |
| Gold Underline | 1 | Score | Gain +2 Power if the lead gem belongs to an opening match. |

Ten cards give a recognisable opening hand with duplicates the player can later replace. Frost Nib sets up a precision match, Candlewick can leave a future detonation, and Knucklebell can cash it in. None asks the player to pick a colour from a menu.

### Twenty-three shop cards

| Card | Rarity | Family | Effect for one cast |
|---|---|---|---|
| Borrowed Hue | Common | Transmute | Dye the lead gem the colour of the gem it trades places with. |
| Lichen Brush | Common | Transmute | Dye the lead gem moss. If it lands on the bottom row, dye the gem above it moss too. |
| Winter Hem | Uncommon | Transmute | Dye the valid cells immediately left and right of the landing cell frost. Leave the centre gem its own colour. |
| Choir of Embers | Rare · Burn | Transmute | Turn every frost gem in the landing row to ember. Each keeps its symbol. |
| Bellseed | Common | Make a special | Plant a bell on the lead gem. |
| Tower Taper | Common | Make a special | Inscribe a vertical wick on the lead gem. |
| Twin Lanterns | Uncommon | Make specials | Inscribe a horizontal wick on each of the two exchanged gems. |
| Wax Rubbing | Uncommon | Copy a special | Copy the displaced gem’s symbol onto the lead gem. The donor keeps its symbol. Requires a donor with a symbol. |
| Broom Bristle | Common | Clear | Crack a strip of three centred on the landing cell, perpendicular to the swipe. |
| Gutter Comet | Uncommon | Clear | Crack the landing cell and every cell ahead of it to the board edge. |
| Glass Tithe | Rare · Burn | Clear | Shatter every gem of the lead gem’s colour. Requires sacrificing the symbol on the lead gem before it breaks. |
| Salt Hem | Uncommon | Dispel | Lift all curses in the landing column. |
| Candle Snuffer | Common | Dispel | Erase the lead gem’s threatening symbol and leave a plain gem of the same colour. |
| Bailiff’s Wax | Uncommon | Dispel | Ward the landing cell against the next curse placed there this round. An existing curse first lifts. |
| Longhand | Common | Reposition | Exchange two gems exactly two cells apart in a straight line. The middle gem stays put. |
| Brass Orrery | Uncommon | Reposition | After the swap, rotate its 2×2 square clockwise. A horizontal swipe uses the square below the pair, a vertical swipe the square to its right. At an edge use the other side. Show the four marked cells. |
| Errant Margin | Rare · Burn | Reposition | Send the entire landing row one cell in the swipe direction, wrapping the edge gem around. Requires a horizontal swipe. |
| Borrowed Silence | Common | Budget | Skip this swipe’s threat tick. A countdown at one stays lit, buying one more swipe to reach it. |
| Last Leaf | Uncommon | Budget | On the last swap of the round, double its Power. Earlier, the card can be held or turned over with a bare swipe. |
| Pocket Almanac | Uncommon | Budget | Set the nearest countdown to three if it has less time left. Its tick happens normally. Preview the target, breaking distance ties in reading order. |
| Second Impression | Uncommon | Copy a spell | Repeat the last common transmute or special-making spell you cast this round, at this swipe’s target. Its face shows the copied name and footprint while in hand. |
| Echo Vellum | Rare · Burn | Metamagic | The first wick that fires this swipe also cuts the perpendicular line through itself. One extra cut per cast. |
| Royal Colophon | Rare · Burn | Metamagic | Triple Power if the opening match containing the lead gem includes two or more specials. |

With about half the gems special, restricting most spells to one target is a feature. A frost gem bearing a bell is already two decisions’ worth of information. *Gems of War* demonstrates how far this vocabulary can go, including pieces that create more gems on destruction and pieces that require a spell or explosion to remove. Keep each Grimoire encounter to a small set of visible symbols. At refill, bias new symbols toward the board’s half-special target. Let player-planted symbols survive until used, even if the board temporarily runs rich. [Gems of War’s heroic gem rules](https://support.505games.com/hc/en/gems-of-war/articles/heroic-gems-153)

## What a swipe scores

**Score = Ink × Power**, banked once per swipe. A new swipe starts fresh. Ink tells you how much glass broke. Power tells you how well you arranged the opening and which bonuses fired.

| Source | Rule |
|---|---|
| Broken gems | +5 Ink per gem removed, including direct clears, blast victims and cascades. Two rays hitting the same gem pay once. A new gem falling into that cell is a new gem. |
| Opening line | Start at 1 Power. The longest straight line in the opening snapshot sets the base to 2 for four, or 4 for five or more. Intersections use their longest arm. Cascades never change this opening classification. |
| Falling matches | +1 Power for each refill that produces another wave of matches, up to +3. Later waves still earn Ink and fire specials. Multiple lines in one fall count as one wave. |
| Spells and familiars | Add printed Ink and Power, then apply printed ×Power effects. If nothing broke, score zero. Bank the product and update objective progress. |

**An early swipe.** Four frost gems include a horizontal wick. It clears six extra gems, then three more match on the fall. The receipt reads **13 gems → 65 Ink · four in line → 2 Power · one fall → +1 Power · 65 × 3 = 195**. With Gold Underline armed and the lead gem in the four, the same board pays **65 × 5 = 325**. The player can see exactly what the card bought. A bare three with no special pays 15. Use 150 as a first six-swap target to try, then tune against actual starter-board scores.

*Balatro* gives a hand a named starting value, puts Chips and Mult in two distinct fields, and lets scoring cards and Jokers visibly contribute in sequence. A player can remember which Joker made the red number leap. Give Grimoire the same readable event: hold both operands in a narrow HUD bar, briefly light the source gem or familiar, and keep the final equation visible until the next swipe. Combine an entire wave’s Ink into one pulse. Let a player tap the last score for the breakdown. The guaranteed opening footprint is available before release. The falling gems still get to surprise them. [Balatro’s official combo screenshot](https://www.playbalatro.com/press-kit/Screenshots/Combo%201.png) · [Balatro’s official FAQ](https://www.playbalatro.com/faq)

## What the shop changes

After every round, offer three spells with one purchase or a free skip. Beside them, offer a service to upgrade or erase one owned copy. Try 3 coins per win, common/uncommon/rare prices of 2/4/6, a 3-coin upgrade and a first erasure at 2, increasing by 1 with each erasure. One service per visit. Display the current deck beside the offers. Passives appear at region shops and boss rewards. *Slay the Spire* gives cards and relics distinct roles in a run. *Monster Train* makes upgrading and duplicating an existing card worth routing toward. Both ideas pay off here because a hand only has three slots. [Mega Crit on Slay the Spire](https://www.megacrit.com/press-kits/slay-the-spire/) · [Shiny Shoe on Monster Train](https://store.steampowered.com/app/1102190/Monster_Train/)

- **Commons** give reliable verbs. Uncommons add a second footprint or condition. Rares bend a rule or spend themselves for a large payoff. Let players skip even a rare. With two Frost Nibs in a ten-card deck, an ordinary opening three sees at least one about 53% of the time. Add four unrelated cards and it falls to about 40%. Thinning makes a visible difference. Keep a floor of three owned cards so a fresh round can always deal its hand.
- **Upgrade individual copies once.** Frost Nib gains +1 Power when its dyed gem matches on landing. Salt Chalk also cleans the cell the lead gem left. Knucklebell cracks the next gem along the swipe as well. Print the exact change in the shop. A region reward can occasionally duplicate a chosen upgraded card.
- **Equip up to three familiars.** Give each one a visible trigger. The **Soot Newt** earns +10 Ink per wick that fires. The **Choir Bat** adds +2 Power on a swipe that fires a bell and a wick. The **Rime Hare** doubles Power for an opening frost five. *Luck be a Landlord* makes repeatable symbol interactions worth drafting around. *Backpack Hero* makes placement part of an item’s value. Grimoire can do both with the board the player already reads. [TrampolineTales](https://trampolinetales.itch.io/luck-be-a-landlord) · [Backpack Hero developer FAQ](https://steamcommunity.com/app/1970580/discussions/0/3448087385663157641/)
- **Let a build get absurd in one gesture.** Suppose an opening frost five holds two specials. Across the resolution 24 gems break, two wicks and a bell fire, and two falls match. Soot Newt makes 140 Ink. Base 4 Power + 2 falls + 2 from Choir Bat makes 8. Royal Colophon triples it and Rime Hare doubles it: **140 × 48 = 6,720**. You set that up over several swipes, with a single cast on the payoff. Another deck can erase curses and use Gutter Comet to cut through marked cells regardless of colour.
- **Give endless play a source of growth.** At each boss clear, offer a permanent doubling of the base Ink paid by one chosen gem colour for that run. The player can specialise further or broaden the deck. Raise score targets by region depth against sample builds. Let the leaderboard count rounds survived, so farming a single swipe has no leaderboard value.
- **Put limits on repeated actions.** A special fires once per gem instance when destroyed. Cash out overlapping blasts together. Second Impression has an explicit list of eligible effects and cannot copy itself, Burns or another copy. Budget cards affect hazards and scoring while the swap count stays fixed. Preserve a lucky tenth cascade. For specials that generate more specials, make their offspring eligible to generate only on the next player swipe. That caps the feedback loop while all the breaks and points still resolve. Beyond display width, abbreviate the number in the HUD and retain the full score in the receipt.

*Inscryption* makes a sacrifice tangible by asking the player to give up a creature to play a stronger one. Glass Tithe uses a similarly visible price: the sacrificed symbol disappears under the player’s thumb. A board full of wicks makes that cost especially interesting. [Daniel Mullins on Inscryption](https://blog.playstation.com/?p=366772)

## What an encounter can ask

Use the score threshold in every round. Ordinary rooms can pay a shop coin for an optional feat. Make a feat mandatory at a clearly advertised gate or boss. Give the opening hand, initial board and refill rules enough information to support it. *You Must Build a Boat* makes keys the answer to a chest. *Cobalt Core* makes a movement card valuable because you can see where the incoming shot will land. Grimoire’s best prompt should likewise let the player point at the problem before looking down at the hand. [EightyEight Games on keys, swords and matching](https://play.google.com/store/apps/details?id=com.eightyeightgames.ymbab) · [Rocket Rat Games on Cobalt Core](https://store.steampowered.com/app/2179850/Cobalt_Core/)

| Room and visible objective | Why cast, and what counts |
|---|---|
| **The Unwritten Word** · Make an opening line of five frost through the gold letter. | Show frost, frost, **amber**, frost, frost across the letter row. Put a moss gem below the amber and keep all other frost away from the gap. Arm Frost Nib and swipe the moss up. The colour changes at landing, making five. A cascade five elsewhere leaves the letter blank. This is a good authored first lesson. |
| **The Bound Atlas** · Break the wax on two marked cells. | Wax sits on the board and cracks only when a spell hits its cell directly. Bare lines, blast splash and refill matches leave it intact. Knucklebell can stamp one seal, Broom Bristle can clip both if aligned, and Gutter Comet can reach one from the far end of the row. Preview which seals a cast will touch. |
| **The Crooked Stair** · Carry the silver gem across a diagonal threshold. | Mark the origin and its diagonal destination. The silver mark travels with the gem. Only the crossing on a committed exchange qualifies. Crooked Stitch can do it immediately. Position the gem on an ordinary match afterwards for an optional score bonus. |
| **The Soot Chapel** · Fire a wick on a cursed altar. | Place a frost wick beside the cursed altar with two more frost gems beyond it. Salt Chalk can carry the wick onto the altar, lift the curse and complete the three in one swipe. Alternatively aim Salt Hem elsewhere in the altar’s column, then swipe the wick into position on the next move. The altar records the cell where the wick fires. |

In *Dungeon Raid*, the enemies themselves occupy tiles and compete for the player’s attention with the resources around them. Use that pressure in the chapel: put the threatened wick in the same row the player already wants to score. One well-aimed spell can solve both problems. [Dungeon Raid press description](https://www.igdb.com/games/dungeon-raid/presskit)

**Boss example · The Bell Auditor.** Its rule is “My three brass cells must ring.” Three marked cells lie in the same row. Each needs a bell’s centre or its four-neighbour pulse to touch it once. Every second committed swipe the Auditor curses one marked cell, starting with the leftmost unlit one. Show the target and a two-pip countdown. Bells outside cursed cells can still reach in. A bell at the middle mark can ring all three if they are adjacent. Scatter them on a later visit to change the problem. Ordinary scoring continues and lit marks stay lit. *Wildfrost* telegraphs actions with counters. *Marvel Snap* assigns a local rule to a visible location. A mark and a countdown fit a phone better than a paragraph of exceptions. [Wildfrost counter system](https://store.steampowered.com/app/1811990/Wildfrost/) · [Marvel Snap locations](https://marvelsnap.helpshift.com/hc/en/3-marvel-snap/faq/93-what-are-locations/)

**Fairness has to be authored.** Advertise the boss before the previous shop. For a mandatory card-specific room, first check the deck for a qualifying effect. Put a qualifying card into one of the opening three, temporarily lending a common copy if needed. Reclaim loaners after the room. Seed one reachable solution using the actual opening hand and visible gems, including every required seal and the score target. Check the line with unhelpful refills and at least one swap to spare. If it fails, change the opening layout or soften the objective. Two isolated wax seals need two accessible direct hits or one accessible area hit. One loaner alone proves very little. For the Auditor, supply visible bells so both planting and repositioning are viable. If a settled board has no legal bare swap, remix movable gems at no cost, preserving room marks and the verified objective route.

**First phone playtest.** Use the ten-card deck, one ordinary score room, The Unwritten Word and the Auditor. Watch for three things: does the player arm their next card while the board falls, can they explain why the five paid more than the four, and can they point to the boss solution before opening a tooltip? If the player reads three descriptions between swipes, simplify the cards that stopped their thumb. If they routinely swipe bare, check whether the card preview changes an outcome they care about.

## Questions for the owner

1. Should a player be able to win an ordinary room on bare swipes when the board deals them a great line? My vote is yes. Save compulsory spellcraft for advertised objectives.
2. Is keeping two cards and drawing one after a cast the right interpretation of a three-card hand? I favour it for speed. A completely fresh three after every swipe would shift much more of the game into reading the hand.
3. Should a specialist boss lend its basic tool, or should owning the tool be the price of choosing an optional route? I’d lend it on the main route and reserve deck-entry requirements for marked side rooms.

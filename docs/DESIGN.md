# Grimoire: working design (fresh pass, 2026-12-05)

This builds on [BRIEF.md](BRIEF.md) (the owner's words) and the five reports in `docs/research/`. "Locked" means don't reopen it without the owner. "Proposed" means use it in the prototype, then playtest it.

## Gameplay revision (owner, 2026-12-05, after first phone play)
- **The board starts plain.** No random special gems. Marks (needles, kilns, moths, bells, leaves) come only from cards. Threats are the encounter's pressure: none in round 1, then a few, rising slowly, with occasional creep.
- **Cards are their own action, not a swipe modifier.** Drag a card onto a gem, or tap the card and then a gem. While you aim, the gems it touches light up and its rule shows in the bottom row (which replaces familiars, discards and pause while a card is selected). Instant cards (no target) boost the next swipe: +Power, diagonal, reach, echo, crown, hush.
- **Draw 1 card after every swipe.** Casting doesn't cost a swap. When swaps run out you can still play the cards in hand, or tap END ROUND.
- **Hand cards are small (38x48) and text-free:** art, school gem, footprint. Holding a card opens the big inspect card.
- **Balance** (tools/sim.ts): a random player scores ~4.5k per round, and a greedy bot with the starter deck ~19k. Targets start at 3,000 and grow x1.15 per round.
- The source of truth for card rules is now `src/game/content.ts`; the CONTENT.md spell table predates this revision.

## Scoring pivot: cell charge (owner, 2026-12-05)
- Falling chains were too random to build around, so they're now a small flat bonus (5 Ink per gem). They add no Power and no charge.
- **Cells hold charge (0-5)** for the whole round. Charge belongs to the board square, not the gem. A line of 4 charges its cells +1, a line of 5+ charges them +2, and an L/T crossing adds +1 more.
- In the opening wave (the clear you caused), **a gem cleared on a cell with charge n pays 10 x (n+1) Ink**.
- **Power comes from shape:** 3 -> 1, 4 -> 2, 5+ -> 3, L/T +1, plus cards and familiars.
- **Charge cards:** SIGIL (starter, charges a plus), LEY (charges a row), FOCUS (doubles charge in a 3x3), WELL (+3 on a cell, +1 around it). Blast cards (kiln, needles, nova...) cash in charged areas.
- Sim: random play scores ~2.7k a round, a greedy bot ~21k with the starter deck. Round 1 target 2,500, growing x1.15 per round.

## Locked
- **Swap budget, no timer.** About **20 swaps** per round to reach the score target (owner: 6 felt far too few). Unused swaps pay a little gold. Score targets must be retuned for 20 swaps.
- **Feel: actiony, not puzzly.** Input is never blocked: you can queue the next swipe or card while a cascade plays. Use local hit-stop, recoil and big footprints, and keep the HUD steady.
- **Canvas.** Native **180 x 320** portrait, integer nearest-neighbour scaling only. Wide and desktop screens use the **same centred portrait column**; the scrolling pattern fills the rest of the window (owner, 2026-12-05). There is no separate desktop layout.
- **Board.** **7 x 7**, 24 x 24 cells, gem silhouette 18–20 px. The board spans x 6–174 and y 62–230. *(The layout research beat the special-gems research's 7 x 8 because of touch targets.)*
- **Five gem families**, told apart by silhouette first and colour second. Candidate colours: ember `#DF694D`, sun `#ECB857`, jade `#59AF83`, frost `#72BCD5`, aether `#BD83C5`. Final colours come from the locked concept.
- ~~About 50% of gems are special at all times.~~ Superseded: the board starts plain and cards add the marks (see the revision above).
- ~~Hand of 3, armed card rides on the next swipe.~~ Superseded: cards are cast onto gems directly (see the revision above).
- **Cards** are 48 x 60 at x = 10 / 66 / 122, y = 234. Each has a 32 x 32 illustration, with its name and cost drawn at runtime.
- **HUD.** **No black bars.** Outlined Monogram text sits straight on the pattern. The top shows score / target, round / boss countdown and swaps left as a number, with a thin progress line under it. The bottom shows familiar sockets, the discard count and pause. Space everything generously.
- **Cards (Hearthstone-style).** In hand, a card shows only its art, school gem, name ribbon and a footprint icon. The full rules appear on a large inspect card when you press or select it. Tappable things in menus look like buttons, and shop sections are clearly separated.
- **Font.** [Monogram](https://datagoblin.itch.io/monogram) (CC0), everywhere.
- **Endless run.** A boss every 5 rounds. Each 5-round place previews its boss, and you choose a safe fight or an elite. Your high score is the number of rounds survived.

## Proposed (prototype values)
- **Score targets:** about 350 for round 1, about 510 for round 5 and about 2,400 for round 30. Threats rise from 5% to 30% of specials. See [endless-run.md](research/endless-run.md).
- **Specials:** the 14-gem roster in [special-gems.md](research/special-gems.md). The opening mix uses 5 marks.
- **Cards:** the 30-spell pool and 10-card starter deck in [cards-and-board.md](research/cards-and-board.md). Scoring is Ink x Power.
- **Shop:** buy, upgrade, duplicate or erase cards. A common card costs about 4 coins. There's no interest.
- **Input parity:** see the control table in [layout-and-input.md](research/layout-and-input.md).

## Owner answers (2026-12-05)
1. **Special + special swaps fire** without making a match. Blasts of different colours can fuse.
2. **The hand is always 3 cards.** It never grows.
3. **A lucky swipe with no card can win** an ordinary round.
4. **Bosses lend a missing tool** on the main route.
5. **A good player usually falls around rounds 15–20**, and round 30 is a standout run. There is a **daily seeded run**: the same school, deck and seed for everyone, on endless rules.

## Art direction
**Owner's picks (2026-12-05):**
- **Gems and cards:** the Bell Engine gems, unchanged. The locked palette, gems and cards are in `art/concepts/locked/`.
- **Background:** the painted backdrops were rejected because they didn't feel integrated. The background is a **code-drawn scrolling geometric pattern**: a 24 px star-lattice tile that matches the gem cell, in shades of one indigo, drifting diagonally in whole pixels. Menus use a darker version of the same pattern.
- **Hand:** the cards sit tight and overlap, with a visible deck pile beside them.
- **UI mockup:** `mockup/index.html`, built from `mockup/src.html` by `mockup/build.py`.

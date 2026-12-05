# Grimoire: brief (fresh start, 2026-12-05)

This is the owner's brief, as given. Nothing here has been decided beyond what the owner said. Research and concepts come next.

## The game in one line
A match-3 game played with a deck of cards, Balatro-like, themed on D&D-style wizardry (original IP only: no WotC names, monsters or logos). Pixel art.

## What the owner asked for
- **Wild board.** You swipe "gems" that carry all sorts of effects, like Candy Crush's line clears and bombs, but far more varied. About **half of all gems on screen, at all times**, do something a plain gem doesn't.
- **Cards drive play.** The loop isn't just swapping. It's: play a card, swipe some gems, play a card, swipe. Because cards can deal with the randomness, levels and boards can demand much harder, more specific combinations than a normal match-3 could.
- **Deck of cards, draw about 3 at a time.**
- **Deckbuilding.** The deck starts basic and grows wild as you add cards.
- **Score threshold within a limit** (Balatro-like). Hit the target "within a time set" (a timer or a set budget; to be decided), then move on.
- **Shop after each round** to modify your deck.
- **Progression and variety, Slay the Spire style.** You travel through different places and situations.
- **Endless.** There's no fixed run length. You try to get through as many rounds as you can, and that's the high score.
- **Mobile first**, in portrait. Responsive out to normal computer screens. Works with multiple input types (touch, mouse, keyboard, ideally gamepad).

## Decided since (owner, 2026-12-05)
- **A swap budget, not a timer.** Each round gives a fixed number of swaps to hit the score target (like Balatro's hands). No real-time clock. (The owner briefly said "timer", then corrected it to a swap count.)
- **Action over puzzle.** Even without a clock, it should feel fast and actiony, not slow and thinky: snappy input, constant motion, huge chain reactions and big effects, cards slapped down mid-flow. The game should never feel like staring at a static puzzle.

## Pipeline rules (from /pixel-art-pipeline)
- One pixel scale, one palette, one pixel font. Integer nearest-neighbour scaling only. No text painted into art.
- UI gets out of the art's way: no boxed panels, the HUD sits in bars outside the painting, and the art is dimmed behind menus.
- Every generated image goes through `art/tools/` (pixelsnap, slice_sheet, atlas) before use.

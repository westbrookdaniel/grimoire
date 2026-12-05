# Grimoire

A pixel-art match-3 card roguelike: swipe gems on a 7x7 board where half the gems are
special, play a spell with each swipe, break the score ward within 20 swaps, shop,
and push as many rounds as you can. Mobile portrait first; it scales to any screen
and plays with touch, mouse, keyboard or gamepad.

    npm install
    npm run dev        # http://localhost:5173 (add --host to test on a phone)
    npm run build      # static site in dist/
    npm run sim        # balance sim (npx tsx tools/sim.ts [trials] [casual])

QA helpers (dev server running on :5288): `node tools/qa.mjs`, `tools/qa-touch.mjs`,
`tools/qa-flow.mjs` drive the game headlessly and write screenshots to tools/shots/.

- Design: docs/BRIEF.md, docs/DESIGN.md, docs/CONTENT.md, docs/research/
- Art: art/concepts/locked/ (palette, gems), art/batches/ (spells, familiars)
- Code: src/engine (display, text, input, audio, tweens), src/game (board rules, run,
  content), src/scenes (title, map, play, shop, events, menus, tutorial), src/ui

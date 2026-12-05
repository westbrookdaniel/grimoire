# Grimoire — layout and input

Start with a **180 × 320 portrait canvas, a 7 × 7 board on 24-pixel cells, and three separate cards directly below it**. On a 360-wide phone that gives each gem a 48-unit touch target. Keep the score, target and **swaps left** in sight through every cascade. A spell should travel from the hand to its target in one stroke. The player can line up the next action while the current one resolves. These are prototype recommendations against the [owner’s brief](../BRIEF.md).

## What carries over from other games

| Precedent | What to take into Grimoire |
| --- | --- |
| Balatro | A hands-on comparison describes buying and using an item on mobile by dragging it to a destination, combining selection and action. Make the board itself the spell destination. A drop on the right row should be the entire cast. [Mobile hands-on](https://www.shacknews.com/article/141549/balatro-mobile-impressions) |
| Slay the Spire | The PC touchscreen patch raised dragged cards above the finger. An iOS update later removed the hovering card. A large card following the thumb can hide exactly what the player wants to see. Keep the rules in the hand area and show only a small target marker on the board. [PC patch notes](https://store.steampowered.com/news/posts/?appgroupname=Slay+the+Spire&appids=646570&enddate=1664931794&feed=steam_community_announcements) · [iOS version history](https://apps.apple.com/us/app/slay-the-spire/id1491530147) |
| Marvel Snap, Loop Hero, Luck be a Landlord | Snap shipped native widescreen on PC. Loop Hero’s mobile port rebuilt the touch interface. The developer of Luck be a Landlord explicitly moved edge controls inward for phone cutouts. Preserve the board and its rules across formats, but give the hand and HUD anchors of their own. [Second Dinner](https://marvelsnap.com/marvel-snap-is-better-than-ever-on-pc/) · [Playdigious](https://playdigious.com/games/loop-hero) · [TrampolineTales’ porting notes](https://blog.trampolinetales.com/dans-devlog-may-2023/) |
| Royal Match, Candy Crush Saga | A Royal Match rocket points along its blast and accepts tap or swap. Candy Crush stripes communicate a full-row or full-column effect. Let players read the matching family from the outline and the effect from a mark inside it. Reserve a single board tap for selection so a player can examine a wild gem safely. [Dream Games’ power-up guide](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/6-creating-and-using-the-power-ups/) · [King’s striped candy guide](https://candycrush.zendesk.com/hc/en-us/articles/13939175958941-Learn-all-about-the-Striped-Candy) |
| Dicey Dungeons, Peglin | Dicey Dungeons puts the die requirement on the receiving slot. Peglin’s mobile update offers alternate aiming. Show which cells accept a spell as soon as it leaves the hand, and give precise taps the same targeting rules as a fast drag. [Official Dicey Dungeons wiki](https://wiki.diceydungeons.com/doku.php?id=mechanics%3Adice) · [Red Nexus mobile release notes](https://play.google.com/store/apps/details?id=com.RedNexusGamesInc.Peglin) |
| Celeste, Shovel Knight | Celeste artist Pedro Medeiros describes choosing a 320 × 180 game canvas up front. Shovel Knight’s original 1080p presentation used 4.5× scaling and later gained a pixel-perfect option. For Grimoire, accept the leftover margin whenever the next whole scale will not fit. [Medeiros on consistency](https://saint11.art/blog/consistency/) · [Yacht Club on resolution](https://www.yachtclubgames.com/blog/breaking-the-nes/) · [Pixel-scaling option](https://old.yachtclubgames.com/2020/02/shovel-knight-treasure-trove-final-update-excitement/) |

## The portrait canvas

Unless otherwise marked, dimensions below are **art pixels**. The 168 × 168 board leaves six pixels of breathing room on each side. At the narrow phone fixture, seven 48-unit targets occupy 336 of the 360 available units. Eight at the same pitch need 384. Squeezing eight columns into the same board cuts the pitch to 42. A ninth row also puts the most distant targets farther from the hand. Seven square rows still hold 49 gems, roughly 24–25 specials at the owner’s intended density. That is plenty to test whether players can read a chain before asking for more cells. Apple recommends a 44-point hit region for buttons, Android recommends 48 dp. [Apple hit targets](https://developer.apple.com/design/tips/) · [Android touch targets](https://developer.android.com/codelabs/jetpack-compose-accessibility)

| Element | Native size | Drawing and use |
| --- | --- | --- |
| Gem | 24 × 24 cell, 18–20 px silhouette | The whole cell accepts input, including the gutter. Give each matching family its own outline. Carve the effect into the face, e.g. twin horizontal cuts for a row, a ring for a burst. Keep the outer shape visible on every special. |
| Hand | 3 cards, each 48 × 60, 8 px gaps | Origins at x = 10, 66, 122. At the narrow fixture each card is 96 × 120 logical units. Use a 32 × 32 illustration, a short verb and a target glyph. Full names and rules belong in inspect. Keep each hit area fixed while its card lifts or is spent. |
| Small sprites | 8 × 8 marks, 12 × 12 pile/passive icons, 16 × 16 map nodes | Draw each at its native size. Put any interactive icon inside a distinct hit area at least 24 × 24 on the reference canvas. Adjacent hits must never overlap. |
| Type | One bitmap face. Labels use 5 × 7 ink on a 6 px advance. Body uses a hand-drawn 7 × 9 strike on an 8 px advance and 12 px line. | At 2 logical units per art pixel, labels have 14 units of ink height and body has 18. Give large-text mode an additional 10 × 13 strike of the same face. Every strike uses the same pixel grid. Draw all labels at runtime. |

### What the player sees and reaches

| Native y range (end excluded) | Contents |
| --- | --- |
| 0–24 | A continuous ink-coloured HUD bar. Stack `SCORE / TARGET` above `340 / 600` at left. Put `SWAPS` above a steady `5` at right. A hairline under the score fills toward the target. Reserve digit widths so a chain cannot push the swaps count sideways. Abbreviate long scores in the bar and show exact values in Pause. |
| 24–62 | A painted sliver of the current place. A distant tower, changing skyline or sparking window can identify the round. This is the first place to spend spare height. |
| 62–230 | The board. The upper cells ask for a reach. Put the hand tight against the lower edge so the common card-to-board stroke is short. Keep score bursts at the struck edge of a row and clear targeting marks visible throughout. |
| 230–296 | A 4 px seam, then the three cards at y = 234. The quiet strip below the painting makes their silhouettes legible. Show selection with a lifted corner and a bright rune. Keep neighbouring cards exposed. |
| 296–320 | One bottom bar holds the draw pile/count, passives/count, discard/count and pause, from left to right. Example widths are 42, 66, 42, 30. A triggered passive briefly replaces its summary icon. Tap the group for the full list. Bottom actions sit above the system gesture area. |

Use the palette’s darkest ink and lightest parchment for numbers. A wick burning down one notch per swap gives the budget character without implying a running clock. Only a committed swap advances it. A visible digit and a change in the wick’s shape carry the same information. Reserve frames for physical objects such as cards. On menus, map the whole painting to darker palette entries and set type directly on the dimmed scene.

## Screen classes and margins

Use **180 × 320** for portrait and **336 × 216** for wide. Switch to wide when safe width / safe height is at least **1.30**. On wide screens put the board at (4, 32), the hand at (176, 114), (230, 114), (284, 114), and the pile controls below the hand. The score and swaps share the top bar over the board. Above the hand, show the focused card’s full rule or the last passive trigger. This makes the width useful even on a 1024 × 768 window. Extra width beyond this composition can reveal more of the location at either edge.

Measure the drawable **after** system and window insets. Let `k = floor(min(safe device width / layout width, safe device height / layout height))`. One art pixel becomes exactly **k × k framebuffer pixels** across the scene, lettering, effects and menus. Snap drawing and the viewport origin to whole framebuffer pixels, disable filtering, and invert that same transform for hit testing. Recompute on rotation, split view, browser zoom or monitor change. On the web, size the backing store to the measured device-pixel content box where available. CSS viewport dimensions alone do not determine k. [Pixel-perfect canvas sizing](https://web.dev/articles/device-pixel-content-box/) · [WebKit safe-area insets](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)

The table treats the requested sizes as **logical viewport units** (CSS px or equivalent points/dp), and gives explicit device pixel ratio (DPR) fixtures. Insets are sample top/bottom values with zero side insets. Read actual insets on the device. The footprint is the base layout before opening up the scenery. L/R shows the margin on **each** side. The last column accounts for all remaining safe height. Values are rounded for display.

| Viewport | DPR | Insets T/B | Class | k | Base footprint, logical | Cell, logical | L/R each | Extra safe height, logical |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: | --- |
| 390 × 844 | 3 | 47 / 34 | Portrait | 6 | 360 × 640 | 48 | 15 | 123 in painted strip |
| 430 × 932 | 3 | 59 / 34 | Portrait | 7 | 420 × 746.7 | 56 | 5 | 92.3 in painted strip |
| 360 × 800 | 3 | 24 / 24 | Portrait | 6 | 360 × 640 | 48 | 0 | 112 in painted strip |
| 820 × 1180 | 2 | 24 / 20 | Portrait | 7 | 630 × 1120 | 84 | 95 | 16 in painted strip |
| 1024 × 768 | 1 | 0 / 0 | Wide | 3 | 1008 × 648 | 72 | 8 | 60 top / 60 bottom |
| 1366 × 768 | 1 | 0 / 0 | Wide | 3 | 1008 × 648 | 72 | 179 | 60 top / 60 bottom |
| 1920 × 1080 | 1 | 0 / 0 | Wide | 5 | 1680 × 1080 | 120 | 120 | 0 |
| 2560 × 1440 | 1 | 0 / 0 | Wide | 6 | 2016 × 1296 | 144 | 272 | 72 top / 72 bottom |

Anchor the portrait HUD to the safe top and the hand, board and footer together to the safe bottom. Reveal or tile whole pixels of scenery between HUD and board. Leave any final sub-tile remainder as a flat palette colour. The base layout on the 430-wide phone has a fractional **logical** width because each art pixel is seven physical pixels at DPR 3. On a fractional-DPR device check the touch pitch separately. For example, 360 wide at DPR 2.625 gives k = 5 and a 45.7-unit cell. Widen the pitch to 26 art pixels using the spare width (seven cells take 182 of 189 available art pixels), keep the same gem sprites, and take the extra 14 px of board height from the painting. That restores a 49.5-unit target. Use the same 26 px minimum for footer hit areas on this fixture, borrowing two more rows from the painted strip. Extremely narrow windows below 336 logical units cannot fit seven 48-unit touch targets side by side. Keep the entire board visible and the tap-select path available there.

## Swapping and casting at speed

| Action | Touch | Mouse | Keyboard | Gamepad |
| --- | --- | --- | --- | --- |
| Swap | Swipe from a gem toward an orthogonal neighbour and lift. Or tap the first gem, then its neighbour. | Same drag or click-click. | Arrows move a cell cursor. Space picks the source and the next arrow swaps. | D-pad moves by one cell. South button picks the source and the next direction swaps. |
| Targeted cast | Drag from a card and release on the board. Or tap the card, then tap the target. | Drag/drop or click card then target. Hover previews the footprint. | 1–3 arm the matching slot. Arrows aim from the last board focus, Enter casts there. | Bumpers cycle and arm hand slots. D-pad aims, south casts. Retain the last aimed cell. |
| Untargeted cast | Flick the card onto any part of the board, or arm it and tap the board. | Same. | Press its slot key to cast immediately. | Cycle to the slot and press south to cast. |
| Inspect, back, pause | Hold a still card/gem to inspect. When a gem or card is selected, the passives button in the footer temporarily becomes Read. Tap the armed card or the selected gem again to cancel. | Secondary click cancels. Use the visible inspect action or a stationary hold for detail. | I inspects focus. Esc cancels, backs out or opens Pause from idle. Tab cycles board, hand and utilities. | West inspects, east cancels/backs out, Menu pauses. North cycles board, hand and utilities. |

Keep focus on a stable slot or board coordinate across inputs. Directional focus follows the visible layout in menus. Restore it to the opening control on close. Show prompts for the last device actually used. In swap-selection mode, tapping a distant gem selects that new source. Tapping a different hand card switches selection immediately. Put action feedback on the first visible frame after contact.

**Gesture rules.** Start with a direction threshold of one-quarter cell and a dominant axis at least 1.25× the other. An ambiguous diagonal can straighten before release. Returning to the source cancels. Every swipe exchanges at most one orthogonal pair, even if it crosses several cells. A legal release commits once. An illegal swap, off-board release or interrupted gesture costs zero. A stationary hold of about 350 ms opens inspect and consumes the release. Crossing the drag threshold first starts aiming immediately. Capture the active pointer until release and ignore other fingers for that action.

**Aim without covering the spell.** For a row spell, light both ends of the row. For a burst, draw four corners around the affected cells. Keep the hit point directly under the finger and put a duplicate of the target’s silhouette and effect mark in its hand slot for identification. Leave the card artwork in its slot while aiming so the player can see the whole board. A press on a cell previews known effects. Random refills appear during the cascade. Touch-down on the second tap shows the same preview as a drag. Release casts straight away. Dragging back into the hand, releasing outside a valid target, Escape or gamepad back cancels. For a two-target spell, mark the first and commit on the second. A resolved cast or swap stands once it has revealed new gems.

**During a cascade, accept one next action.** Show a hollow rune at the requested destination immediately. A new valid gesture replaces the pending one, and Cancel clears it. Execute at the first rules-safe boundary, without waiting for particle trails or score counting. Bind swaps to the two gem identities and their cells, a gem spell to its intended gem, and a row spell to its row. For example, a queued row clear can still fire after refills. A queued swap whose blue gem disappeared should fade with a short “Gem moved” cue. Charge a swap or spend a card exactly once, only when it executes legally. Finishing a round, opening a menu or losing app focus clears the buffer and the active gesture. Drain the final swap’s entire chain before comparing score with target. This keeps a winning last cascade from opening the defeat screen.

## The rest of the run

| Screen | Portrait composition and action |
| --- | --- |
| Map | Put the current stop and reachable forks in the lower half. The route continues upward into the painting. Use distinct node shapes and a short place/risk caption on focus. A reachable node activates on release. Swipes or page arrows pan the route. The D-pad moves along connections. |
| Shop after every round | Put currency in the top bar. Set three separate wares on a painted shelf with runtime names and prices below. Tap one for its rule and a distinct “Buy · 6” action. Dragging it into the satchel makes the same purchase in one stroke. Leave via a fixed lower action. Disable unaffordable buys visibly and keep sold slots in place. |
| Deck, draw and discard | A three-column scrollable index uses the hand’s card silhouettes, one-line names and copy counts. Name the pile and its total at the top. Show the remaining draw pile grouped by card unless the rules reveal its order. Tap/activate opens inspect. Back restores the same item and scroll position. |
| Card or gem inspect | Dim the painting. Give the full name, effect in plain language, and a small example of its target footprint. Draw the same sprite at its native density and let the text use the width. A fixed Back action restores play. Browsing or dismissing a description spends nothing. |
| Game over / high score | Lead with **rounds cleared** and personal best. Losing in round 8 after clearing seven records 7. Then show final score/target and the cause of defeat. Place New run and Return at the foot, after the final cascade has settled. |

**Accessibility.** Give each matching family a silhouette that survives greyscale and every special a second mark that survives loss of hue. Use light/dark corner brackets for focus and hatching for illegal targets. The large-text setting reflows rules and changes the deck index to a list. In battle, move longer labels into the detail readout and keep score and swaps visible. Offer remapping and a tap path for every drag-only action, including shop and route navigation. Pause suspends resolution. Backgrounding does the same. Resume from the saved simulation step. Reduced motion removes shake, flashes, drifting scenery and floating numbers. Short ordered highlights still show which gem fired and where the chain went. [W3C on redundant colour cues](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [W3C on alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

**First playtest.** On a 360-wide phone, load a board with 25 specials. Ask a player to distinguish a matching family from a blast direction, hit a top-row gem with either hand, slide back to cancel, and queue a row spell during a refill. Try a last-swap win and a queued swap whose target disappears. Repeat the shop → map → round loop with taps alone, then with keyboard and gamepad. The arithmetic above checks fit. Thumb comfort, glyph recognition and the timing values still need hands-on testing.

**Questions for the owner**

1. Can two adjacent specials make a legal swap without forming a match? Recommend showing that pair as a valid target if its combination triggers.
2. Can the hand exceed three during a round? Three permanent slots let players remember each card by position. A fourth would need a deliberate overflow rule.
3. Should a spell be able to interrupt an active cascade and change its outcome? Start with a visible one-action buffer that fires at the next stable board, then test an interrupting spell if mid-chain intervention is part of the game.

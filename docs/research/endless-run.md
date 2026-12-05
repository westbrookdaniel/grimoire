# How far can your grimoire take you?

Give the player **six swaps per round, a free spell before each swap, and a shop after every clear**. Every fifth round is a named boss. Beat it, turn the page to a new place, and keep the deck. The record is the number of boards cleared. A player who dies on round 30 has a score of **29**.

The swap limit, action feel, frequent shop and survival score come from the [owner’s brief](../BRIEF.md). The numbers below are proposed starting values. They have not been playtested.

## Six swaps, with room for a trick

*Puzzle Quest 3* provides an unusually close comparison. In its Action Points mode a board move costs one point, a spell can be cast between moves for free, and a sufficiently large match earns points for the following turn. *Peglin* makes one aimed shot satisfying through everything it hits on the way down. Give a Grimoire player that pleasure on an ordinary swipe and a way to set up something extraordinary with a card. [505 Games’ Action Points guide](https://support.505games.com/hc/en/puzzle-quest-3/articles/action-points-24) · [Red Nexus Games on Peglin](https://store.steampowered.com/app/1296610/Peglin/)

| Decision | Proposed rule |
|---|---|
| What uses a swap? | A legal, committed player swipe spends one. Cascades, spell effects, previews, canceled targets and invalid swipes are free. A board with no legal swipe reshuffles for free, preserving special and threat counts. |
| How often can I cast? | Shuffle the deck and draw three at round start. Cast up to one card before each swipe. Keep unplayed cards and refill the hand to three after the swipe settles, reshuffling the discard when needed. Swiping immediately is always legal if the board has a move. A cast can manipulate gems, trigger a chain, or finish the round. Drawing or copying a card does not reopen the cast. |
| Can I earn another swipe? | Make it a card worth drafting. Example spell *Second Wind* reads “Make a four-gem line with your next swipe to gain one bonus swap.” Check the initial match so a lucky refill cannot trigger it. One bonus swap can be earned per round across all sources. It can rescue the sixth swipe. The default deck has no refund. |
| When does the round end? | Resolve the entire cast or swipe, including its cascades and refund. Reaching the target wins, including on the last swap. Otherwise, zero remaining swaps ends the run. The shop opens on a win, before another action can spend swaps or farm points. |
| What are unused swaps worth? | One coin per unspent starting swap, capped at two coins per clear. Spend starting swaps first. A bonus swap never pays out. The counter can show six ordinary pips and one distinct bonus pip. A two-swap miracle and a four-swap clear both earn the full bonus. |

**Make the hand playable while the board is loud.** Let the player pick up the next card while a chain is resolving. A tap can queue an untargeted cast for the next legal window. For a targeted spell, show the settled board for the drop and cancel without cost if its target disappeared. Drop a queued action if the chain ends the round. Accept the next swipe as soon as gem positions settle, while sparks and score digits are still flying. Give immediate feedback on contact, escalate sound and motion with each link, and compress repeated detonations into a volley. The fifth explosion should feel bigger without making the player wait five times as long. *Bejeweled Blitz* builds spectacle from special gems detonating in cascades. King’s *Sugar Crush* lets a winning board play out its remaining effects. Both are good references for the feel of a last-swap finish. [EA’s Bejeweled Blitz description](https://apps.apple.com/us/app/bejeweled-blitz/id469960709) · [King’s Sugar Crush guide](https://candycrush.zendesk.com/hc/en-us/articles/360000750858-What-s-a-Sugar-Crush)

## Five rounds in one place

*Balatro* gives each ante a recognizable small blind, big blind and boss, with a special encounter at ante eight and an endless option. *Slay the Spire* makes the route itself a wager between safe and risky encounters. *Monster Train* gives that choice a concrete payoff by placing different deck services along the route and previewing bosses. Use a small fork that fits on a portrait screen. The player should be able to see what they are risking, what they can earn and which boss they are preparing for in one glance. [Balatro FAQ](https://www.playbalatro.com/faq) · [Mega Crit on the Spire](https://store.steampowered.com/app/646570/Slay_the_Spire/) · [Shiny Shoe on Monster Train](https://store.steampowered.com/app/1102190/Monster_Train/)

| Round in place | What happens |
|---|---|
| 1 · Arrival | A forgiving board teaches the local effect. Reveal the fifth-round boss and both arms of the fork, including the next two encounters, before the first local purchase. |
| 2 · Fork | Take a normal fight and a rest, or an elite fight and treasure. Rest lets you put one chosen spell in the next opening hand. The elite asks for 15% more score and pays two extra coins. Its treasure puts one of two revealed single-use spells into the next opening hand. It takes one of the three slots and disappears after the round. |
| 3 · Consequence | Each arm has a different scored board. For example, the bridge has a horizontal band of helpful line gems. The flooded passage has more volatile gems that you can set off from either end. You knew these layouts when choosing the fork. |
| 4 · Reunion | Both routes meet for a fight and an optional, fully priced event. A bookbinder might offer to replace a named starter with a shown uncommon for three coins. Decline in one tap. |
| 5 · Boss | One named foe with one visible board rule. On a clear, award its coins, open the usual shop, and show the next place. The deck and wallet travel with you. |

Every row is one scored board and one shop, including the elite and boss. Rest, treasure and events sit in the corresponding shop visit. Both routes therefore award exactly five rounds. *Brotato* uses the break between short waves for shopping. Keep that cut sharp here too. Show the next board’s condition above the wares and give players who want to keep moving a single **Continue** button. [Blobfish on Brotato’s waves and shop](https://store.steampowered.com/app/1942280/Brotato/)

**Make places teach the boss.** At the Glassworks, stripe gems fire along furnace rows. Its boss shutters one clearly marked row for the next swipe, then moves the shutter. At the Drowned Archive, floating sigils drift one cell on marked swipes. Its boss shows two arrows indicating which columns will drift. An Ash Orchard could grow seed gems that burst when cleared twice. Show the first example safely on arrival, let the player exploit it on a fork, then ask them to read it under pressure.

Draw places from a seeded shuffled bag, visiting each once before refilling. At a bag boundary, exclude the immediately previous place from the first draw. On a revisit, pair the familiar effect with a different authored layout and a compatible boss variation. For a playable proof, two places and two bosses are enough to test the crossing and first return. For the longer run, four places with alternate layouts buy more variety than piling a fifth simultaneous rule onto one board.

## Score and board pressure through round 30

Calibrate the score unit first. For this sketch, an opening-deck swap with ordinary card use and its natural cascades averages **about 100 points**. That makes 350 a roughly four-swap opener and leaves two swaps for a bad draw. If the real prototype averages 40, multiply every target by 0.4 before evaluating the curve. Six gives the starter room for a setup swipe, a payoff and a recovery from a poor refill. Five makes that recovery more expensive. A seventh adds another full hand decision to every difficult board. Keep the budget steady across places so the player can feel what their deck has gained.

| Rounds | Arrival | Fork, normal | Third | Reunion | Boss | Threats among specials |
|---|---:|---:|---:|---:|---:|---:|
| 1–5 | 350 | 385 | 420 | 455 | 510 | 5% |
| 6–10 | 475 | 525 | 570 | 620 | 690 | 10% |
| 11–15 | 650 | 715 | 780 | 845 | 945 | 15% |
| 16–20 | 890 | 980 | 1,070 | 1,155 | 1,290 | 20% |
| 21–25 | 1,220 | 1,340 | 1,465 | 1,585 | 1,770 | 25% |
| 26–30 | 1,670 | 1,835 | 2,005 | 2,170 | 2,420 | 30% |

Specials occupy **about half the board from round one onward**. The threat percentage is a share of those specials. On a 64-cell example with 32 specials, that is about two threats in the first place and ten in the sixth. The other specials give the player material for chains. Set the mix on generation and steer refills toward it. A spell that purges threats should buy relief across subsequent moves. Threats remain matchable, telegraph their trigger in swaps, and enter with at least one player response before firing. A cracked gem, for example, marks its neighbors and drains their chain bonus after two swipes unless cleared. Cap threats at 30% of specials even deep into a run.

The table has a deliberate dip after each boss. The round-15 boss needs about 158 points per swap across six, round 20 needs 215, and round 30 needs 404. A deck that averages 300 has comfortably earned its way past round 20, but it needs a new interaction or a spectacular chain before 30. Show the elite’s actual target before committing, rounded to the nearest five (round two is **445**). Boss targets already include their premium.

After round 30, let the arrival target in place *p* be `1,670 × 1.50^(p−6)`, where place 7 starts at round 31. Apply the five position factors `1.00, 1.10, 1.20, 1.30, 1.45`, then round once to the nearest five. Round 31 asks for 2,505 and round 35 for 3,630. The target can keep climbing while the board stays readable. Use scores that can grow beyond fixed-width integers and compact their display. Starting at the third place, give revisited bosses a stronger version of the rule the player learned, such as two alternating shutter positions forecast a swipe ahead. Keep an ordinary scoring line open and avoid blanket bans on an entire school. *Hades*’ Extreme Measures changes particular boss encounters, a model for making a familiar opponent worth learning again. [Supergiant’s Pact and boss notes](https://www.supergiantgames.com/blog/hades-welcome-to-hell-update-patch-notes/)

**Test the swaps before tuning the escalation.** Replay the same dozen openings with five, six and seven starting swaps, first with the starter deck and then with a deck bought through ordinary shops. Include fast, plausible swipes as well as deliberate setups. Record clear rate, swaps actually used, casts played, longest wait before the next input, and whether a loss came from low output or a board with no useful reply. Look for typical first clears on swipe three or four and first-boss clears on five or six. If the first boards routinely use all six, lower their targets. If cards are routinely left in hand because the animation got in the way, fix input before giving players a seventh swap. For later bosses, try a deck that sets up a huge line clear and one that scores steadily by clearing threats. If only one can reach 2,420 even with good play and appropriate purchases, adjust its rival’s payoffs before raising the target.

## The shop

Start with **zero coins**. Pay **four for a normal clear, six for an elite, eight for a boss**, plus the zero-to-two unused-swap bonus. Coins carry between rounds. Pay once per clear. Overkill gets the full chain animation and a personal best, with no extra currency. Pay no interest in the first version. Balatro’s remaining-hand payout makes an efficient clear tangible, while its interest gives a reason to hold cash. Grimoire wants the first shop to put a new spell in the player’s hand. Even a last-swap escape buys a common outright. *Luck be a Landlord*’s designer describes giving a player enough to spin again after making rent with exactly zero left. That is a good standard for a narrow win. [Balatro’s regional publisher on cash-out and interest](https://gamesource-ent.jp/news/detail/289) · [TrampolineTales on paying rent exactly](https://blog.trampolinetales.com/questions-and-danswers/)

| Offer | Coins | Stock and limits |
|---|---:|---|
| Common / uncommon / rare spell | 4 / 6 / 9 | Display three face-up spells. Always include a common. Buy a copy into the deck for the next round. Purchased slots stay empty until a reroll or the next shop. |
| Upgrade one owned spell | 6 | Once per shop. Show its printed upgrade, such as extending a two-gem recolor to three. Each copy upgrades once. |
| Remove one card | 5, then 7, 9, up to 11 | Once per shop. The price rises only after a removal and persists for the run. Keep at least four cards for the three-card hand. |
| Reroll all three spell slots | 2, then 3, then 4, etc. | Prices reset in the next shop. Services keep their prices and purchase limits. Show the price on the button. |

For example, a first clear on swipe four yields **6** coins. Buy an uncommon now, take a common and bank two, or upgrade a starter immediately. Clear on six and the wallet still holds **4**. A player who wants a nine-coin rare can skip a purchase or take the elite road. Keeping the base reward larger than the efficiency bonus gives a struggling deck a chance to change course.

## What survives the run

Keep a personal depth record, a record per school, boss stamps, and new starting schools earned through simple feats. For example, everyone starts with a scribe who recolors small clusters. Clear the first boss to open a glassworker whose starter prepares line clears. Give both the same six swaps and opening economy. Offer school unlocks as different starting decks, with the standard shop pool available from the first run. The built deck, its upgrades and the wallet expire on defeat. *Inscryption*’s Kaycee’s Mod uses challenge milestones to open cards and challenges. *Vampire Survivors* carries gold into permanent upgrades. For this particular record, horizontal unlocks keep two players’ “round 20” comparable. [Daniel Mullins Games on Kaycee’s Mod](https://steamcommunity.com/app/1092790/announcements/?l=english) · [poncle on Vampire Survivors](https://poncle.games/vampire-survivors.html)

Stamp a place in the book every five clears. On the result screen, lead with **“23 rounds survived · personal best by 4.”** Below it, show the last boss defeated, the spell behind the biggest chain, and how close the failed board came. A text share might read *Grimoire Daily · 23 rounds · 4 bosses · Glassworker · last board 91%*. Equal depth earns equal rank. Chain size and failure percentage give two players something to talk about without rewarding stalling.

For a daily, give everyone the same UTC-date seed, rules version, loaned school, deck and shop pool, including new profiles. Seed boards, offers and routes separately so rerolling shop stock never changes the next board. Only the first start counts for that day’s ranking. Save and resume that attempt across interruptions, including midnight, under its original date. Repeat plays and shared custom seeds are practice. Save after each committed action and purchase so reopening the app cannot redraw a losing hand. Start with a local best and a shareable result. A global board can follow once identical actions on identical seeds give identical results across input devices. [Mega Crit’s Daily Climb announcement](https://steamcommunity.com/games/646570/announcements/detail/1667893138240704350)

## Decisions for the owner

- Does one cast per swipe give the hand enough freedom, or is playing two cards together essential to the fantasy? Test a single card that permits a second cast before widening every turn.
- Where should a reasonably experienced player expect to lose an ordinary run? My tuning target would be three or four places, with round 30 a score worth sharing. This decision matters more to the curve than the raw point scale.
- Should the daily be an endless endurance contest too, or a shorter fixed chapter for a different audience? I would launch with the same endless rules and keep one meaning for the score.

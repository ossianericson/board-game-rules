# Board game rules app

One self-contained web page with condensed rules, table tools and a few playable games, in English and Swedish. Owner: Ossian. He mostly uses it on an iPhone, and writes in Swedish or English.

- Site: https://ossianericson.github.io/board-game-rules/ (GitHub Pages, branch `main`, root folder)
- `index.html` and `Board game rules.html` are **generated**. Never edit them by hand. Edit `src/` and build.

## Build, test, publish

```
pip install playwright --break-system-packages && playwright install chromium   # first time only
python3 src/build.py          # writes ../index.html and "Board game rules.html"
sh src/test.sh                # logic tests, then browser tests at phone size
git pull --ff-only && git add -A && git commit && git push origin main
```

Pages deploys in about a minute. Check with `gh api repos/ossianericson/board-game-rules/deployments`. Browsers can hold the old page for ten minutes. After each release, also send Ossian `Board game rules.html` for use from Drive or Files.

## Files

| File | Contents |
|---|---|
| `src/rules.txt` | English rules. `@@ Category`, `# Title\|year\|#color\|players and time\|link`, `## Section`, then `-`, `1.`, `\| table`, plain text |
| `src/exp.txt` | English expansions and house rules. `# Title`, `## Name` (a trailing `~` marks it "overview") |
| `src/sv/r1–r4.txt`, `e1–e2.txt` | Swedish. **Same number of lines and the same line types as the English**, checked by `svload.py`. `~` or `~5` copies lines unchanged, `## =` reuses an earlier translation |
| `src/cards/<game>_en.txt`, `_sv.txt` | Cards for the card lookup, see "Card lookup". Read and checked by `src/cards.py` |
| `src/picker.py` | Data per game: player colors, who starts, fun questions, timer suggestions, the playable games in groups, most CSS |
| `src/play.css` | CSS for the playable games |
| `src/js/t1_core.js` | Players, colors, saved data, who starts (wheel, fingers, question) |
| `src/js/t2_timer.js` | Turn timer, time bank, shared timer, the bar at the bottom |
| `src/js/t3_score.js` | Score sheets per game (`SC`) |
| `src/js/t3_fyrman.js` | Score sheet for Fyrmanswhist, with its own screen |
| `src/js/t3_bismarck.js` | Score sheet for Bismarck. A game with its own sheet has `draw` in `SC` |
| `src/js/t3_bridge.js` | Score sheet for Bridge, with its own screen |
| `src/js/t3_canasta.js` | Score sheet for Canasta, with its own screen |
| `src/js/t4_round.js` | Round helper per game (`RD`) |
| `src/js/t5_play.js` | Playing times, tabs, mounting the tools. Must be last: it closes the shared function |
| `src/js/t6_sound.js` | Dice sounds, tested by `test_sound.py` |
| `src/js/t6_dice3d.js` | Dice in 3D (D4, D6, D8, D10, D12, D20), used by Yatzy, backgammon and the dice tool |
| `src/js/t6_dice.js` | Dice per game |
| `src/js/t7_logic.js` | Pure game logic with no page access, tested in Node |
| `src/js/t7_bgnet.js` | Backgammon: the network for level Hard, match chances and the doubling cube, tested by `test_backgammon.js` |
| `src/js/t7_yatzy.js` | The computer player in Yatzy, tested by `test_yatzy.js` |
| `src/js/t7_holdem.js` | Pure logic for Texas hold'em, tested by `test_holdem.js` |
| `src/js/t7_bismarck.js` | Pure scoring for Bismarck, tested by `test_bismarck.js` |
| `src/js/t7_bridge.js` | Pure scoring for Bridge, tested by `test_bridge.js` |
| `src/js/t7_cards.js`, `t7_<game>.js` | Pure logic for the card games against the computer, one object per game in `SP`. The functions every game has are listed at the top of `t7_cards.js` |
| `src/js/t8_*.js` | Screens for the playable games. `t8_shell.js` is the frame |
| `src/js/t8_lookup.js` | Card lookup: the search box on a game's rules page |
| `src/js/t8_table.js` | The card table shared by the card games in `SP`: other players, middle, own hand, buttons, results. What a game gives it is listed at the top |
| `src/js/t7_duel.js`, `t8_duel.js` | Search and screen shared by the board games for two (`SD`) |
| `src/js/t7_pat.js`, `t8_pat.js` | What the solitaires in `PAT` share. The table is `table` in `t8_cards.js` |
| `src/js/t7_chess.js` | The computer player in chess |
| `src/js/t7_box.js`, `t8_dice.js` | The contract (`TS`) and the screen (`tbord`) shared by the dice games with several seats from queue number four |
| `src/tests/duellib.*`, `patlib.*`, `seatlib.py` | Shared tests for the board games for two, the solitaires, and the dice games with several seats (`tslib.js` and `tblib.py` for those in `TS`) |
| `src/tests/test_webkit.py` | The dice in WebKit, the engine of Safari. All other screen tests run in Chrome only. What to install is at the top of the file |
| `src/tests/cardlib.js`, `cardlib.py` | The shared logic test and screen test for the card games |

## Rules for the content

- Write rules in own words, short and plain. Never copy rulebook text.
- Every text exists in both languages. Names printed on English components stay in English.
- Check facts against a rulebook. If something is from general knowledge or assumed, tell Ossian.
- The rules themselves must work without JavaScript, because the iPhone file preview runs none. Tools and games may need it.
- Everything runs offline in one file. No servers, no outside libraries, no tracking.

## Order on the front page

Agreed with Ossian on 24 December 2026, changed by him the same day. `test_order.py` checks it.

1. "Play here / Spela här", open: tiles for every game that can be played, in four groups: Small games, Solitaire / Patiens, Card games / Kortspel, Casino games (`PLAY` in `picker.py`). Patiens is only for card games you play alone (11 of them).
2. "Rules / Regler", last, folded from the start: Board games, Card games, Small games, Casino games (`KO` in `build.py`; the order in `rules.txt` does not matter). Board games come first because they cannot be played in the app. Swedish names are in `CAT` in `build.py`.

- **A card game that can be played goes in three places:** a tile in `PLAY`, its rules page, and `CARDS` in `picker.py`, which gives the button "Play here in the app / Spela här i appen" in the rules.
- Searching unfolds the groups with a hit. When the search is cleared they go back to how they were.
- Inside each group A–Z **by the Swedish name**, in both languages, because the language switch needs the same order. "The" does not count. One exception: Vändtia stays first among the rules of the card games, but not among the tiles.
- A new small game or casino game that can be played goes in both places. The category follows the type of game: blackjack, baccarat, craps, sic bo and Texas hold'em are casino games, and mahjong is a small game although it cannot be played in the app.
- Do not move rules into "Play here": that part is hidden without JavaScript.

## Playable games

Requirements from Ossian: no server, no hidden hands between people on the same phone, saved games, and everything easy to find: under "Play here / Spela här" at the top of the front page.

Add a game with `PG.id={n:[en,sv], fe:'#background', set:{chips:[...]}, count, help:[en,sv], start(settings, players), resume(state), layout}` and a line in the right group of `PLAY` in `picker.py`, and for a card game also in `CARDS`. Useful helpers in `t8_shell.js`: `psave(state)`, `later(ms, fn)` (cancelled when the game is closed), `msg(html)`, `pend(title, html, button, again)`, `duel()`, `deck()`, `kf(card)`. Always escape names with `esc()`. Draw random numbers with `rnd(n)`.

Game in progress: `psave(state)`. Finished: `psave(null)`.

Now there: Klondike, FreeCell, Spider and the eight solitaires below, Yatzy, chess for two or against the computer, the small games from 25 December 2026 (see below), Reversi, backgammon, Find pairs, six-card Golf, blackjack, baccarat, craps, sic bo, Texas hold'em, roulette, the dice games in queue number four, Chinese checkers, kalaha, and the card games in the queue below that are marked done.

Dice in 3D (`D3` in `t6_dice3d.js`, how to call it is at the top of the file): asked for by Ossian on 24 December 2026 and chosen from a mockup. Yatzy throws the dice over the sheet (`toss`, real physics, usually 1.7 seconds, at most about 2.6). Backgammon and the dice tool roll them where they are (`hop`, about 1.3 seconds). All six-sided dice are 3D, those of Conan, Wingspan, Quacks, Carcassonne and Pandemic included, and so are D4, D8, D10, D12 and D20 (`kin` works out the shapes, `die_` draws them).
- On D4–D20 the number that counts turns dark and large when the die has landed and the others turn pale. A D4 has no side up: the number belongs to the corner at the top, and is drawn large on the side facing the viewer. Opposite sides add up to one more than the number of sides, 6 and 9 are underlined from D10 up, and a D10 goes from 1 to 10. Chosen by Claude.
- The result is drawn with `rnd` and, in Yatzy and backgammon, saved **before** the dice roll. The movement is then turned so that the right side ends up on top, so it never affects chance, and leaving during a roll never gives a new throw.
- One canvas lies over the game (`d3:1` in `PG`) or over `#dg` (`.d3w`). The elements `.die.c3` with a `.bx` inside are still the buttons and carry the `aria-label`; `D3.show` draws a die where each `.bx` is. Call it last in the drawing function, because with reduced motion the roll is done at once.
- `test_dice3d.js` checks thousands of rolls (right side up, on the table, home again), `test_dice3d.py` the screens. The Yatzy sheet has smaller rows below 740 px of height, so that it fits an iPhone in Safari.

Dice sounds: `SND` in `t6_sound.js`, made in the code (no sound files), off from the start, saved as `snd` and shared by every game with `d3:1` and the dice tool. `hop` and `toss` say when the dice hit something (`.hits`), so the knocks fit the movement, and leaving silences the rest. No audio is created before the sound is turned on. On an iPhone the mute switch silences it, which is the intention (general knowledge, not tried on a real phone). Claude cannot listen: how it sounds has only been checked as numbers.

Backgammon: board and rules are `b...` in `t7_logic.js`, level Hard and the cube in `t7_bgnet.js`, the screen in `t8_board.js`. Easy and Normal use hand-written weights (`beval`). Hard (`bhard`) uses a small network trained by self-play (`BGD`, two parts: contact and race; answers win, gammon win, gammon loss) and tries its best five moves against all 21 answers, about 0.2 s at most on a computer. Match to 1, 3, 5 or 7 (`s.m`, one game from the start). The doubling cube (`s.cb`) is off from the start and only offered in a match. `s.cf`: 0 before, 1 during and 2 after the Crawford game. `s.f` is `d` while a double waits for an answer and `x` between two games, both saved, so leaving never loses a match. `bcube` decides for all levels, with Easy and Normal misjudging their chances. Chosen by Claude: no Jacoby and no beavers, 64 is the highest, a player whose cube already gives enough points for the match cannot double (it could only hurt), and when the computer doubles depends on `.65` of the way between "gains" and "should be dropped". Tests: `test_backgammon.js` (each level beats the one below, same numbers every time), `test_backgammon.py`.

Yatzy against the computer: logic is `ya...` in `t7_yatzy.js`, the screen is `t8_yatzy.js`. 1 to 6 seats, each a person, computer easy or computer normal (`skip` in `PG`). `yacpu` gets only the dice, the roll, its own column and the level, and the next dice are drawn after its choice. Easy keeps what it has most of (about 170 points a game), Normal counts out the average of every way to keep the dice for the rest of the turn (about 220). "Skip ahead / Hoppa fram" plays the computer's turns at once. Only people set records. After a person has filled a row, the computer waits 1.7 seconds so that Undo can be tapped. Row values `YAP` and `YAB` and all of this are chosen by Claude. Tests: `test_yatzy.js` (averages compared with trying every outcome), `test_yatzy.py`.

Blackjack: logic is `j...` in `t7_logic.js`, the screen is `t8_blackjack.js`. Six decks, dealer stands on every 17 and checks for blackjack, double on any first two cards and after a split, split same rank only up to four hands, split aces get one card each, no insurance. Bets are in tens so 3:2 is always whole. `test_logic.js` plays a million rounds with basic strategy and checks the house edge (about 0.4 %). A table full of splits scrolls, but the dealer and the hand in turn stay in view.

Roulette: logic is `rou...` in `t7_logic.js`, the screen is `t8_roulette.js`. One zero, standard payments, no la partage. A bet is a key such as `s17` or `p17-20`, listed above `rouSpots()`. All bets are open, so 1–4 players share the table: tap a name, then bet. The number is drawn and saved before the wheel turns, so leaving during the spin never gives a new one. The buttons 1, 2, 3, 4, 6 choose how many numbers a chip covers, and a tap goes to the nearest such place, because lines between numbers are too thin for a finger. With reduced motion on, the wheel does not spin. `test_logic.js` checks that every bet loses exactly 1/37, `test_roulette.py` taps all 145 places.

Baccarat and craps: logic in `t7_casino.js` (`bac...`, `cra...`), both screens in `t8_casino.js` with the shared helpers `CAS`, CSS `cas-`, `bac-`, `cra-` plus roulette's name buttons and chips. 1 to 4 people at the same table: tap a name, then bet. The amount on a bet is that of the chosen player, the others show as dots.
- **Baccarat** is punto banco: eight decks, fixed drawing rules, Banker pays 0.95:1, tie 8:1. The smallest chip is 20, so that the 5 % is a whole number. The round is drawn and saved before the cards are turned one by one.
- **Craps:** pass, don't pass (12 gives the bet back), odds behind pass (at most 3, 4 or 5 times), numbers (place bets) and field (2 pays 2:1, 12 pays 3:1). A place bet stays until it is taken down and rests on a first throw. On 6 and 8 a chip of 10 counts as 12, so that 7:6 is whole. The dice are thrown with `D3` like in Yatzy; the result, payments and next shooter are saved before they roll. A round ends when the pass line is decided.
- Rules checked against casino guides (Caesars, Venetian, Squawka) and Wikipedia. The tests compare with published figures: baccarat 1.06, 1.24 and 14.36 % by three million rounds, craps exactly over all 36 throws.
- Chosen by Claude: 12 in the field pays 3:1 (some tables 2:1), place bets only when there is a point, no come bets, no odds behind don't pass, no bets on doubles, no pair bets in baccarat, the chip values. Tests: `test_casino.js`, `test_casino.py`.

Chinese checkers: logic is `hx...` in `t7_logic.js`, the screen is `t8_chinese.js`, id `chinese`. 121 holes, corners 0–5 clockwise from the bottom, goal = corner + 3. 2, 3, 4 or 6 seats, each a person, computer easy or computer normal (`skip` in `PG` hides the name box for a computer seat). Asked for by Ossian: you win when no hole in the goal is empty and at least one piece there is yours. A tap takes the closest usable hole within 0.8 hole widths, and sliding shows a ring and a magnifier before release. The game saves moves, not boards, and Undo goes back to the latest move by a person. Easy sees at most two hops; normal also looks at its own next move. `@star` in `rules.txt` draws the board.

Texas hold'em: logic is `nlh...` in `t7_holdem.js` (state described at the top), the screen is `t8_holdem.js`, CSS prefix `hq`. One person (seat 0) against 1–5 computer players. No limit. All amounts are in tens; an odd ten in a split goes to the first winner left of the button. An all-in smaller than a full raise does not open the betting again for those who have acted, unless several together make a full raise. The button moves to the next player still in; with two left, whoever had the big blind gets the button. Unmatched bets go back before the pots are made. A side pot can have one owner left if the others in it folded. `nlhcpu` may only use its own cards, the board and the betting; a test swaps all hidden cards and expects the same move. Normal beats Easy in the test. When the person folds, the hand can be skipped to the end.

Kalaha: logic is `kal...` in `t7_logic.js` (`kalsow` plays one move, `kalbest` is the computer), the screen is `t8_kalaha.js`. Ossian's rules: 3–6 balls, extra turn, capture of the last ball and the bowl opposite, and the player whose side is empty gets the balls left on the other side (as in Swedish rulebooks; the English rules let each keep their own). This also holds when a capture empties the other player's side. The screen shows the board `v` while balls are sown one at a time, but the finished move is saved at once. `test_logic.js` checks 20,000 random games against a separate referee. `test_kalaha.py` tests the screen.

Spider: logic is `spi...` in `t7_spider.js`, the screen is the solitaire table in `t8_cards.js` (`table(o)`, shared with Klondike and FreeCell; `o.all` cards, `o.face` which card is shown). 1, 2 or 4 suits; one suit is all spades, two are spades and hearts. Checked against Wikipedia and solitaire.com: 54 + 50 cards, no empty column when new cards are dealt, a finished suit goes away by itself. Chosen by Claude: with fewer than ten cards on the table a column may be empty, no points, a tap goes to the same suit first. The hint only suggests moves that improve something. The hints alone win about one game of four with one suit. Tests: `test_spider.js`, `test_spider.py`.

Card deck (`KD` in `t8_shell.js`, asked for by Ossian on 25 December 2026): "Kortlek" in the start panel ("Nytt") of every card game but Uno, which has cards of its own. Five decks (classic, four colors, big signs, old, dark) and four backs, all drawn in CSS, saved as `kort` and shared by all games. `data-kd` and `data-kb` on `#pv` set the variables `--kb` (face), `--ki` (black), `--kr` (red), `--kl` (edge), `--k1` and `--k2` (back) at the top of `play.css`: use these for anything that looks like a card, and the class `fz0`–`fz3` for the suit, so that four colors work. Which decks there are is chosen by Claude. A new card game gets the choice through `kbord`; others are listed in `kdon`. Tests: `test_deck.py`.

Full screen (`fs...` in `t8_shell.js`, asked for by Ossian on 25 December 2026 as an option, only if it works): a button in the start panel of every game where the browser has the Fullscreen API (Android, iPad, computers). Safari on iPhone does not have it, checked in December 2026 (caniuse: partial, iPad only), so there the panel instead says how to put the page on the Home Screen, where it opens without the address bar (`display: standalone` in the manifest). Nothing is shown when it is opened from there. Closing a game leaves full screen. That saved games do not follow from Safari to the Home Screen is general knowledge. Tests: `test_full.py`.

Chess against the computer (asked for by Ossian on 25 December 2026): `CHE` in `t7_chess.js`, the screen is `t8_board.js` like before. It is a quick copy of the rules in `t7_logic.js` with a search of our own (alpha-beta, a memory of positions, captures followed to the end); the tests check it against the published numbers of positions and against `cmoves` in random games. The values of the squares are simple formulas chosen by Claude, and there is no opening book. Easy looks one move ahead with large errors and now and then does not see what can be taken. Normal looks three moves ahead with small errors. Hard uses at most 450,000 positions (six moves ahead or more, about 0.7 s on a computer). `think` works in steps so that the phone can draw in between. In the test Normal wins every game against Easy, and Hard 8 of 8 against Normal with a sixth of its positions. How strong they are for a person is not known. Chosen by Claude: the computer accepts a draw after 20 moves each unless it stands better, the colors are drawn and then change places. Tests: `test_chess.js`, `test_schack.py`; chess for two is in `test_boards.py`.

### Board games for two

Four in a row, Nine men's morris, checkers and five in a row (asked for by Ossian on 25 December 2026) share one screen, `t8_duel.js` (`dbord`), and one search, `t7_duel.js` (`SD`, `sdbest`). What a game gives them is listed at the top of the two files. Two people, or one against the computer (Easy, Normal); the players change places after each game; Undo goes back to the latest move by a person. `--h` is the height of the board area. Everything that can be used has the class `do` and a `data-i`. Tests: `duellib.js` (whole games, odd moves refused, Normal beats Easy) and `duellib.py` (screen), one `test_<id>.js` and `.py` per game, and the list `DU` in `test_webkit.py`.
- **Four in a row** (`fyra`): checked against Wikipedia and general knowledge of the game. Own look: sand-colored grid, orange and purple. Never call it Connect Four or use its blue, red and yellow. Normal looks at 150,000 positions a move at most (about 0.2 s on a computer).
- **Nine men's morris** (`kvarn`): checked against Wikipedia and a printed rule sheet (Noris). A man in a mill may only be taken when all are in mills. Chosen by Claude because the sources do not say: two mills with one move take one man, and a draw after the same position three times or 50 moves in a row without a man taken. That three men may move anywhere is a choice, on from the start. Normal avoids going round in circles when it is not behind.
- **Checkers** (`dam`): English draughts on 8 × 8, checked against Wikipedia and ludoteka.com. The number of positions after 1–7 moves agrees with the published figures (`test_dam.js`). A king that goes any distance is a choice, off from the start: it may land on any empty square behind the captured man, and a captured man is taken off at once. Chosen by Claude: a draw after the same position three times or 40 moves each without a capture or a man's move. The app only allows legal moves and marks the men that can move.
- **Five in a row** (`luffar`): 15 × 15 squares and the first cross in the middle, as described by Svenska Luffarschackförbundet (renju.se), checked against Wikipedia. Three in a row on 3 × 3 is a choice. Chosen by Claude: more than five in a row also wins, and no other limits for the player who starts. The squares are about 25 px wide on a phone, so a finger slides with lines that show the square and the mark is made when it lets go (`wire`). A click without a pointer (screen reader, tests) works too. Easy looks one move ahead and now and then misses a three. Normal finds wins with fours in a row (`fours`) and searches three moves ahead among the best squares, about 0.1 s on a computer. In three in a row Normal never loses, which the test tries in every way.

### Dice games with several seats

Ludo and Ten thousand (asked for by Ossian on 25 December 2026): each seat is a person, computer easy or computer normal, as in Yatzy. Tests share `seatlib.py`. "Skip ahead / Hoppa fram" plays the computer's turns at once. The roll and the move are saved before anything moves.
- **Ludo** (`fia`, called Fia med knuff in Swedish): logic is `FIA` in `t7_fia.js`, the screen is `t8_fia.js`, CSS `fi-`. Rules from a printed Swedish rule sheet (Akademibokhandeln), compared with English Wikipedia (Ludo): 40 squares, 1 brings out one man and 6 two, a 6 rolls again, no passing your own men. From Wikipedia: the exact number to get home, and only the man on the square where you stop is knocked out. **The Swedish sheet differs there:** as summarised, whoever is passed is also sent home and the man stops there. Not used, and Ossian can say if he wants it. Choices: only 6 (then one man), and two on a square block the way. Chosen by Claude: a move must be made if there is one, two men on a square are both knocked out, no limit for sixes in a row, the starter is drawn, the game ends when the first is home, no undo because the die has already been seen. Easy moves at random but often knocks out, Normal weighs steps gone against the risk of being hit. Normal wins 88 % against one Easy and 48 % against three.

- **Ten thousand** (`tiotusen`, files `t7_tio.js`, `t8_tio.js`, `test_tio.*`, CSS `tt-`): logic is `TIO`. Sources differ a lot in points. Followed: a Norwegian rule sheet (minskole.no: doubling for each one more, three pairs 1500, straight 2000, 1000 to get started), compared with Wikipedia (Dice 10000, Farkle), which has the same points for ones, fives, three of a kind and three pairs. From Wikipedia: rolling all six again is allowed, not a must, and one last turn for the others. Chosen by Claude: four of a kind and a pair are not three pairs, goals 10,000 and 5,000, 1000, 500 or nothing to get started, alone the fewest turns are saved as the best. Normal has worked out the average of every choice (`table`, about 590 points a turn, made in some 30 ms), Easy keeps all it can and stops at about 300 (about 500 a turn).

### Sea battle and Code breaker

- **Sea battle** (`skepp`, Sänka skepp in Swedish): logic is `SKE` in `t7_skepp.js`, the screen is `t8_skepp.js`, CSS `sk-`. Only against the computer. Never called Battleship as a title, since that is Hasbro's trademark (only a ship and a search word). 10 × 10 and ships of 5, 4, 3, 3 and 2, checked against Wikipedia and several rule pages. Choices: ships may lie next to each other (off, as is common on paper), a hit gives another shot (off). Chosen by Claude: the app always says which ship was sunk, the starter is drawn, your fleet is kept for the next game. The computer only gets `view`: its own shots and which lengths are left. Easy fires at random and next to hits (about 65 shots to sink all), Normal counts how many ways the ships that are left can lie (about 40). The screen never holds the ships that have not been found.
- **Code breaker** (`koden`, Knäck koden in Swedish): logic is `KOD` in `t7_koden.js`, the screen is `t8_koden.js`, CSS `kn-`. Never called Mastermind (only a search word). Rules checked against Wikipedia (Mastermind, Bulls and cows). Own look: eight symbols that differ in both shape and color, and the answer as a figure and dots. 4 or 5 symbols among 6 or 8, repeats or not, 10 guesses (12 with 5 symbols). Chosen by Claude: a choice that shows how many codes still fit, the same guess twice is refused, the best result is saved for each set of choices.

### Solitaires from 25 December 2026

Eight solitaires asked for by Ossian. The rules are one object each in `PAT` (`t7_pat.js` and `t7_<id>.js`), the screens `patgame(id, o)` in `t8_pat.js` and `t8_<id>.js`, on the same table as Klondike, FreeCell and Spider (`table` in `t8_cards.js`). What a game gives is listed at the top of the two files. Everything that changes lies in the piles and `s.x`, so Undo works by itself. Hints are used for taps too: a card goes where the hint says if there are several places. "No more moves" is shown when nothing can be done. Tests: `patlib.js` (deals, whole games by the hints and at random, no card lost) and `patlib.py` (screen, five sizes), one `test_<id>.js` and `.py` per game. Rules checked against Wikipedia and at least one more site.
- **Pyramid** (`pyramid`): pairs from the pyramid, the card just turned up and the used cards, as at Wikipedia, which lets the two last also go together. Turning the stock over 0, 2 or any number of times is a choice; 2 is the standard, as at catsatcards.com, semicolon.com and Arkadium. Chosen by Claude: you win when the pyramid is gone ("relaxed" in the sources), and a card may not be taken together with a card it lies on. The hints alone win about 28 %.
- **TriPeaks** (`tripeaks`): 28 cards in three peaks, 23 in the stock, gone through once, as at Wikipedia and catsatcards.com. Only the second says that ace and king go together, so it is a choice, on from the start. No points. The hints look for the longest row (`PAT.chain`) and win about 54 % alone, 24 % without ace and king. Wikipedia has a scoring system without figures, so it is not built.
- **Yukon** (`yukon`): 1, 6, 7, 8, 9, 10 and 11 cards, the last five face up, only a king in an empty column, as at Wikipedia and solitairebliss.com. The hints look up to four moves ahead for something that turns a card up, frees a card that is needed or goes to its suit (`PAT.look`), and win about 25 % alone.
- **Golf solitaire** (`golfpat`, Golfpatiens): seven columns of five, 16 in the stock, strict rules from Wikipedia: no step between ace and king, nothing on a king. The hints win only about 1 % then, so the app begins with *easier* rules (ace and king together, queen on king, both variants at Wikipedia), where they win about 23 %. That is chosen by Claude. Nine holes are only in the rules.
- **Scorpion** (`skorpion`, Skorpionen): 7 × 7 cards, three face down in the first four columns, three extra cards dealt once on the first three, build in one suit, a king in an empty column, as at Wikipedia, bvssolitaire.com and solitaire.com. Any card in an empty column (Wasp) is a choice. The runs stay in the columns, and the app sees by itself when all four are done. The hints win about 4 % alone, 45 % as Wasp.
- **Forty thieves** (`rovare`, Fyrtio rövare): two packs, ten columns of four, one card at a time, down in the same suit, the stock once, as at Wikipedia and CBC. Choices that make it easier: runs in one suit move together (whatever the free places), and the stock may be turned over once. The hints win 0 % with the strict rules and 7 % with both choices; Wikipedia says that about 1 game in 10 is won.
- **Canfield** (`canfield`): 13 in the reserve, the next card begins the suits, four columns, three cards at a time, the stock turned over as often as you like, as at Wikipedia, solitairebliss.com and cardgames.io. Sources differ on moving in the columns: standard is the whole column (Wikipedia, cardgames.io) or the last card to its suit; the last card alone may also go to another column here, which follows Wikipedia's "single cards". A part of a column, and one card at a time from the stock, are choices. The reserve fills an empty column by itself. The hints win about 3 % alone, 57 % with one card at a time.
- **Aces up** (`idioten`, Idioten): checked against Wikipedia and KDE's handbook. Any card in an empty place, or only an ace as a choice. An empty place is filled by the person, not by the app, and a card that lies alone cannot be moved, since that changes nothing. The hints win about 3 % alone; Wikipedia says 1 game in 35.

### Dice games, queue number four

Asked for by Ossian on 25 December 2026. What they share is written first in each file.
- **Liar's dice** (`liar`, files `t7_liar.js`, `t8_liar.js`, `test_liar.*`, CSS `ld`): on the card table (`SP.liar`, `kbord`), only against the computer, because the dice are secret. Never called Perudo (only a search word). Rules checked against Wikipedia (Dudo) and Board Game Arena: ones are wild, half as many ones rounded up, twice as many and one more to go back, no opening with ones, the loser starts, a special round without wild ones the first time somebody has one die left. Choices: 3 or 5 dice, ones not wild, no special round. Chosen by Claude: no special round with two players left, in that round nobody may change the number (some let players with one die do it), the round ends when tapping Next round or after 12 s, "spot on" is only in the rules. Normal counts the chance of every bid, leans on what others have bid and thinks of how the bid looks to those who do not see its dice. It wins 68 % against one Easy, 52 % against three. `dsv(n)` draws a small flat die, `dnm(q,f)` says "5 fours".
- **The shared screen** (`tbord` in `t8_dice.js`, CSS `tb-` and `tt-`): the seat games below give it a list, a middle, dice and one or two buttons; the logic is one object per game in `TS`, and what a game must have is listed at the top of `t7_box.js` and `t8_dice.js`. After something has happened (`s.w`) the only move is `['n']`, which the app makes by itself after a pause, or when the table is tapped. Tests: `tslib.js` (whole games, odd moves, strength) and `tblib.py` with `seatlib.py` (screen).
- **Shut the box** (`box`): checked against Wikipedia and Board Game Arena. Any number of tiles, one die when 7, 8 and 9 are down (a choice; other sources allow it when 6 or less is left), what is left is the score. Tiles 1–12 is a choice. Chosen by Claude: 1, 3 or 5 rounds added up, the app greys tiles that cannot be part of the sum. Normal has worked out the average of every position (`table`): 11.0 left on average, against 20.4 for Easy, and all tiles down in 9.8 % of the turns.
- **Pig** (`gris`, Grisen): checked against Wikipedia. To 100 or 50, one or two dice (then a single 1 costs the turn and two 1s cost everything). Normal stops at about 21, later when behind, and never stops when somebody is within 29 points of the goal. That is the simple rule from Wikipedia, not the perfect one. It wins 74 % against one Easy with one die, 61 % with two. Big Pig is only in the rules.
- **Meyer** (`meyer`, Mia in English): on the card table (`SP.meyer`), only against the computer, because the dice are secret. Checked against Wikipedia (Mia): more than the last claim, as good as said or better is true, 21 costs the doubter two lives, or one for giving up without looking, the player after the loser begins. Choices: 3 or 6 lives, 31 second highest (Little Meyer, common in Denmark), the same is enough. Chosen by Claude: a false 21 costs the liar one life (as at Wikipedia; doubling it is a variant there), passing the cup on without looking is not built. When somebody gives up the dice are not shown. Normal judges how likely a claim is and when to lie; it wins 88 % against one Easy, 67 % against three.
- **Ship, captain, crew** (`skc`): checked against Wikipedia and Bicycle. 6, 5 and 4 in that order, laid aside by the app, cargo rolled as a pair, 0 without all three, three rolls. Chosen by Claude: 5 rounds added up (the sources play one round), 1 and 10 are choices, a tie is shared. Normal stops at about 8, or at what it needs when it is last. There is little to decide, so it wins only 62 % against one Easy.
- **Mexico** (`mexico`): checked against Wikipedia, whatdowedoallday.com and an app's rules. The first player decides how many rolls everyone gets, the last roll counts, the loser begins. When the first one throws 21 the next one decides, as at Wikipedia. Sources differ, so chosen by Claude: 21 always means two lives and never more, whoever threw it, players who tie for last roll once each, 5 or 3 lives. Normal wins 66 % against one Easy.
- **Threes** (`threes`): checked against gamerules.com (Threes Away) and whatdowedoallday.com, where every 3 must be kept. Here that is free, which makes no difference in practice. Not built: highest wins, and the rule at some tables that 30 is worth −30. Normal has worked out the average (6.25 a turn, Easy 10.2).
- **Poker dice** (`pokert`): checked against Wikipedia and Board Game Arena: three rolls, full house above straight, two straights, the ranks of the hand decide before the other dice. Our own look: pale colors and A K Q J 10 9 (Swedish A K D Kn). Chosen by Claude: rounds won to 1, 3 or 5, a tie gives both a point, taking turns to begin. Normal works out the chance to win the round against what has been thrown and what others usually get (`usual`): 56 % against one Easy, because luck decides most.
- **Balut** (`balut`): the rules of the International Balut Federation as given at rulespal.com, playonlinedicegames.com and de.wikibooks.org, which agree on all rows and points (English Wikipedia describes a shorter kind with 7 turns). 28 turns, five of a kind is not a full house, a tie is decided by the sum. Jackpot Balut and betting are not built. Chosen by Claude: 1 to 4 players in the app, tap a row and then Write, so a wrong tap costs nothing; no Undo. Normal weighs what each row is worth in points at the end (`worth`, numbers tried out by simulation) and looks two rolls ahead: 8.8 points a game against 4.0 for Easy, and wins 80 % against one. Uses the table of hands in `TS.pokert`, so `t7_pokert.js` must be loaded.
- **Sic bo** (`sicbo`, under Casino games): logic is `sib...` in `t7_sicbo.js` (50 bets, keys listed at the top), the screen is `t8_sicbo.js` with `CAS` like baccarat and craps, CSS `sib-`, 1 to 4 people at the same table. Payments from Solaire's list, compared with Wikipedia and gambling.com: sums 60, 30, 18, 12, 8, 7 and 6 to 1, double 10, any triple 30, chosen triple 180, two numbers 5, one number 1, 2 or 3. The test counts all 216 throws and compares with the published house edges (2.78 % to 18.5 %). Chosen by Claude: the sums, one number and two numbers are behind three tabs, so that the boxes are large enough for a finger, and a yellow dot shows where bets lie; no odd or even, no bets on three given numbers. The throw and the payments are saved before the dice roll.

## Card games against the computer

One person (seat 0) against computer players, partners included. Levels Easy and Normal. To add one:

1. `t7_<game>.js`: `SP.<id>` with `start, legal, play, view, cpu, cards`. `play` refuses illegal moves and changes nothing then. The state is saved as it is, so raise `ver` when its fields change; an older save is then dropped.
2. `t8_<game>.js`: `kbord('<id>', make)`. The screen draws only from `view(s,0)`, and the computer moves only from `view(s,seat)`, so neither can use a hidden card. Text on both languages with `X(en,sv)`.
3. In `picker.py`: the files in `JS` and a line in `CARDS`, which gives the button in the rules, and a tile in `PLAY`. The tests go in `test.sh`.
4. `test_<game>.js` with `games` (whole games, odd moves refused, no lost cards, swapped hidden cards give the same move) and `strength` (Normal beats Easy). `test_<game>.py` with `Test(...).run(extra)`, which plays with random taps, closes and resumes, changes language, checks four phone sizes and plays offline.

CSS prefix `ko-`, ids `ko`, `ko-o` (others), `ko-m` (middle), `ko-y` (own line), `ko-h` (hand), `ko-f` (buttons). Each part is only redrawn when it changes. A tap on the middle of the table hurries the computer players. A dark card cannot be played now; tapping it says why.

Sizes: every card size in the CSS is multiplied by `--k`. `fitk()` in `t8_table.js` lowers it after each redraw until nothing needs scrolling, and sets the class `ti` (tight). Write new sizes as `--cw:calc(var(--k,1)*...)`. An iPhone in Safari shows only about 390×664, so `test_small.py` plays every game at four sizes and looks for things that stick out or overlap. Add new games there.

### Kö: spelbara kortspel

Asked for by Ossian on 24 December 2026, in this order, one commit per game. "Klart" means published with all tests passing.

1. Vändåtta (`vandatta`): klart
2. Uno (`uno`): klart
3. Vändtia (`vandtia`): klart
4. Finns i sjön (`sjon`): klart
5. Whist (`whist`): klart, with the trick engine that the next games use
6. Hearts (`hearts`): klart
7. Plump (`plump`): klart
8. Fyrmanswhist (`fyrman`): klart
9. Bismarck (`bismarck`): klart
10. Chicago (`chicago`): klart
11. Kasino (`kasino`): klart
12. Gin rummy (`gin`): klart
13. Skitgubbe (`skitgubbe`): klart
14. Canasta (`canasta`): klart
15. Bridge (`bridge`): klart

### Notes per game

- The files `t7_tricks.js` and `t8_table.js` are shared: after a change there, run the tests of every card game.
- **Vändåtta:** rules as on pagat.com. Ossian's page says "lappen" with one card left, so that is what counts here. Chosen by Claude: "lappen" is a button to tap before the card is played, the used cards are shuffled when the stock is empty, the deal ends without a winner if nobody can play or draw, 1, 3 or 5 deals, and a card may be drawn even if one can be played (as on pagat.com). Easy forgets "lappen" now and then.
- **Uno:** 108 cards, the older official rules on Ossian's page, checked against Wikipedia. Cards are our own design (CSS `un…`): orange, blue, green and purple, each with its own shape. Never copy Mattel's cards or logo. Chosen by Claude: "Uno" is a button to tap before the card is played, forgetting it is always noticed, going out on a wild +4 cannot be challenged, one round, 200 or 500 points, house rules as one choice (stack +2 on +2, draw until it fits, or 7-0). 7-0 (`sev`): a 7 swaps hands with a chosen player, a 0 passes all hands on in the direction of play. Chosen by Claude there: a last card that is a 7 or 0 wins at once, and "Uno" is not needed when the hand is given away. The computer players do not remember a hand they gave away. Not built: jump-in. Easy sometimes plays a +4 that is not allowed.
- **Vändtia:** the rules on Ossian's page, checked against pagat.com. Two differences from pagat: face-down cards are played only when all face-up cards are gone (pagat turns each one up when its cover is played), and "7 is see-through" and "try a card from the stock" are choices. Chosen by Claude: everyone may swap before the start, the person first; Easy never swaps. The end can go round in circles with few players left, so the computer plays more at random the longer a game lasts (`noise`). About 50 turns each.
- **Finns i sjön:** the rules on Ossian's page, checked against Wikipedia (Go Fish), which has the end with all 13 fours and the extra turn for drawing the asked rank as common variants. Chosen by Claude: a hand that becomes empty takes a card at once, a tie is shared. Normal remembers everything that has been asked and given, Easy asks at random.
- **Whist:** checked against pagat.com (5 points, or 7; honours not counted, as on Ossian's page). One game, no rubber. The person's partner is Bo, always across.
- **The trick engine** (`t7_tricks.js`) plays all trick games. Easy (`KO.easy`) looks only at its own hand and the table. Normal (`KO.think`) deals the cards it cannot see at random many times (`KO.NS`), so that they agree with what everyone has seen, plays each deal to the end with simple play (`KO.sim`) and keeps the card that did best. A game says who wants tricks (`want`), who plays together (`side`) and what is good (`score`). About 5 ms a card on a computer. Tests set `KO.NS` low.
- **Hearts:** checked against pagat.com, which lists the ban on points in the first trick as a variant; Ossian's page has it, so it holds here. The queen of spades does not open hearts. 3 or 4 players, ends at 50 or 100. With 3 the passing is left, right, none (from pagat). The computer defends against the moon but seldom shoots it.
- **Plump:** checked against the linked rules from SPF Seniorerna, which agree with Ossian's page. 3 to 5 players, first round with 5, 7 or 10 cards. Chosen by Claude: with trumps ticked the next card is turned up and sets them. Not built: the one-card round with the card on the forehead.
- **Fyrmanswhist:** standard rules as in the score sheet, with the same functions `fwpts` and `fwlead`. To 13 points or four deals; the other three variants are only in the score sheet. Files `t7_fyrman.js`, `t8_fyrman4.js` and `test_fyrman4.*`, because `t3_fyrman.js` and `test_fyrman.py` belong to the score sheet. The computer shows red a little more often than most people would: nolo comes in about one deal of ten.
- **Bismarck:** standard rules as in the score sheet, counted with the same functions (`bis...`). 12 deals, or 9 without spades. Files `t7_bismarck2.js`, `t8_bismarck2.js`, `test_bismarck2.*`. While forehand chooses, not even their own hand is in the view. The four open cards are remembered by Normal. `AV` is the average of each game in simulation, measured by Claude, so that a game is chosen when the open cards suit it better than usual.
- **Chicago:** checked against pagat.com. Hands are valued with `nlhval` from hold'em. Chosen by Claude: the app says for each player whether they have something as good as the best so far, and always truthfully; whoever says Chicago does not get the lead, since neither source says so; the stock is filled up with thrown cards when it runs out. The three questions under "Agree before you start" are not choices here: four of a kind gives 7, the swap stop is at 46, and no Chicago is needed to win.
- **Kasino:** Swedish rules, checked against pagat.com. One deal, 16 or 21. That the 2 of spades is 15 and the 10 of diamonds 16 in hand is a choice, off by default. Chosen by Claude: a tie at the end is shared (pagat lets most spades decide), and the button "Visa vad jag kan ta" marks the most valuable capture. Normal remembers all captured cards. Krypkasino is a game of its own. Builds (`bld`, off by default) follow Royal Casino on pagat.com, since Ossian's page says the rules differ: you must hold another card that takes the build and keep it, the owner may not leave a card on the table, anyone may take or add to a build, and a build of one group owned by someone else can be raised with one card from the hand. Chosen by Claude because pagat does not say: a new build with the same value as an old one joins it, and a build is worth at most 14, so the 2 of spades and 10 of diamonds as 15 and 16 cannot take one. `why()` decides if a move is allowed and gives the reason that the screen shows.
- **Gin rummy:** checked against pagat.com, with its 10 for an undercut and 20 for gin. One deal or to 100. The app always lays out both hands and lays off in the best way (`lay`, `off`), compared in the test with trying every way. From pagat, not on Ossian's page: the winner of a deal deals next. Oklahoma (`ok`) is a choice: the first card turned up sets the knock limit `kl`, ace 1 as on Ossian's page (pagat mentions that some require gin then); double points for a spade is not built. Goal 100 or 150, chosen separately. Normal remembers which cards were taken from the pile.
- **Skitgubbe:** checked against pagat.com. 2 to 4 players. Only single cards are played in part 2 (sequences are a variant on pagat). Chosen by Claude: the game is over as soon as only one player has cards, and cards left in hand after part 1 are not shown to the others (pagat shows them). Normal remembers every card that has been won or picked up in the open, so it is strong in part 2: seldom last against Easy.
- **Canasta:** classic rules, checked against pagat.com. Pairs, or two players (15 cards, draw two, two canastas to go out). A card is 0-107, jokers are 52, 53, 106 and 107 (`c % 54`), so use `G.rk`, not `crk`. Chosen by Claude: the app picks the cards when the pile is taken, and enough groups for the first time; when the stock is empty a player may take the pile or end the deal (pagat forces some to take it); asking the partner before going out is not built. "Föreslå" marks what the Normal level would lay out. On the smallest phones a table full of groups scrolls a little.
- **Bridge:** auction and play checked against pagat.com, points and zones with the functions of the score sheet (`brg...`). 1, 4 or 8 deals. Files `t7_bridge2.js`, `t8_bridge2.js`, `test_bridge2.*`. The bidding system is a simple natural one, chosen by Claude, and is written once, in `read()`: it says what each call promises. The computer only makes calls that are true for its hand (game and slam bids excepted), guesses the hidden hands so that they agree with the calls, and the screen shows the same promises in words. No artificial calls; double is always for penalty. `t` is who decides and `pl` the hand that plays, because declarer plays dummy. When Bo is declarer the person is dummy and can skip to the end.
- **Guessing by trying** (`t7_roll.js`): the Normal level of the games from 25 December 2026. `KO.roll` fills in the hidden cards at random many times, plays each allowed move to a stop with quick moves (`fast`) and keeps the best. `G.ap` plays without checking. `KF` has the sums of table cards for Krypkasino and Mulle.
- **Krypkasino** (`krypkasino`, files `kryp`): checked against pagat.com and catsatcards.com, which agree: two packs, a card that can take must take all it can, a card that can clear the table must be played, tabbe 5 and −5, double tabbe 10 and −10, 42 points. Pictures are put aside after the first deal and whenever all hands are empty. Chosen by Claude: every player's points are shown all the time, 1 to 3 games, the app marks the cheapest way to take, and a tabbe on the very first card gives the dealer −5. Not built: pairs, the extra point for the last capture. In the test a deal always adds up to 42.
- **Mulle** (`mulle`): sources differ. Followed: kortspel.se, qort.se, pappahaj.se and pagat.com (Sassersson and Glimne). Two agree or more: 8 cards each and 8 on the table, builds of two cards, a mulle takes only the two cards and never from a build, aces, lillan and storan make a mulle at 14, 15 and 16 also from a build and are never laid in builds from the hand, 40 points in the packs. Chosen by Claude: nobody has to take (qort.se says one must), a build that is not locked can only be raised, not lowered (pappahaj.se), 1, 2 or 4 deals, two players or two pairs, an orange line under a card whose twin lies on the table. Points are kept per side (`seat % 2`).
- **Gurka** (`gurka`): the Swedish rules on pagat.com, checked against gamerules.com, which agree: 6 cards, equal or higher than the highest card, or the lowest, the last of equal cards takes the trick, equal cards in the last trick all get the points, out at 30. Choices: only the card before has to be beaten (pagat says most Swedes play so now), the lowest card after an ace, 21 points, and the game ends when someone is out. Chosen by Claude: 3 to 6 players in the app, the highest card as standard, buying back in is only in the rules, and if the last players go out together the lowest total wins. Normal remembers that whoever could not beat a card has nothing lower (`lo`). When the person is out the deals go on by themselves and can be skipped.

- **Femhundra** (`femhundra`, 500 rummy in English): checked against pagat.com and bicyclecards.com: 7 cards, 13 for two, take a card further down with all above it and lay it out at once, points for everybody's own cards on the table, minus the hand, 500. Played without jokers (a variant on pagat) and without calling "Rummy!", both only in the rules. As on pagat the top discard need not be laid out, but may not be thrown the same turn. Chosen by Claude: a tie at the goal means another deal, goals 0, 250 and 500 with 250 as standard, the hand shows finished groups first with a colored line, groups on the table are written short ("4–7♠"). Normal does not guess hidden cards: it weighs points now, chances (`hope`) and what a thrown card gives the others (`danger`), and remembers cards that others have taken from the pile.
- **President** (`president`): checked against pagat.com and bicyclecards.com, which agree on the play: 3 lowest, 2 highest, as many cards of a higher rank, passing does not shut you out, the last to play leads. The exchange of 2 and 1 cards is from Wikipedia and Board Game Arena; pagat has 1 card. Choices: 2 and 1, 1 or none, and that an equal rank is enough. Chosen by Claude: a 2 ends the round at once when higher is needed, one point for each player beaten, the Swedish titles (luffare, viceluffare), 1, 5 or 10 deals, the best cards are given away by the app. Only in the rules: a single 2 beats everything, four of a kind turns the order round. What two players exchange is not shown to the others.
- **Cribbage** (`cribbage`): checked against pagat.com and Wikipedia, which agree. Two players, six cards, to 61 or 121. The app counts all hands (`count`) and the play (`peg`); the test checks the average of random hands and that 19, 25, 26 and 27 never happen, both well-known facts. "Go" is said by the app: a player who cannot play is passed over. Not built: muggins (taking points the other missed), double points for a skunk, three and four players. Chosen by Claude: the deal starts with a random dealer, and the hands are shown one at a time with a button. Normal tries every pair for the crib against all start cards.



- **Dominoes** (`domino`): uses the card table although it is a small game, so `SP.domino`, `kbord` and the card tests. Rules from pagat.com (draw and block dominoes), compared with Wikipedia, Jaques and Masters of Games: 28 tiles, 7 each, or 6 with four players, the last two tiles stay in the stock, the fewest pips win the others' pips less their own, a shared lowest gives nobody anything. Without drawing 7 or 5 each. Chosen by Claude: no drawing when a tile can be played (pagat allows it), the first starter is drawn, goals one deal, 61 and 100 with 61 as standard. The line bends on its own (`arm` in `t8_domino.js`) and the first tile stays in the middle. Yellow edge = the ends, blue = the latest tile. Everyone remembers which numbers a player has shown to lack (`no`). `nokort` hides the choice of card deck.

## Score sheets with their own screen

Most games use the fields in `SC`. A game that needs more gives `SC` a `draw` function: `'Name':{draw:fn}`. Players hold real cards, so the app never deals or shows hands.

Fyrmanswhist: logic is `fw...` in `t7_logic.js`, the screen is `t3_fyrman.js`. Four seats clockwise, seats 1+3 against 2+4 (`four:1` in `SC` fills up to four players). Each deal is entered as play or nolo, who showed red, and tricks for pair 1. The app shows who deals and who leads. Tap an old deal to change or delete it. Undo steps back through additions, changes and deletions. The four variants are the chips in `exp.txt` and change the score sheet directly. Standard rules: right of the red card leads in play, left of the dealer in nolo, double when the red pair loses, first to 13. Tests: `test_logic.js`, `test_fyrman.py`.

Bismarck: logic is `bis...` in `t7_bismarck.js`, the screen is `t3_bismarck.js`, saved in `ST.Bismarck.bis` (fields listed at the top of the file). Always three seats, clockwise. Only kinds and tricks are saved per deal; points, dealer and forehand are worked out. Fill in two players and the third is 16 minus the rest. A deal can be corrected at any time; choosing a kind that the same forehand played in another deal makes the two trade kinds. Variants (the ticks in `exp.txt`) are frozen when the game starts. `test_bismarck.py` tests the screen.

Bridge: logic is `brg...` in `t7_bridge.js`, the screen is `t3_bridge.js`, saved in `ST.Bridge.s` (fields listed at the top of the file). CSS and ids start with `br`. Built like Fyrmanswhist: four seats, seats 1+3 against 2+4, same undo, change and delete. A deal is entered as level, suit, declarer, doubling and tricks taken by declarer's pair, or "everyone passed". Duplicate scoring, each deal alone, points go to the pair that earns them. 4, 8, 12 or 16 deals, can be raised during the game. Who is vulnerable follows the 16 standard boards with the first dealer as North, can be changed by hand, and is **saved in each deal**, so ticking a variant or deleting a deal never changes old scores. Rubber bridge is described in `exp.txt` but not counted, and the sheet says so when it is ticked. Tests: `test_bridge.js` (published tables, plus every contract counted a second way), `test_bridge.py`.

Canasta: logic is `canpts`, `canfirst` and `cansum` in `t7_logic.js`, the screen is `t3_canasta.js`, saved in `ST.Canasta.s` (fields listed at the top of the file). Ids start with `ca`. Two pairs, or 2 to 4 players on their own, to 5,000 or 7,500 (pagat's goal for three). Shows the smallest first meld for each side, counts red threes (100 each, 800 for all four, minus without a meld, checked against pagat.com) and refuses more than four in a deal. Tap an old deal to change or delete it. Sheets from the old version (one entry per color) are converted when opened. Chosen by Claude: a tie at the goal means another deal, and a wrong-looking sum or going out without a canasta gives a warning but can be saved. Tests: `test_logic.js` (also against the playable game), `test_canasta_sheet.py`.

## Card lookup

"Slå upp ett kort / Look up a card", asked for by Ossian: at the top of a game's rules page, search by the number on the card (digit keypad) or by name. Now there: Terraforming Mars, base game and Corporate Era (208 projects, 13 corporations) with its expansions, and Ark Nova, base game (235 cards) and Marine Worlds (79 cards). **To add a game, add its two files in `src/cards/`.** The box, the search and the page need no change.

- Two files with the same lines, `<game>_en.txt` and `<game>_sv.txt`. The build stops if lines, names, numbers in the texts, `{notes}` or empty fields differ. No text may contain `|`.
- `# Name` as in `rules.txt`. `@hint text` is shown under the empty box. `@none text` (optional) is what a card without tags says, instead of "no tags / inga märken".
- `@type key|#color|name|cost text` (Swedish: `key|name|cost text`). `{}` in the cost text is the cost. The color needs to work with white text.
- `@tag key|name|payment`: the payment is optional ("steel can pay") and is shown under the tags of numbered cards. `@set key|name` is the base game or expansion. `@note key|text` is a text that many cards share, written `{key}` in a card.
- English card: `number|name|type|cost|tags|set|requirement|points|effect|easily missed`. Swedish card: `number|name|requirement|points|effect|easily missed`. Cost, tags and set are only in the English file, so they cannot differ. Tags are separated by spaces. Requirement, points, cost and easily missed may be empty. ` // ` starts a new line in a text.
- Numbers: digits with letters before or one after, such as `001`, `P01`, `C01`. `-` means no number, found by name only. The same number may be used once in each set. Typing 1 shows 001 and also P01 and C01. The digit keypad has no letters, so P01 itself is typed under "Name", which also finds numbers.
- An expansion to a game that is there: add `@set` and its cards to the same two files, and update the counts in `test_cards.py` or `test_cards_ark.py`.
- Card names stay in English. Cards give no hits in the search on the front page, and the box is hidden without JavaScript.
- `test_cards.py`: `src/tests/facts_tm.txt` holds cost, tags, set, requirement and points in code form, read by script from the source. The test reads them back from the texts in both languages and compares. Make a facts file for each new game. It also types every number on two phone sizes in both languages. `test_cards_ark.py` with `facts_ark.txt` does the same for Ark Nova, checks that the whole text is shown and that no name is split inside a word.

**Terraforming Mars:** facts from the GitHub repo terraforming-mars/terraforming-mars (GPL code: only facts were used, all texts are our own), commit 56ae57c. Compared by script with ssimeonoff.github.io for all 208 projects: name, color, cost, tags, set, requirement, points and the numbers in the effect agree. The 12 corporations were compared by reading; the beginner corporation is only in the first source. "Easily missed" is Claude's selection, from the card texts, the game's code and the FAQ on rules.dized.com. The red-border rule: lowering a production must be done, on yourself if nobody else can; removing resources is optional. The corporation numbers in the source (R03 and so on) are left out. Chosen by Claude:
- Colors: green, blue, red for events, brown for corporations. Cards with only points say "No effect when played, only points".
- Mining Guild: the sources word it differently ("place a tile on" or "get as a placement bonus"); the first is used.
- Only from the game's code, not from a rulebook: Noctis City is placed like any other city on maps without its reserved space, and a player at 0 M€ production can be hit by Hackers. General knowledge: 2 steps are 4 °C, 2 % oxygen or 2 oceans.

**Terraforming Mars, expansions** (sets `pr` Prelude 47 cards, `vn` Venus Next 54, `co` Colonies 54, `tu` Turmoil 21, `p2` Prelude 2 54). Promo cards, global events and standard projects are not included. Facts in `facts_tm_exp.txt`, tested by `test_cards.py` for whichever sets are in the files. Read and compared by two helpers, and every effect checked against the source code by a third with fresh eyes.
- Sources: terraforming-mars/terraforming-mars, commit 72b5006, compared by script with ssimeonoff.github.io (commit e8b3e34) for everything except P43–P91, which are missing there. Those were compared with NamuWiki (a machine-translated wiki), so they are the least certain.
- **Not settled, look at the real cards:** P80 Red Appeasement costs 0 (repo) or 1 (NamuWiki and a preview), P50 Focused Organization has no tag (repo) or a space tag (the same two); both cards say so. P01 is called Allied Bank in the game's code and Allied Banks at ssimeonoff. P82 Special Permit: "4 plants" (repo) or "up to 4" (NamuWiki).
- Vitor starts with 45 M€: the 48 in the code include the 3 it earns by itself.
- Only from the game's code or a fan site (rulespal.com), not from a rulebook: discounts count per tag, trade bonuses add up, delegates placed by cards come from the reserve, C02 and P82 need somebody with enough to take, 15 M€ for a prelude that cannot be carried out (said there to be printed in Prelude 2), Robinson Industries and M€ production, Market Manipulation's limits.
- Preludes have no cost, only tags. Swedish words chosen by Claude: svävare (floaters), Venusspåret, handelsflotta, läger, joker, preludium, direktörsresurs, bevaranderesurs.
- 153, 206 and Inventrix also cover Venus requirements (rules of Venus Next), said with the note `venr`.

**Ark Nova:** base game, 001–011 final scoring, 101–132 projects, 201–264 sponsors, 401–528 animals. Facts from `src/data` in the GitHub repo Ender-Wiggin2019/Next-Ark-Nova-Cards, commit 6f67a11 (no license file: only facts were used, all texts are our own). All 235 cards were compared with the card pictures on ssimeonoff.github.io/ark-nova: the 128 animals field by field with a script against what was read from the pictures, the rest by reading. Abilities and special cases from Feuerland's rulebook, FAQ V2 and the glossary (gamers-hq.de/media/pdf/9f/22/af/Ark-Nova-Glossary.pdf), read as summaries, not word for word. Our words follow the rules page: attraktion, naturvård, rykte, symboler, hägn. Ability names stay in English.
- **The sources differ, and the card picture is used:** 129 Geological needs 5/3/2 rock icons (the repo says 5/4/2). 482 Anaconda is next to water (missing in the repo).
- Missing in the repo, read from the pictures: 251 next to water, 256 gives 4 appeal, 261 gives 1 conservation point and 1 appeal, 113–122 give 1 reputation, the reputation needed for 227, 228, 243, 244, 245 and 263, the sizes of the unique buildings, and many of the effects when a sponsor is played and at the end of the game.
- 001, 003, 005, 008, 010 and 011 have the old numbers in the base game. The newer versions are the ones in Marine Worlds, confirmed by its rulebook.
- Names as on the cards (Lama, not Llama), except "National Park" in two words on 115–117. The glossary calls 009, 215 and 246 something else.
- Iconic Animal counts icons in all zoos, at most 8 (on the card). Board Game Arena's help says your own zoo.
- Assumed by Claude: 0 in the reptile house means that the animal takes no room there, and "size 4 or larger" is how a bigger enclosure is described. "Easily missed" is Claude's selection.

**Ark Nova: Marine Worlds** (set `mw`, 79 cards: 61 new and 18 that replace one in the base game). A card with the same number and name in a later set replaces the older one: `t8_lookup.js` works that out itself, shows both cards with a line that says so, and lists the numbers under the empty box. Facts in `facts_ark_mw.txt`, the 18 in `facts_ark_replaced.txt`, checks in `cards_ark_mw.py`. Read and compared by one helper, checked again by another with fresh eyes.
- Sources: the same repo and pictures as the base game, the expansion's rulebook (rulespal.com/ark-nova-marine-worlds/rulebook, for the list of the 18) and its printed glossary, read as summaries. Projects 133–139 are missing in the repo and are read from the pictures.
- The picture is used where the repo differs: 265 gives no appeal, 278 gives 4 appeal, 2 conservation points and 1 reputation, 275 and 278 need 6 reputation.
- **Only one source** (a player's article): the new 131 (3, 2 and 1 large animals) and 250 (sea animal icon, 2 water spaces). **Not found:** what differs on 227, and the card says so. **Assumed:** that the numbers are unchanged on 009, 101, 102, 207, 208, 225, 226, 261 and 262, where only an icon was changed. Ossian should look at the real cards.
- 134–139: the magnifier is read as "turn up cards until one has the icon, the rest go under the deck". Whether bear or petting zoo may be chosen on 014 is not known.
- The rulebook lists 7 special universities, a shop text says 6, so the rules page gives no number.

## Traps

- Ids inside a game are shared by the whole page's CSS: the button Finish in the solitaires was called `ka`, like the kalaha board, so it was drawn half a screen tall and the cards got too little room. It is now `kfin`.
- Never put a short class name such as `g`, `p` or `w` on an element in a game: the rules pages use them (`.g` has a margin, which moved a whole board).
- `mix(a)` in `t1_core.js` gives a **new** list and leaves the old one as it is. Spider was first published on 25 December 2026 with the two packs unshuffled because of that; `test_spider.py` and `patlib.py` now check that deals differ.
- `build.py` changes `</` to `<\/` in all scripts, so a regular expression that starts with `<` breaks. Write `/[<]/`.

- Tests import `sync_playwright` from `src/tests/pw.py`, which unfolds the rules on every page. `test_order.py` uses the real front page.
- **Chrome is not Safari.** The 3D dice were first published invisible on Ossian's iPhone, although all tests passed: in Safari a box inside a `<button>` with `width:100%` and `aspect-ratio` gets the size 0. Give such a box a size of its own (`--dw`), and run `test_webkit.py`. New screens should be looked at there too.
- Never run `test_webkit.py` twice at the same time: the two share saved data and disturb each other. Tried on 25 December 2026: three runs alone passed, two at once failed.
- Do not redraw a button while others play (`#hqq-k` in hold'em): a tap that spans a redraw is lost on a phone.
- Other chats add games at the same time. All scripts share one scope, so check that a new prefix is free (taken: `j`, `rou`, `hx`, `nlh`, `kal`, `fw`, `bis`, `brg`, `SP`, `KO`, `kbord`, `CAS`, `SND`, `D3`, `ya`, `bac`, `cra`, `KNM`, `KLV`, `kchips`, `TS`, `tbord`, `sib`, `dsv`, `dnm`, CSS `kx`, `tb`, `ld`, `my`, `bx`, `gr`, `skc`, `pk`, `bl`) and fetch `main` again just before the push.
- Never add `<details>` inside the tools panel. The language switch matches them by position.
- In score sheets, do not redraw when a name field loses focus. It swallows the next tap.
- The search and the language switch in `build.py` depend on the order of `<details>` elements in both languages.
- CSS classes are shared by the whole page. `.big`, `.cap`, `.ok` and more are taken, so give new games their own prefix.
- `test_boards.py` takes about ten minutes. Do not edit `test.sh` while it runs.
- `#pk` is the tools panel and exists once. It moves to the game that is open.
- Keep the Back button reachable when a start panel is open.
- Playwright: `pg.evaluate("...")` calls the result if it is a function. End with `;0`.

## Known gaps

- Some expansions are marked "overview": only what changes, not every rule.
- Assumed: Quacks bonus die has 1 point on two sides. Pandemic Hinterlands die has four colors and two blanks.
- From general knowledge: some player colors (Carcassonne, Dune, Power Grid, Terraforming Mars, Robo Rally robots).
- Backgammon: how strong Hard is for a person is not known. It wins about two games of three against Normal. The match chances `BME` are the usual published table, written from general knowledge. `src/tests/tune_backgammon.js` tunes the weights of Easy and Normal, `src/tests/train_backgammon.c` trains Hard.
- Blackjack: the table rules above, start chips and bet steps are choices by Claude, except 3:2, the dealer's 17, double and split, which Ossian asked for.
- Roulette: start chips, smallest bet (10), chip values and no largest bet are choices by Claude. Rules checked against Wikipedia, except the 11:1 for 0-1-2 and 0-2-3, which is general knowledge.
- Chinese checkers: a piece in the goal corner may not leave it, and pieces may stop in any corner. Both come from the linked rules, not from Ossian. The win rule lets someone win with few pieces if the player opposite is slow to leave.
- Texas hold'em: blind levels (`NLHB`), start chips, how often blinds rise, that all hands are shown at showdown, and the strength of the computer are choices by Claude.
- Golf (six cards): rules page checked against pagat.com and written to match the playable version. Pagat's base rule ends the round at once; the extra turn is its common variant. Find pairs is general knowledge.
- Rules pages from 24 December 2026: Yatzy checked against Clas Ohlson's Swedish rules and Wikipedia, Reversi against the World Othello Federation and Wikipedia, FreeCell against Wikipedia and Solitaire Paradise, chess against FIDE's laws and Wikipedia. From general knowledge: the tips, piece values, touch-move at home, playing times, and that saved rolls are common in Maxi Yatzy. That Forced Yatzy gives the bonus at 42 comes from Wikipedia only.
- Kalaha, chosen by Claude because the Swedish rulebooks do not say: if the bowl opposite is empty you still take your last ball, and a full lap (13+ balls) also puts a ball in the bowl you emptied. Who starts is drawn, then alternates.
- Fyrmanswhist: the sources agree except on who leads in play. Swedish sources (kortspel.se, spelguru.com, kortspel.lyckans-talisman.se) say right of the red card, English Wikipedia says left of the dealer, which is offered as a variant. Assumed: 30–45 minutes, the shown card goes back to the hand, and the tips and common mistakes.
- Bismarck: sources differ. Chosen as standard: 12 deals, forehand chooses after seeing the 4 open cards but not the hand (Wikibooks, Lyckans talisman, spelregler.org), goals 8-4-4 and 4-6-6, no duty to trump. Own trumps may be spades (Lyckans talisman; Wikibooks says no). Chosen by Claude because no source says: a tie is shared, and in Fixed order all three play one game before the next. About 60 minutes is an estimate.
- Bridge: scores checked against law 77, Wikipedia and Swedish course material, zones against law 2 and Pagat. Chosen as standard: duplicate scoring and the zone order of numbered boards, as taught by Svenska Bridgeförbundet, with 4 deals. The older order (dealer's pair in deals 2 and 3) is a variant. Sources differ on when to open (12 high card points, or 13 with distribution); the text says about 12. Assumed: about 30 minutes, 6 points to answer, a tie is shared, the tips and common mistakes. "Never vulnerable" is a simplification by Claude.
- The card games against the computer: what Claude has chosen or assumed is in "Notes per game" above. How strong Easy and Normal are for a person is not known; the tests only show that Normal beats Easy.
- `test_small.py` failed once in about six runs on 24 December 2026: with some deals in bridge a card is 25.2 px wide at 375×553, just under the limit of 26. Bridge itself was not changed that day. Not looked into.
- Not tested by Claude on a real iPhone.

## Next, asked for by Ossian and not built yet

Queue asked for on 24 December 2026 (seven steps, two more added later), to be done in this order, one commit per step, without asking between the steps (this goes before "one thing per chat"). For each step: build, test (WebKit too), publish, mark "klart". Fetch `main` before each push. The whole test suite runs after step 5 and at the end. The computer never uses hidden information, and a test shows that each level beats the one below. Rules and cards are checked against two sources. What is unclear is decided by Claude and written down. A step that gets stuck is skipped, with the reason here.

1. Yatzy against the computer: Easy and Normal, 1 to 6 seats, a person or the computer in each: klart
2. Backgammon: doubling cube as a choice, off from the start, match to 1, 3, 5 or 7 with the Crawford rule, new level Hard: klart
3. D4, D8, D10, D12 and D20 in 3D, same style as the six-sided ones, easy to read, D4 included: klart
4. Dice sounds in Yatzy, backgammon and the dice tool, made in the code, off from the start, a button that remembers the choice: klart
5. Rules pages for Yatzy, chess, Reversi and FreeCell: klart
6. Cards for Ark Nova: Marine Worlds, showing which ones replace cards in the base game: klart
7. Cards for Terraforming Mars, one expansion at a time: Prelude, Venus Next, Colonies, Turmoil, Prelude 2, with corporations and preludes: klart
8. Baccarat under Casino games, playable and with a rules page (added by Ossian the same evening, to be done after 1–7): klart
9. Craps under Casino games, playable with the 3D dice and with a rules page (added at the same time): klart

All nine are done. The whole test suite (65 test files) passed on the final version on 25 December 2026. The run after step 5 was cut off at Chinese checkers when the cloud session closed. Its only failures were two in `test_webkit.py`, because that test ran twice at once (see Traps). The final run covers it. `test_small.py` does not include baccarat and craps: their sizes are tested in `test_casino.py`.

Left for Ossian to look at on the real cards: Ark Nova Marine Worlds 131, 227 and 250, Terraforming Mars P01, P50, P80 and P82.

### Kö 25 december 2026: sju kortspel, kortlek och helskärm

Asked for by Ossian on 25 December 2026, to be done in this order, one commit per step, without asking between the steps. "Klart" means built, tested and published. Rules are checked against two sources where they exist, and what Claude has chosen is written down.

1. Krypkasino: rules page and playable: klart
2. Mulle: rules page and playable: klart
3. Gurka: rules page and playable: klart
4. Spindelharpan (Spider): rules page and playable, 1, 2 or 4 suits, under Solitaire: klart
5. Femhundra (500 rummy): rules page and playable: klart
6. President: rules page and playable: klart
7. Cribbage: rules page and playable: klart
8. A choice of card deck (how the cards look), shared by all card games: klart
9. A button that hides everything except the game. Only an option, and only if it works on an iPhone: Ossian does not want the app rebuilt for it: klart

### Kö 25 december 2026, nummer två: småspel

Asked for by Ossian on 25 December 2026, to be done **after** the queue above, in this order, one commit per game, without asking between them.

1. Fyra i rad (Four in a row): 1–2 players: klart
2. Kvarn (Nine men's morris): 1–2 players: klart
3. Damspel (Checkers): 1–2 players, 8×8: klart
4. Luffarschack (Five in a row): 1–2 players, large board, three in a row as a choice: klart
5. Fia med knuff (Ludo): 2–4 seats, each a person or the computer, 3D die: klart
6. Sänka skepp (Battleships): only against the computer, because two people would see each other's ships: klart
7. Knäck koden (Code breaker, the same kind of game as Mastermind): 1 player, the computer makes the code, no levels for the computer: klart
8. Domino (Dominoes): against 1–3 computer players: klart
9. Tiotusen (Ten thousand, dice): 1–6 seats, each a person or the computer, 3D dice: klart
10. Chess against the computer: Easy, Normal and Hard. Chess exists, but only for two people: klart

For each game:
- A rules page and playable, both under Small games, in Swedish and English. Chess has a rules page: update it if needed.
- Levels Easy and Normal unless something else is said. A test shows that each level beats the one below.
- The computer never uses hidden information. No hidden hands between people on the same phone.
- Rules checked against two sources. What is unclear is decided by Claude and written down.
- Own names and own design. No looks, logos or trademarks are copied.
- Fetch `main`, build, test (WebKit too), publish and mark "klart". One game per commit.
- A game that gets stuck is skipped, with the reason here, and the next one is taken.

When everything is done: run the whole test suite, send the html file, and tell Ossian what is tested, assumed and uncertain.

### Kö 25 december 2026, nummer tre: patienser

Asked for by Ossian on 25 December 2026, to be done **after** the two queues above, in this order, one commit per game, without asking between them. All go under Solitaire / Patiens, with a rules page and playable, in Swedish and English, and the same demands as in the queue before (two sources, own words and design, tests, WebKit).

1. Pyramiden (Pyramid): remove pairs that add up to 13: klart
2. TriPeaks: take cards one step up or down. Fast, suits a phone: klart
3. Yukon: like Harpan but without a stock, and whole groups may be moved even when they are not in order: klart
4. Golfpatiens (Golf solitaire): clear the table one step at a time. Called so to keep it apart from the card game Golf: klart
5. Skorpionen (Scorpion): a mix of Spider and Yukon: klart
6. Fyrtio rövare (Forty thieves): two packs, hard: klart
7. Canfield: a hard classic with a reserve pile: klart
8. Idioten (Aces up): quick and simple, only the aces should be left: klart

The first three queues are done. The whole suite (116 test files, WebKit included) ran on that version on 25 December 2026. One real fault: the last column of Mulle's result table was cut off at 320 px. It is mended, and `test_small.py mulle` passed three times after that.

### Kö 25 december 2026, nummer fyra: tärningsspel

Asked for by Ossian on 25 December 2026, to be done **after** the three queues above, in this order, one commit per game, without asking between them. Same demands as in queue number two: a rules page and playable, Swedish and English, Easy and Normal, two sources, own names and design, 3D dice, nothing hidden between people on one phone, tests, WebKit. 1–9 go under Small games, 10 under Casino games.

1. Liar's Dice (Perudo): bluffing against the computer: klart
2. Shut the Box: quick, alone on the phone: klart
3. Pig (Grisen): one question only, dare you roll again?: klart
4. Meyer (Mia): lie and call, quicker than Liar's Dice: klart
5. Ship, Captain, Crew: chase 6, 5 and 4 in the right order: klart
6. Balut: more tactics than Yatzy: klart
7. Mexico: quick rounds, the worst roll loses a life: klart
8. Threes: the lowest sum wins: klart
9. Pokertärningar (Poker dice): klart
10. Sic Bo: beside craps and roulette, three 3D dice: klart

The fourth queue is done. The whole suite (WebKit included) ran on commit e00dcb6, with all ten games, on 25 December 2026. One test failed, `test_mexico.py`: it read a line that is shown for only a moment with reduced motion. That check, and the same kind of check in `test_pokert.py`, now run at normal speed. After that run one thing was changed in the app: the line at the top of the dice games shows the name also when you play alone. The screen tests of the seven games on that screen and `test_offline.py` passed on the changed version; the whole suite was not run again.

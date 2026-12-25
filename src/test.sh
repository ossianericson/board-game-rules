#!/bin/sh
# Runs all tests. Lines with FAIL, "problems [...]" that are not empty, or errors that are not [] need attention.
cd "$(dirname "$0")/tests" || exit 1
node test_logic.js || exit 1
node test_holdem.js || exit 1
node test_bismarck.js || exit 1
node test_bridge.js || exit 1
node test_dice3d.js || exit 1
node test_sound.js || exit 1
node test_shake.js || exit 1
node test_yatzy.js || exit 1
node test_backgammon.js || exit 1
node test_casino.js || exit 1
node test_spider.js || exit 1
node test_fyra.js || exit 1
node test_kvarn.js || exit 1
node test_dam.js || exit 1
node test_luffar.js || exit 1
node test_fia.js || exit 1
node test_skepp.js || exit 1
node test_koden.js || exit 1
node test_domino.js || exit 1
node test_tio.js || exit 1
node test_chess.js || exit 1
node test_pyramid.js || exit 1
node test_tripeaks.js || exit 1
node test_yukon.js || exit 1
node test_golfpat.js || exit 1
node test_skorpion.js || exit 1
node test_rovare.js || exit 1
node test_canfield.js || exit 1
node test_idioten.js || exit 1
node test_liar.js || exit 1
node test_box.js || exit 1
node test_gris.js || exit 1
node test_meyer.js || exit 1
node test_skc.js || exit 1
node test_mexico.js || exit 1
node test_threes.js || exit 1
node test_pokert.js || exit 1
node test_balut.js || exit 1
node test_sicbo.js || exit 1
for g in vandatta uno vandtia sjon whist hearts plump fyrman4 bismarck2 chicago kasino gin skitgubbe canasta bridge2 kryp mulle gurka femhundra president cribbage; do node test_$g.js || exit 1; done
for t in app order latest same tips glide tables cards cards_ark start score fyrman bismarck bridge canasta_sheet timer dice dice3d sound shake webkit yatzy backgammon solo sicbo balut pokert threes mexico skc meyer gris box liar idioten canfield rovare skorpion golfpat yukon tripeaks pyramid tio schack domino koden skepp fia luffar dam kvarn fyra spider blackjack roulette casino chinese kalaha holdem vandatta uno vandtia sjon whist hearts plump fyrman4 bismarck2 chicago kasino gin skitgubbe canasta bridge2 kryp mulle gurka femhundra president cribbage deck full small boards offline; do echo "== $t"; python3 test_$t.py || exit 1; done

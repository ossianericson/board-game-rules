import re,json
R=lambda s:s.split()
PAL={'Agricola':'red blue green purple wood','Ark Nova':'red blue yellow black','Brass: Birmingham':'red yellow white purple','Carcassonne':'red blue green yellow black','Concordia':'red blue green yellow black','Dune: Imperium':'red blue green yellow','Dune: Imperium – Uprising':'red blue green yellow','Hansa Teutonica: Big Box':'red blue green yellow purple','Power Grid':'red blue green yellow black purple','The Quacks of Quedlinburg':'red blue green yellow black','Robo Rally: 30th Anniversary':'twonky hulk hammer smash zoom spin twitch trundle','Terraforming Mars':'red blue green yellow black','Wingspan':'red blue green yellow purple','Chinese checkers':'red blue green yellow black white','Backgammon':'white black'}
DEAL=['Lotta vem som ger. Spelaren till vänster om givaren börjar.','Draw who deals. The player left of the dealer starts.']
D1=['Lotta vem som ger först.','Draw who deals first.']
# game: (verb, sv note, en note)
NOTE={'Brass: Birmingham':('s','Turordningen lottas inför första rundan. Tryck på Lotta turordning.','Turn order is random in the first round. Tap Draw turn order.'),
'Power Grid':('s','Turordningen lottas inför första rundan. Tryck på Lotta turordning.','Turn order is random in the first round. Tap Draw turn order.'),
'Pandemic':('s','Enligt reglerna börjar den som senast var sjuk.','By the rules, whoever was ill most recently starts.'),
'Robo Rally: 30th Anniversary':('s','Enligt reglerna får den yngsta prioritetsmarkören.','By the rules, the youngest player takes the priority token.'),
'Dune: Imperium – Uprising':('s','Enligt reglerna visar uppdragskorten vem som börjar.','By the rules, the objective cards show who starts.'),
'Conan':('s','Scenariot bestämmer vilken sida som börjar. Lotta gärna vem som är Overlord.','The scenario sets which side starts. You can draw who plays the Overlord.'),
'Backgammon':('s','Enligt reglerna slår båda en tärning. Högst börjar och spelar båda tärningarna.','By the rules, each player rolls one die. The higher number starts and plays both dice.'),
'Chess':('w','Lotta färgerna. Vit börjar.','Draw the colors. White starts.'),
'Reversi':('k','Lotta färgerna. Svart börjar.','Draw the colors. Black starts.'),
'Yatzy':('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.'),
'Mahjong for two':('e','Lotta vem som är öst.','Draw who is East.'),
'Hearts':('d','Lotta vem som ger. Den som har klöver 2 spelar ut först.','Draw who deals. Whoever has the 2 of clubs leads.'),
'Gin rummy':('d','Lotta vem som ger. Den andra börjar.','Draw who deals. The other player starts.'),
'Uno':('d','Enligt reglerna drar alla ett kort och högsta siffran ger. Spelaren till vänster börjar.','By the rules, everyone draws a card and the highest number deals. The player on the left starts.')}
NOTE['Blackjack']=('d','Lotta vem som är bank. Spelaren till vänster om banken börjar.','Draw who is the dealer. The player left of the dealer starts.')
NOTE['Baccarat']=('b','Lotta vem som är bank och delar ut korten.','Draw who is the bank and deals the cards.')
NOTE['Craps']=('s','Lotta vem som kastar först.','Draw who throws first.')
NOTE['Roulette']=('b','Lotta vem som är bank och snurrar hjulet.','Draw who is the bank and spins the wheel.')
for g in ('Vändtia','Bismarck','Skitgubbe','Vändåtta','Whist'): NOTE[g]=('d',*DEAL)
NOTE['Krypkasino']=('d',*D1)
NOTE['Mulle']=('d',*DEAL)
NOTE['Gurka']=('d',*DEAL)
NOTE['500 rummy']=('d',*DEAL)
NOTE['President']=('d',*DEAL)
NOTE['Cribbage']=('d','Kupera. Den med lägst kort ger först. Den andra börjar.','Cut the cards. The lower one deals first. The other player starts.')
NOTE['Four in a row']=('s','Lotta vem som börjar. Turas sedan om.','Draw who starts. Then take turns.')
NOTE["Nine men's morris"]=('w','Lotta färgerna. Vit börjar.','Draw the colors. White starts.')
NOTE['Checkers']=('k','Lotta färgerna. Svart börjar.','Draw the colors. Black starts.')
NOTE['Five in a row']=('s','Lotta. Den som får kryss börjar.','Draw lots. Whoever gets crosses starts.')
NOTE['Ludo']=('s','Alla slår en tärning. Högst börjar.','Everybody rolls a die. The highest starts.')
NOTE['Sea battle']=('s','Lotta vem som skjuter först.','Draw lots for who fires first.')
NOTE['Code breaker']=('s','Lotta vem som gör den första koden.','Draw lots for who makes the first code.')
NOTE['Dominoes']=('s','Lotta vem som börjar.','Draw lots for who starts.')
NOTE['Ten thousand']=('s','Alla slår en tärning. Högst börjar.','Everybody rolls a die. The highest starts.')
NOTE["Liar's dice"]=('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.')
NOTE['Shut the box']=('s','Alla slår två tärningar. Högst börjar.','Everyone rolls two dice. The highest starts.')
NOTE['Pig']=('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.')
NOTE['Mia']=('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.')
NOTE['Ship, captain, crew']=('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.')
NOTE['Mexico']=('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.')
NOTE['Threes']=('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.')
NOTE['Poker dice']=('s','Alla slår en tärning. Högst börjar.','Everyone rolls a die. The highest starts.')
NOTE['Balut']=('s','Alla slår två tärningar. Högst börjar.','Everyone rolls two dice. The highest starts.')
NOTE['Sic bo']=('b','Lotta vem som är bank och kastar tärningarna.','Draw who is the bank and throws the dice.')
NOTE['Fyrmanswhist']=('d',*D1)
for g in ('Canasta','Chicago','Kasino','Plump',"Poker: Texas hold'em"): NOTE[g]=('d',*D1)
NOTE['Bridge']=('d','Lotta vem som ger först. Givaren bjuder först.','Draw who deals first. The dealer also bids first.')
SK={'Aces up','Canfield','Forty thieves','Scorpion','Golf solitaire','Yukon','TriPeaks','Pyramid','Klondike (Harpan)','FreeCell','Spider'}
Q={'':'''senast åt glass|most recently ate ice cream
är yngst|is youngest
har längst hår|has the longest hair
gick upp tidigast i dag|got up earliest today
har flest knappar på sig|is wearing the most buttons
senast åkte tåg|most recently took a train
senast klappade ett djur|most recently petted an animal
har mest blått på sig|is wearing the most blue
senast diskade|most recently did the dishes
bor närmast|lives closest
har lägst batteri på telefonen|has the least phone battery left
kan hålla andan längst|can hold their breath longest''',
'Agricola':'''senast åt något från en egen odling|most recently ate something home-grown
kan låta mest som ett får|can sound most like a sheep
senast plockade upp potatis eller morötter|most recently dug up potatoes or carrots''',
'Ark Nova':'''senast var på en djurpark|most recently visited a zoo
kan namnge flest apor på tio sekunder|can name the most monkeys in ten seconds
gör bästa elefantljudet|does the best elephant sound''',
'Brass: Birmingham':'''senast drack öl eller läsk|most recently drank a beer or a soda
senast var i England|was most recently in England
har mest svart på sig|is wearing the most black''',
'Carcassonne':'''senast besökte ett slott|most recently visited a castle
senast lade ett pussel|most recently did a jigsaw puzzle
har varit längst söderut i Frankrike|has been furthest south in France''',
'Chinese checkers':'''hoppade hopprep senast|most recently used a jump rope
kan hoppa längst på ett ben|can hop furthest on one leg
har flest färger på sig|is wearing the most colors''',
'Conan':'''har starkast nävar|has the strongest grip
gör bästa stridsvrålet|does the best battle cry
senast gick till gymmet|most recently went to the gym''',
'Concordia':'''senast var i Italien|was most recently in Italy
kan räkna längst på latin|can count furthest in Latin
senast åt pasta|most recently ate pasta''',
'Dune: Imperium':'''senast gick på sand|most recently walked on sand
är törstigast|is thirstiest
senast åt något riktigt kryddigt|most recently ate something really spicy''',
'Dune: Imperium – Uprising':'''senast såg en mask|most recently saw a worm
är bäst på att hålla en hemlighet|is best at keeping a secret
har blåast ögon|has the bluest eyes''',
'Hansa Teutonica: Big Box':'''senast var i Tyskland|was most recently in Germany
har flest nycklar på sig|is carrying the most keys
senast sålde något|most recently sold something''',
'Pandemic':'''senast nös|most recently sneezed
senast tvättade händerna|most recently washed their hands
har varit i flest länder|has been to the most countries''',
'Power Grid':'''senast bytte en lampa|most recently changed a light bulb
har flest laddare hemma|has the most chargers at home
senast betalade en elräkning|most recently paid an electricity bill''',
'Puerto Rico':'''senast drack kaffe|most recently drank coffee
senast åkte båt|most recently went on a boat
är mest solbränd|has the best tan''',
'The Quacks of Quedlinburg':'''senast kokade soppa|most recently cooked soup
gör bästa häxskrattet|does the best witch laugh
senast brände vid något i köket|most recently burned something in the kitchen''',
'Robo Rally: 30th Anniversary':'''gör bästa robotdansen|does the best robot dance
senast gick in i något|most recently bumped into something
senast programmerade något|most recently programmed something''',
'Terraforming Mars':'''senast tittade på stjärnorna|most recently looked at the stars
kan namnge flest planeter snabbast|can name the planets fastest
har mest rött på sig|is wearing the most red''',
'Wingspan':'''senast såg en fågel|most recently saw a bird
har störst vingspann, mätt från hand till hand|has the widest arm span
härmar en fågel bäst|does the best bird call''',
'Backgammon':'''förlorade förra partiet|lost the last game
senast slog en sexa|most recently rolled a six
har varmast händer|has the warmest hands''',
'Kalaha':'''senast plockade upp något från golvet|most recently picked something up off the floor
har minst händer|has the smallest hands
kan gissa närmast hur många kulor som får plats i en näve|can best guess how many balls fit in a fist''',
'Chess':'''förlorade förra partiet|lost the last game
har mest vitt på sig|is wearing the most white
senast såg en häst|most recently saw a horse''',
'Four in a row':'''senast tappade något på golvet|most recently dropped something on the floor
har fyra bokstäver i namnet, eller närmast det|has four letters in their name, or closest to it
bor högst upp|lives on the highest floor''',
"Nine men's morris":'''senast åt bröd|most recently ate bread
bor närmast en kvarn|lives closest to a mill
har mest vitt på sig|is wearing the most white''',
'Checkers':'''har mest rutigt på sig|is wearing the most checks
senast hoppade över något|most recently jumped over something
har varit i flest länder|has been to the most countries''',
'Five in a row':'''har den snyggaste handstilen|has the neatest handwriting
senast ritade något|most recently drew something
har mest randigt på sig|is wearing the most stripes''',
'Ludo':'''blir minst arg när det går dåligt|gets least angry when things go badly
senast knuffade till någon av misstag|most recently bumped into someone by accident
är yngst|is the youngest''',
'Sea battle':'''senast åkte båt|has most recently been on a boat
simmar bäst|is the best swimmer
har mest blått på sig|is wearing the most blue''',
'Code breaker':'''har längst lösenord|has the longest password
är bäst på att lösa gåtor|is best at solving riddles
har flest nycklar med sig|is carrying the most keys''',
'Dominoes':'''har flest prickar på sig|is wearing the most dots
senast fick något att falla|most recently made something fall over
har rakast rygg|is sitting up the straightest''',
'Ten thousand':'''tar störst risker|takes the biggest risks
senast vann på ett lotteri|most recently won in a lottery
har mest pengar i fickan|has the most money in their pocket''',
"Liar's dice":'''ljuger bäst med rakt ansikte|lies best with a straight face
senast blev påkommen med en nödlögn|was last caught telling a white lie
har spelat mest poker|has played the most poker''',
'Shut the box':'''var senast med att stänga en låda|was the last to shut a drawer
har minst skräp i fickorna|has the least junk in their pockets
är snabbast på huvudräkning|is quickest at mental arithmetic''',
'Pig':'''har senast ätit bacon|was the last to eat bacon
tar flest risker|takes the most risks
kan grymta mest övertygande|can grunt most convincingly''',
'Mia':'''har det bästa pokeransiktet|has the best poker face
blev senast avslöjad med en lögn|was the last to be caught lying
heter något på M|has a name that starts with M''',
'Ship, captain, crew':'''har senast varit ute på sjön|has been out at sea most recently
kan flest knopar|knows the most knots
har sett flest piratfilmer|has seen the most pirate films''',
'Mexico':'''tål starkast mat|can take the spiciest food
har varit närmast Mexiko|has been closest to Mexico
åt senast tacos|was the last to eat tacos''',
'Threes':'''har en trea i sitt telefonnummer|has a three in their phone number
är tredje barnet|is a third child
har minst fickpengar på sig|is carrying the least cash''',
'Poker dice':'''bluffar mest till vardags|bluffs the most in everyday life
har senast spelat poker|was the last to play poker
har kung, dam eller knekt i sitt namn|has king, queen or jack in their name''',
'Balut':'''har varit längst söderut i Asien|has been furthest south in Asia
vann senast i Yatzy|last won a game of Yatzy
har ätit något riktigt konstigt|has eaten something really odd''',
'Sic bo':'''har senast vunnit på ett lotteri|won something in a lottery most recently
kan räkna till tre på flest språk|can count to three in the most languages
fyller år närmast den tredje|has a birthday closest to the third''',
'Reversi':'''har mest svart på sig|is wearing the most black
förlorade förra partiet|lost the last game
senast ändrade sig|most recently had a change of mind''',
'Yatzy':'''senast slog en sexa|most recently rolled a six
kom sist förra gången|came last the last time
har varmast händer|has the warmest hands''',
'Mahjong for two':'''sitter längst österut|is sitting furthest east
senast drack te|most recently drank tea
senast åt med pinnar|most recently ate with chopsticks''',
'Baccarat':'''senast hade tur|most recently got lucky
har snyggast skor|has the nicest shoes
kan räkna snabbast till 9|can count to 9 the fastest''',
'Craps':'''senast slog en sexa|most recently rolled a six
har varmast händer|has the warmest hands
har längst armar|has the longest arms''',
'Roulette':'''senast hade tur|most recently got lucky
kan snurra längst utan att bli yr|can spin around longest without getting dizzy
har högst husnummer|has the highest house number''',
'cards':'''blandar kort snyggast|shuffles the most stylishly
förlorade förra gången|lost last time
har bäst pokeransikte|has the best poker face
senast lade patiens|most recently played solitaire
kan ett korttrick|can do a card trick'''}
TS={'Agricola':[90,'turn'],'Ark Nova':[120,'turn'],'Brass: Birmingham':[120,'turn'],'Carcassonne':[45,'turn'],'Chinese checkers':[30,'turn'],'Conan':[120,'turn'],'Concordia':[60,'turn'],'Dune: Imperium':[60,'turn'],'Dune: Imperium – Uprising':[60,'turn'],'Hansa Teutonica: Big Box':[60,'turn'],'Pandemic':[120,'all'],'Power Grid':[60,'turn'],'Puerto Rico':[60,'turn'],'The Quacks of Quedlinburg':[90,'all'],'Robo Rally: 30th Anniversary':[90,'all'],'Terraforming Mars':[90,'turn'],'Wingspan':[60,'turn'],'Backgammon':[45,'turn'],'Kalaha':[30,'turn'],'Mahjong for two':[30,'turn'],'Chess':[60,'turn'],'Reversi':[30,'turn'],'Yatzy':[45,'turn'],"Poker: Texas hold'em":[30,'turn'],'Blackjack':[20,'turn']}
TN={'Pandemic':['You plan together here, so a timer is rarely needed.','Här planerar ni tillsammans, så en timer behövs sällan.'],
'Robo Rally: 30th Anniversary':['Everyone programs at once, so one shared timer works best.','Alla programmerar samtidigt, så en gemensam timer passar bäst.'],
'The Quacks of Quedlinburg':['Everyone draws at once, so one shared timer works best.','Alla drar samtidigt, så en gemensam timer passar bäst.'],
'Conan':['The heroes act together, so their turns can need more time.','Hjältarna agerar tillsammans, så deras turer kan behöva mer tid.']}
def data(games):
    o={'':{'v':'s','q':Q[''].split('\n'),'d':4}}
    for g in games:
        t=g['t']
        if t in SK: continue
        n=[int(x) for x in re.findall(r'\d+',g['m'].split('·')[0].split(' best')[0])]
        v,sv,en=NOTE.get(t,('s','',''))
        q=Q.get(t) or Q['cards'];assert g['k'] in('Card games','Casino games') or t in Q,t
        o[t]={'v':v,'n':[en,sv],'q':q.split('\n'),'m':max(n)}
        if t in PAL:o[t]['p']=PAL[t].split()
        if t in TS:o[t]['ts']=TS[t]
        elif g['k']=='Card games':o[t]['ts']=[20,'turn']
        if t in TN:o[t]['tn']=TN[t]
    assert set(PAL)|set(NOTE)|set(Q)-{'','cards'}<=set(o)
    return json.dumps(o,ensure_ascii=False,separators=(',',':'))
CSS='''.w>summary small{display:block;line-height:1.25;font-weight:400;font-size:14px;color:var(--mut)}.w[open]>summary small{display:none}
.lr{position:absolute;opacity:0;width:1px;height:1px;overflow:hidden}
.mt{display:flex;border-bottom:1px solid var(--ln);margin-bottom:14px}#pk .mt button{flex:1 1 auto;white-space:nowrap;min-height:46px;padding:4px;background:none;border:0;border-bottom:3px solid transparent;font-size:15px;color:var(--mut)}#pk .mt [aria-pressed=true]{border-color:var(--ink);color:var(--ink);font-weight:600}
#tmb{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-height:46vh;border:2px solid var(--mut)!important;border-radius:4px;padding:0 12px 18px;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#tms{align-self:stretch;margin:0 -12px auto;min-height:40px;padding:8px;font-weight:600;box-sizing:border-box}#tms.st1{background:#fff3c4;color:#4a3500}#tms.st2{background:#fff;color:#a31212;border-bottom:3px solid #a31212}
#tmn{font:700 30px/1.15 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;overflow-wrap:anywhere}#tmt{font:700 76px/1.1 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;font-variant-numeric:tabular-nums}#tmh{margin-bottom:auto}
.two{display:flex;gap:8px;margin-top:8px}#tpl{margin-bottom:10px}#tpl button{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:4px 10px;background:none;border:1px solid var(--ln);border-top-width:0;text-align:left}#tpl button:first-child{border-top-width:1px}#tpl [aria-current=true]{background:var(--th);font-weight:600}#pk em{font-style:normal;margin-left:auto;font-variant-numeric:tabular-nums;white-space:nowrap}#tpl span:not(.dot){overflow-wrap:anywhere}
.big{display:flex;align-items:center;justify-content:center;gap:16px;margin:0 0 6px}.big output{min-width:112px;text-align:center;font:700 32px/1.2 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif}#pk .big button{width:54px;height:54px;font-size:26px;border:1px solid var(--mut);border-radius:4px;background:none}.cen{text-align:center}
#pk .mv button{margin-left:auto;width:44px;height:44px;border:1px solid var(--mut);border-radius:4px;background:none}
.ck{display:flex;align-items:center;gap:12px;min-height:48px;margin-bottom:8px}.ck input,.fr input[type=checkbox]{flex:none;width:28px;height:28px;margin:0;accent-color:var(--ink)}
#tbar{position:fixed;left:0;right:0;bottom:0;z-index:9;display:flex;align-items:center;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--ink);color:var(--bg)}#tbar.st2{background:#a31212;color:#fff}#tbar #bn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#tbar b{font-size:22px;font-variant-numeric:tabular-nums}#tbar button{font:inherit;color:inherit;background:none;border:1px solid currentColor;border-radius:4px;min-height:44px;padding:0 12px}
.fr{display:flex;align-items:center;gap:10px;min-height:56px;padding:5px 0;border-bottom:1px solid var(--ln)}.fr .fl{flex:1;min-width:0;line-height:1.3}.fl small,.gh small{display:block;color:var(--mut);font-size:14px}.fr.col{flex-direction:column;align-items:stretch}.op{margin:0!important}
.stp{display:flex;flex:none}#pk .stp button{width:44px;height:46px;border:1px solid var(--mut);background:none;font-size:20px;padding:0}.stp button:first-child{border-radius:4px 0 0 4px;border-right:0!important}.stp button:last-child{border-radius:0 4px 4px 0;border-left:0!important}
.stp input{width:46px;height:46px;font:inherit;text-align:center;border:1px solid var(--mut);border-radius:0;background:var(--pg);color:var(--ink);padding:0}.wide .stp input{width:92px;border-radius:4px}.wide .stp button+input{border-radius:0 4px 4px 0}
.gr{border-bottom:1px solid var(--ln);padding:10px 0 4px}.gr .fr{border:0;min-height:50px}.gh{display:flex;margin:0}.gh small{margin-left:auto}.gr .pn{margin:2px 0}
.li{padding:8px 0;border-bottom:1px solid var(--ln)}.li .fr,.li .gr{border:0;padding:4px 0}.lh{display:flex;align-items:center;gap:10px;margin:0}.lh small{margin-left:auto;font-size:15px}.lh b{overflow-wrap:anywhere}.li .fr{min-height:0}.li>.fr .stp{margin-left:auto}.li.one{display:flex;align-items:center;gap:12px}.li.one .lh{flex:1;min-width:0;flex-wrap:wrap}.li.one .lh small{margin-left:0;width:100%;padding-left:34px;margin-top:-8px}.pr{display:flex;gap:10px}.pr .fr{flex:1;flex-direction:column;align-items:stretch;gap:2px}
.pcs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}#pk .pcs button{display:grid;grid-template-columns:24px auto;column-gap:8px;align-items:center;min-height:52px;padding:4px 12px 4px 8px;border:1px solid var(--mut);border-radius:4px;background:none;text-align:left;line-height:1.2;max-width:100%}.pcs .dot{grid-row:span 2}.pcs small{color:inherit;font-size:14px;opacity:.85}.pcs span:not(.dot){overflow-wrap:anywhere}#pk .pcs [aria-pressed=true]{background:var(--ink);color:var(--bg)}
#dg{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-content:center;min-height:120px;margin:12px 0 0}#dg .pn{align-self:center;margin:0}
:is(#pk,#pv) .die{display:flex;flex-direction:column;align-items:center;justify-content:center;width:92px;height:92px;padding:6px;border:2px solid #7d8783;border-radius:14px;font-size:14px;line-height:1.15;text-align:center;font-weight:600;overflow-wrap:anywhere}:is(#pk,#pv) .die.sm{width:66px;height:66px;font-size:12px;border-radius:10px;padding:3px}
:is(#pk,#pv) .mk{outline:4px solid #4c8dff;outline-offset:2px}:is(#pk,#pv) .tk{opacity:.28}
.d3w{position:relative}.d3{position:absolute;left:-12px;top:-120px;width:calc(100% + 24px);height:calc(100% + 140px);pointer-events:none;z-index:1}#pv>.d3{inset:0;width:100%;height:100%;z-index:2}#pv #pf{position:relative;z-index:3}
:is(#pk,#pv) .die.c3{--dw:92px;display:block;width:var(--dw);height:auto;padding:0;border:0;background:none;outline:none;opacity:1;color:inherit}:is(#pk,#pv) .die.c3.sm{--dw:66px}.c3 .bx{display:block;width:var(--dw);height:calc(var(--dw)*1.2333)}.c3 .lb{display:block;min-height:34px;padding-top:2px}.c3.tk .lb{opacity:.4}#dg.rl .lb{visibility:hidden}:is(#pk,#pv) .die.c3:focus-visible{outline:3px solid #4c8dff;outline-offset:2px}
.stp output{width:46px;height:46px;display:flex;align-items:center;justify-content:center;border:1px solid var(--mut);font-weight:600}.fl .dot{display:inline-block;vertical-align:-6px;margin-right:6px}
.cub{display:flex;align-items:center;gap:14px}.cub b{display:flex;align-items:center;justify-content:center;width:56px;height:56px;border:2px solid #7d8783;border-radius:10px;background:#fbfaf5;color:#1d2422;font-size:26px}#pk [disabled]{opacity:.4;cursor:default}#dt button{padding:0;font-size:14px!important}
#ck{min-height:22px;margin:8px 0}#ng{color:#b3261e!important}@media(prefers-color-scheme:dark){#ng{color:#ff9d94!important}}#pk .tw .dot{display:inline-block;width:18px;height:18px}
.rh{margin:0 0 10px}.rh b{display:block;font:700 26px/1.2 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif}
.stl{list-style:none;margin:0 0 12px;padding:0}#pk .stl button{display:flex;gap:12px;width:100%;min-height:44px;padding:8px 10px;border:0;border-left:4px solid var(--ln);background:none;text-align:left;color:var(--mut)}#pk .stl b{font-weight:400}#pk .stl .nw button{border-color:var(--ink);background:var(--th);color:var(--ink)}#pk .stl .nw b{font-weight:700;font-size:19px}.stl i{flex:none;width:18px;font-style:normal}.stl span span{display:block;margin-top:2px}
.w{display:none}.js .w{display:block}
.w>summary{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 14px;border:1.5px solid var(--c,var(--ink));border-radius:4px;font-weight:600}
.w>summary:before{content:"";flex:none;width:18px;height:18px;border-radius:50%;background:conic-gradient(#c62f2f 0 25%,#2563b8 0 50%,#f0c22e 0 75%,#2f7d3a 0)}
.w>summary:after{content:"+";margin-left:auto;font-size:22px;line-height:1;color:var(--mut)}.w[open]>summary:after{content:"−"}
.in>.w{margin:4px 0 14px}.top{margin-bottom:18px}.top[open]{background:var(--pg);border-radius:4px}.w.top>#pk{padding:14px}
.in #pk{padding-top:14px}#pk button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#pk :focus-visible{outline:3px solid #4c8dff;outline-offset:2px}
.tabs{display:flex;margin-bottom:14px}.tabs button{flex:1;min-height:44px;padding:4px;background:none;border:1px solid var(--mut);border-left-width:0;font-size:15px!important}
.tabs button:first-child{border-left-width:1px;border-radius:4px 0 0 4px}.tabs button:last-child{border-radius:0 4px 4px 0}
.tabs [aria-pressed=true]{background:var(--ink);color:var(--bg)!important;font-weight:600!important}
.pn{margin:0 0 12px;color:var(--mut);font-size:15px}.ph2{margin:0 0 8px;font-weight:600}
.sws{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.sws button{position:relative;width:46px;height:46px;padding:0;border-radius:50%;border:2px solid var(--mut)}.sws button[aria-pressed=false]{opacity:.32}
.sws.bots button{width:auto;border-radius:23px;padding:0 14px;font-size:15px}
.sws .more{width:auto;border-radius:23px;padding:0 14px;background:none;opacity:1!important;font-size:15px}
#pk .go{display:block;width:100%;min-height:50px;border:0;border-radius:4px;background:var(--ink);color:var(--bg);font-weight:600;margin-bottom:8px}
#pk .go2{display:block;width:100%;min-height:48px;border:1px solid var(--mut);border-radius:4px;background:none;margin-bottom:14px}
.res{min-height:40px;margin:8px 0;text-align:center;font:700 26px/1.3 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;overflow-wrap:anywhere}
.ord{list-style:none;margin:0 0 12px;padding:0}.ord li,.nm{display:flex;align-items:center;gap:10px;min-height:44px;overflow-wrap:anywhere}.ord b{width:22px}
.dot{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--mut)}
.nm{margin-bottom:8px}.nm input{flex:1;min-width:0;font:inherit;min-height:44px;padding:6px 12px;border:1px solid var(--mut);border-radius:4px;background:var(--pg);color:var(--ink)}
#pad{position:relative;height:320px;border:1px solid var(--mut);border-radius:4px;background:var(--th);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#pad p{position:absolute;inset:0;margin:0;padding:24px;display:flex;align-items:center;justify-content:center;text-align:center;pointer-events:none;color:var(--mut)}
#pad i{position:absolute;width:92px;height:92px;border-radius:50%;border:2px solid var(--mut);transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;font:700 34px/1 sans-serif;pointer-events:none;transition:width .25s,height .25s}
#pad .win{width:136px;height:136px;font-size:56px;border-width:5px}
#pad.done p{display:none}
.qc{min-height:120px;display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;margin-bottom:10px;border:1px solid var(--ln);border-radius:4px;background:var(--th);font-size:20px;line-height:1.4}
.fwt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.fwt>div{border:1px solid var(--ln);border-radius:4px;background:var(--th);padding:8px 10px;text-align:center;min-width:0;overflow-wrap:anywhere;line-height:1.25}.fwt b{display:block;font:700 40px/1.1 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;font-variant-numeric:tabular-nums}.fwt .win{outline:3px solid var(--ink)}
.fwg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}.fwg.n{grid-template-columns:repeat(7,1fr);gap:6px}#pk .fwg button,#pk .nm button{min-height:46px;min-width:44px;padding:4px;border:1px solid var(--mut);border-radius:4px;background:none;overflow-wrap:anywhere;line-height:1.2}#pk .fwg.n button{min-width:0}#pk .fwg [aria-pressed=true]{background:var(--ink);color:var(--bg);font-weight:600}
#pk .fwr{display:grid;grid-template-columns:22px 1fr auto auto;gap:10px;align-items:center;width:100%;min-height:50px;padding:6px 4px;border:0;border-bottom:1px solid var(--ln);background:none;text-align:left;line-height:1.25}.fwr span{min-width:0;overflow-wrap:anywhere}.fwr small{display:block;color:var(--mut);font-size:14px}#pk .fwr em{margin:0;min-width:58px;text-align:right}#pk .fwr[aria-current=true]{background:var(--th)}
'''
JS=''.join(open('js/'+f,encoding='utf8').read() for f in ('t1_core.js','t2_timer.js','t3_score.js','t3_fyrman.js','t3_bismarck.js','t3_bridge.js','t3_canasta.js','t4_round.js','t6_dicewav.js','t6_fxwav.js','t6_sound.js','t6_shake.js','t6_dice3d.js','t6_dice.js','t7_logic.js','t7_yatzy.js','t7_bgnet.js','t7_casino.js','t7_holdem.js','t7_bismarck.js','t7_bridge.js','t7_cards.js','t7_vandatta.js','t7_uno.js','t7_vandtia.js','t7_sjon.js','t7_tricks.js','t7_whist.js','t7_hearts.js','t7_plump.js','t7_fyrman.js','t7_bismarck2.js','t7_chicago.js','t7_kasino.js','t7_gin.js','t7_skitgubbe.js','t7_canasta.js','t7_bridge2.js','t7_roll.js','t7_kryp.js','t7_mulle.js','t7_gurka.js','t7_spider.js','t7_femhundra.js','t7_president.js','t7_cribbage.js','t7_duel.js','t7_fyra.js','t7_kvarn.js','t7_dam.js','t7_luffar.js','t7_fia.js','t7_skepp.js','t7_koden.js','t7_domino.js','t7_tio.js','t7_chess.js','t7_pat.js','t7_pyramid.js','t7_tripeaks.js','t7_yukon.js','t7_golfpat.js','t7_skorpion.js','t7_rovare.js','t7_canfield.js','t7_idioten.js','t7_liar.js','t7_box.js','t7_gris.js','t7_meyer.js','t7_skc.js','t7_mexico.js','t7_threes.js','t7_pokert.js','t7_balut.js','t7_sicbo.js','t8_shell.js','t8_cards.js','t8_yatzy.js','t8_board.js','t8_multi.js','t8_chinese.js','t8_kalaha.js','t8_blackjack.js','t8_roulette.js','t8_casino.js','t8_holdem.js','t8_table.js','t8_vandatta.js','t8_uno.js','t8_vandtia.js','t8_sjon.js','t8_whist.js','t8_hearts.js','t8_plump.js','t8_fyrman4.js','t8_bismarck2.js','t8_chicago.js','t8_kasino.js','t8_gin.js','t8_skitgubbe.js','t8_canasta.js','t8_bridge2.js','t8_lookup.js','t8_kryp.js','t8_mulle.js','t8_gurka.js','t8_femhundra.js','t8_president.js','t8_cribbage.js','t8_duel.js','t8_fyra.js','t8_kvarn.js','t8_dam.js','t8_luffar.js','t8_fia.js','t8_skepp.js','t8_koden.js','t8_domino.js','t8_tio.js','t8_pat.js','t8_pyramid.js','t8_tripeaks.js','t8_yukon.js','t8_golfpat.js','t8_skorpion.js','t8_rovare.js','t8_canfield.js','t8_idioten.js','t8_liar.js','t8_dice.js','t8_box.js','t8_gris.js','t8_meyer.js','t8_skc.js','t8_mexico.js','t8_threes.js','t8_pokert.js','t8_balut.js','t8_sicbo.js','t8_latest.js','t5_play.js'))
CSS+='''.biss{display:flex;gap:6px;margin:0 0 12px}.biss div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border:1px solid var(--ln);border-radius:4px}.biss .on{border-color:var(--ink);background:var(--th)}.biss span:not(.dot){max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}.biss b{font:700 28px/1.1 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif}
.bish{scroll-margin:170px 0 0}.bisk{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}#pk .bisk button{min-height:56px;padding:6px 8px;border:1px solid var(--mut);border-radius:4px;background:none;text-align:left;line-height:1.25}#pk .bisk button:last-child:nth-child(odd){grid-column:span 2}.bisk b,.bisk small{display:block}.bisk small{font-size:13px}#pk .bisk [aria-pressed=true]{background:var(--ink);color:var(--bg)}
.bisl .fl{display:flex;align-items:center;gap:10px}.bisl .fl .dot{margin:0}.bisl .fl span:not(.dot){min-width:0;overflow-wrap:anywhere}.bisl .bisa{font-style:italic;color:var(--mut)}#pk .bistb button{min-height:44px;padding:0;border:0;background:none;text-align:left;white-space:normal}.bistb td{vertical-align:middle}.bistb small{display:block;color:var(--mut)}.bistb .on{background:var(--th)}.bisq{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:15px}#bisr{margin-bottom:4px}
'''
CSS+='''[data-q]{overflow-wrap:anywhere}.brs{grid-template-columns:repeat(5,1fr)}#pk .brs button{min-width:0;font-size:22px}#pk .brs button:last-child{font-size:16px}.brs-d,.brs-h{color:#d1343b}@media(prefers-color-scheme:dark){.brs-d,.brs-h{color:#ff8a8a}}#pk .brs [aria-pressed=true] span{color:inherit}.fwg.one{grid-template-columns:1fr}.brt b,.brt small{display:block}.brt b{font-weight:600}.brt small{font-size:12px}.fwt .brz{display:inline-block;margin-top:4px;padding:1px 8px;border-radius:3px;background:#b3261e;color:#fff;font-size:13px}
.brl{display:flex;align-items:center;gap:10px}.brl span:first-child{min-width:0;overflow-wrap:anywhere}#pk .brl button{flex:none;margin-left:auto;min-height:44px;padding:0 12px;border:1px solid var(--mut);border-radius:4px;background:none}#pk .brr{grid-template-columns:22px 1fr minmax(76px,42%)}#pk .brr em{white-space:normal;overflow-wrap:anywhere;font-size:14px}.brr em b{display:block;font-size:17px}
#pk .car{grid-template-columns:22px 1fr}.car .cal{display:flex;gap:10px;align-items:baseline}.car .cal span{flex:1}.car .cal small{display:inline}#pk .can{margin-top:14px}.fwt small{display:block;font-size:14px;color:var(--mut)}
'''
CSS+='''.kx{display:none}.js .kx{display:block;margin:4px 0 14px;padding:12px;border:1.5px solid var(--c);border-radius:4px}.kx p{margin:0}.kx button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.kx :focus-visible{outline:3px solid #4c8dff;outline-offset:2px}
.kx-l{font-weight:600}.kx .kx-g{display:flex;margin:8px 0}.kx-g button{flex:1;min-height:44px;border:1px solid var(--mut);background:none}.kx-g button:first-child{border-radius:4px 0 0 4px;border-right:0}.kx-g button:last-child{border-radius:0 4px 4px 0}.kx-g [aria-pressed=true]{background:var(--ink);color:var(--bg);font-weight:600}
.kx-f{position:relative}.kx-f input{display:block;width:100%;min-height:50px;padding:8px 52px 8px 14px;font:inherit;font-size:20px;border:1px solid var(--mut);border-radius:4px;background:var(--bg);color:var(--ink)}.kx-x{position:absolute;right:1px;top:1px;width:48px;height:48px;border:0;background:none;font-size:26px!important;line-height:1}
.kx .kx-h{margin-top:10px;font-size:15px;color:var(--mut)}.kx .kx-no{color:var(--ink)}
.kx-c{margin-top:10px;border:1px solid var(--k);border-radius:4px;overflow:hidden}.kx-c h4{margin:0;font-size:inherit;font-weight:400;background:var(--k);color:#fff}.kx-c h4,.kx-c h4 button{display:flex;align-items:center;gap:10px}.kx-c h4{padding:8px 12px;min-height:48px}.kx-c h4:has(button){padding:0}.kx-c h4 button{width:100%;min-height:48px;padding:8px 12px;border:0;background:none;text-align:left}
.kx-c h4 i{font-style:normal;font-size:15px;font-variant-numeric:tabular-nums}.kx-c h4 b{flex:1;min-width:0;overflow-wrap:break-word;font:700 20px/1.15 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif}.kx-c h4 em{flex:none;max-width:42%;font-style:normal;font-weight:600;text-align:right}
.kx-b{padding:10px 12px 12px}.kx-t{display:flex;flex-wrap:wrap;gap:6px;font-size:14px;line-height:1.3}.kx-t span{padding:3px 8px;border:1px solid var(--mut);border-radius:3px}.kx-t .kx-y{background:var(--k);border-color:var(--k);color:#fff}.kx-t .kx-s{border-style:dashed}.kx-t .kx-0{border-color:transparent;padding-left:0;color:var(--mut)}.kx .kx-p{margin-top:8px;font-size:15px;color:var(--mut)}
.kx .kx-q{margin-top:8px;padding:5px 9px;border-left:4px solid var(--k);background:var(--th);font-size:15px;line-height:1.35;font-weight:600}.kx .kx-old{border-left-style:dashed}
@media(max-width:350px){.kx-c h4,.kx-c h4 button{gap:6px;padding:8px 9px}.kx-c h4 b{font-size:15px}.kx-c h4 em{font-size:13px}}
.kx-b dl{margin:0}.kx-b dt{margin-top:10px;font-size:14px;font-weight:600;color:var(--mut)}.kx-b dd{margin:0}.kx-b dd p+p{margin-top:6px}.kx-b .kx-m{font-size:16px}
'''
CSS+=open('play.css',encoding='utf8').read()
# Card games for several players that can be played in the app. Each has a tile in PLAY too. Their rules, under Card games, have the button "Play here in the app". Name in rules.txt: id
CARDS={'500 rummy':'femhundra','Bismarck':'bismarck','Bridge':'bridge','Canasta':'canasta','Chicago':'chicago','Cribbage':'cribbage','Find pairs':'pairs','Finns i sjön':'sjon','Fyrmanswhist':'fyrman','Gin rummy':'gin','Golf':'golf','Gurka':'gurka','Hearts':'hearts','Kasino':'kasino','Krypkasino':'krypkasino','Mulle':'mulle','Plump':'plump','President':'president','Skitgubbe':'skitgubbe','Uno':'uno','Vändtia':'vandtia','Vändåtta':'vandatta','Whist':'whist'}
# Tiles under "Play here", in groups, A-Z by the Swedish name. Tile: id, color, name en, name sv, players en, players sv, extra search words
PLAY=[
('Small games','Småspel',[
    ('backgammon', '#6b2d3c', 'Backgammon', 'Backgammon', '1–2 players', '1–2 spelare', 'cube match dubblingskub crawford'),
    ('dam', '#8a4a32', 'Checkers', 'Damspel', '1–2 players', '1–2 spelare', 'draughts dam brickor'),
    ('domino', '#2c6a5f', 'Dominoes', 'Domino', '1 against 1–3 computers', '1 mot 1–3 datorer', 'dominobrickor tiles prickar'),
    ('fia', '#a8641f', 'Ludo', 'Fia med knuff', '1–4 players', '1–4 spelare', 'fia-spel tärning die parchisi'),
    ('fyra', '#2b6a80', 'Four in a row', 'Fyra i rad', '1–2 players', '1–2 spelare', 'connect 4 fyrarad brickor discs'),
    ('kalaha', '#a5482c', 'Kalaha', 'Kalaha', '1–2 players', '1–2 spelare', 'mancala kalah kulor balls marbles skålar bowls'),
    ('chinese', '#7d4a1a', 'Chinese checkers', 'Kinaschack', '2, 3, 4 or 6, people or computer', '2, 3, 4 eller 6, personer eller datorn', 'stjärnhalma halma star stjärna kinaschack chinese checkers'),
    ('koden', '#5f4b8b', 'Code breaker', 'Knäck koden', '1 player', '1 spelare', 'mastermind bulls cows logic kod gissa logik'),
    ('kvarn', '#7d5a36', 'Nine men’s morris', 'Kvarn', '1–2 players', '1–2 spelare', 'mill morris kvarnspel brickor'),
    ('luffar', '#3d64a0', 'Five in a row', 'Luffarschack', '1–2 players', '1–2 spelare', 'gomoku renju tic-tac-toe tre i rad three in a row kryss ringar'),
    ('reversi', '#2c6e47', 'Reversi', 'Reversi', 'like Othello, 1–2 players', 'som Othello, 1–2 spelare', 'othello'),
    ('chess', '#44525d', 'Chess', 'Schack', '1–2 players', '1–2 spelare', 'computer dator schackdator'),
    ('skepp', '#1f5f7d', 'Sea battle', 'Sänka skepp', '1 player', '1 spelare', 'battleships battleship ships fartyg skepp'),
]),
('Dice games','Tärningsspel',[
    ('balut', '#2b6f86', 'Balut', 'Balut', '1–4, people or computer', '1–4, personer eller datorn', 'dice tärningar yatzy fem lika straight stege kåk'),
    ('gris', '#b05a7a', 'Pig', 'Grisen', '1–6, people or computer', '1–6, personer eller datorn', 'dice tärning tärningar gris risk'),
    ('liar', '#8a3f63', 'Liar’s dice', 'Liar’s Dice', '1 against 1–5 computers', '1 mot 1–5 datorer', 'perudo dudo bluff dice tärningar lögn bägare cup'),
    ('mexico', '#a8522f', 'Mexico', 'Mexico', '2–6, people or computer', '2–6, personer eller datorn', 'dice tärningar 21 mex liv lives'),
    ('meyer', '#2f6284', 'Mia', 'Meyer', '1 against 1–5 computers', '1 mot 1–5 datorer', 'bluff dice tärningar mäxchen ljuga lie mia meyer'),
    ('pokert', '#8a3044', 'Poker dice', 'Pokertärningar', '2–6, people or computer', '2–6, personer eller datorn', 'poker dice tärningar kung dam knekt ess'),
    ('box', '#7a4f2a', 'Shut the box', 'Shut the Box', '1–4, good on your own', '1–4, bra ensam', 'dice tärningar brickor tiles canoga klappern stäng lådan'),
    ('skc', '#25698c', 'Ship, captain, crew', 'Skepp, kapten, besättning', '1–6, people or computer', '1–6, personer eller datorn', '6 5 4 654 dice tärningar last cargo ship captain and crew destroyer'),
    ('threes', '#54529a', 'Threes', 'Threes', '1–6, people or computer', '1–6, personer eller datorn', 'treor tre dice tärningar lägst lowest threes away'),
    ('tiotusen', '#96502f', 'Ten thousand', 'Tiotusen', '1–6, people or computer', '1–6, personer eller datorn', 'farkle 10000 dice tärningar zilch'),
    ('yatzy', '#8a5a12', 'Yatzy', 'Yatzy', '1–6, people or computer', '1–6, personer eller datorn', 'dice tärningar yahtzee'),
]),
('Solitaire','Patiens',[
    ('canfield', '#5b578e', 'Canfield', 'Canfield', '1 player, with a reserve pile', '1 spelare, med reservhög', 'solitaire patiens kort cards demon'),
    ('freecell', '#275f80', 'FreeCell', 'FreeCell', '1 player, all cards open', '1 spelare, öppna kort', 'solitaire patiens kort cards'),
    ('rovare', '#8a3347', 'Forty thieves', 'Fyrtio rövare', '1 player, two packs, hard', '1 spelare, två lekar, svår', 'solitaire patiens kort cards napoleon'),
    ('golfpat', '#3f7d3f', 'Golf solitaire', 'Golfpatiens', '1 player, clear the table', '1 spelare, töm bordet', 'solitaire patiens kort cards golf'),
    ('klondike', '#1d6a4f', 'Klondike', 'Harpan', '1 player', '1 spelare', 'solitaire patiens kort cards'),
    ('idioten', '#4a6a85', 'Aces up', 'Idioten', '1 player, only the aces left', '1 spelare, bara essen kvar', 'solitaire patiens kort cards idiots delight'),
    ('pyramid', '#8a6a35', 'Pyramid', 'Pyramiden', '1 player, pairs that make 13', '1 spelare, par som blir 13', 'solitaire patiens kort cards 13'),
    ('skorpion', '#96552e', 'Scorpion', 'Skorpionen', '1 player, Spider meets Yukon', '1 spelare, Spindelharpan möter Yukon', 'solitaire patiens kort cards wasp getingen'),
    ('spider', '#5a4a94', 'Spider', 'Spindelharpan', '1 player, 1–4 suits', '1 spelare, 1–4 färger', 'solitaire patiens harpan kort cards'),
    ('tripeaks', '#2d7d72', 'TriPeaks', 'TriPeaks', '1 player, one step up or down', '1 spelare, ett steg upp eller ner', 'solitaire patiens kort cards three peaks tre toppar'),
    ('yukon', '#3a7196', 'Yukon', 'Yukon', '1 player, move whole groups', '1 spelare, flytta hela grupper', 'solitaire patiens kort cards klondike harpan rysk russian'),
]),
('Card games','Kortspel',[
    ('bismarck', '#4f5b2a', 'Bismarck', 'Bismarck', 'vs 2 computers', 'mot 2 datorspelare', 'cards kort kortspel'),
    ('bridge', '#1f4e79', 'Bridge', 'Bridge', 'in pairs, vs computers', 'i par, med datorn', 'stick tricks cards kort kortspel'),
    ('canasta', '#7a3b69', 'Canasta', 'Canasta', 'vs 1, or in pairs', 'mot 1, eller i par', 'rummy cards kort kortspel'),
    ('chicago', '#2f5d8a', 'Chicago', 'Chicago', 'vs 1–3 computers', 'mot 1–3 datorspelare', 'poker stick tricks cards kort kortspel'),
    ('cribbage', '#7a5a22', 'Cribbage', 'Cribbage', 'vs the computer', 'mot datorn', 'kribba 15 femton pegging cards kort kortspel'),
    ('femhundra', '#2a6a8f', '500 rummy', 'Femhundra', 'vs 1–3 computers', 'mot 1–3 datorspelare', 'rummy 500 rum cards kort kortspel'),
    ('sjon', '#1f7a8c', 'Finns i sjön', 'Finns i sjön', 'vs 1–4 computers', 'mot 1–4 datorspelare', 'go fish fyrtal cards kort kortspel'),
    ('fyrman', '#2f5d62', 'Fyrmanswhist', 'Fyrmanswhist', 'in pairs, vs computers', 'i par, med datorn', 'stick tricks cards kort kortspel'),
    ('gin', '#2e6b3e', 'Gin rummy', 'Gin rummy', 'vs the computer', 'mot datorn', 'oklahoma cards kort kortspel'),
    ('golf', '#1f6f73', 'Golf', 'Golf', '1–4 players', '1–4 spelare', 'cards kort kortspel'),
    ('gurka', '#3d7a2a', 'Gurka (Cucumber)', 'Gurka', 'vs 2–5 computers', 'mot 2–5 datorspelare', 'cucumber agurk sista sticket stick tricks cards kort kortspel'),
    ('hearts', '#a3263a', 'Hearts', 'Hearts', 'vs 2–3 computers', 'mot 2–3 datorspelare', 'hjärter stick tricks cards kort kortspel'),
    ('pairs', '#61468a', 'Find pairs', 'Hitta par', '1–4 players', '1–4 spelare', 'memory minne cards kort kortspel'),
    ('kasino', '#94601a', 'Kasino', 'Kasino', 'vs 1–3 computers', 'mot 1–3 datorspelare', 'cassino tabbe cards kort kortspel'),
    ('krypkasino', '#a03c1c', 'Krypkasino', 'Krypkasino', 'vs 1–5 computers', 'mot 1–5 datorspelare', 'kasino cassino tabbe cards kort kortspel'),
    ('mulle', '#23635d', 'Mulle', 'Mulle', 'vs 1, or in pairs', 'mot 1, eller i par', 'kasino cassino tabbe bygge build cards kort kortspel'),
    ('plump', '#5b4a9c', 'Plump', 'Plump', 'vs 2–4 computers', 'mot 2–4 datorspelare', 'stick tricks cards kort kortspel'),
    ('president', '#8a2f4a', 'President', 'President', 'vs 2–5 computers', 'mot 2–5 datorspelare', 'scum luffare cards kort kortspel'),
    ('skitgubbe', '#6b4f2a', 'Skitgubbe', 'Skitgubbe', 'vs 1–3 computers', 'mot 1–3 datorspelare', 'cards kort kortspel'),
    ('uno', '#b3202c', 'Uno', 'Uno', 'vs 1–5 computers', 'mot 1–5 datorspelare', 'cards kort kortspel'),
    ('vandtia', '#8c2f39', 'Vändtia', 'Vändtia', 'vs 1–3 computers', 'mot 1–3 datorspelare', 'shithead cards kort kortspel'),
    ('vandatta', '#b3541e', 'Vändåtta', 'Vändåtta', 'vs 1–4 computers', 'mot 1–4 datorspelare', 'crazy eights cards kort kortspel'),
    ('whist', '#3d5a80', 'Whist', 'Whist', 'in pairs, vs computers', 'i par, med datorn', 'stick tricks cards kort kortspel'),
]),
('Casino games','Casinospel',[
    ('baccarat', '#5f2a6d', 'Baccarat', 'Baccarat', '1–4 at the same table', '1–4 vid samma bord', 'punto banco cards kort kortspel chips marker casino kasino'),
    ('blackjack', '#1e5945', 'Blackjack', 'Blackjack', '1–4 against the dealer', '1–4 mot banken', '21 tjugoett cards kort kortspel chips marker casino kasino'),
    ('craps', '#1f4f7a', 'Craps', 'Craps', '1–4 at the same table', '1–4 vid samma bord', 'dice tärningar pass point poäng chips marker casino kasino'),
    ('roulette', '#8a2331', 'Roulette', 'Roulette', '1–4 at the same table', '1–4 vid samma bord', 'wheel hjul snurra kula ball chips marker casino kasino'),
    ('sicbo', '#7a2a42', 'Sic bo', 'Sic Bo', '1–4 at the same table', '1–4 vid samma bord', 'dice tärningar tre kasino casino chips marker small big små stora tai sai'),
    ('holdem', '#1b4332', "Texas hold'em", "Texas hold'em", '1 against 1–5 computer players', '1 mot 1–5 datorspelare', 'poker holdem cards kort kortspel chips marker casino kasino'),
]),
]

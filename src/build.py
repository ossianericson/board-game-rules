# Builds ../index.html (website) and ../Board game rules.html (file version). Run: python3 src/build.py
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import re,html,svload,picker,cards
SV=False
T=lambda en,sv: sv if SV else en
def inl(s):
    return re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',html.escape(s,quote=False))
def board():
    W,H=364,250;o=[f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{T("Backgammon starting position. You: 2 checkers on 24, 5 on 13, 3 on 8, 5 on 6. Opponent mirrored.","Startställning i backgammon. Du: 2 brickor på 24, 5 på 13, 3 på 8, 5 på 6. Motståndaren spegelvänt.")}"><rect width="{W}" height="{H}" rx="6" fill="#4a2430"/>']
    you={24:2,13:5,8:3,6:5};opp={1:2,12:5,17:3,19:5}
    def x(p):
        c=p-13 if p>12 else 12-p
        return 14+c*26+(24 if c>5 else 0)
    o.append(f'<rect x="10" y="18" width="164" height="214" fill="#ead9bd"/><rect x="190" y="18" width="164" height="214" fill="#ead9bd"/>')
    for p in range(1,25):
        a=x(p);top=p>12;y0,y1=(18,108) if top else (232,142)
        o.append(f'<path d="M{a} {y0}h26L{a+13} {y1}z" fill="{"#b5674a" if p%2 else "#c9a877"}"/>')
        o.append(f'<text x="{a+13}" y="{13 if top else 245}" text-anchor="middle" font-size="11" fill="#f6e9d6">{p}</text>')
        for d,f,s in((you,'#fffaf0','#4a2430'),(opp,'#2b1a20','#fffaf0')):
            for i in range(d.get(p,0)):
                cy=29+i*20 if top else 221-i*20
                o.append(f'<circle cx="{a+13}" cy="{cy}" r="9.5" fill="{f}" stroke="{s}"/>')
    o.append('</svg><p class="cap">'+T('Light checkers are yours. You move from 24, round to 1.','Ljusa brickor är dina. Du går från 24 runt till 1.')+'</p>')
    # shift so points fit both halves
    return ''.join(o)
def star():
    P=[(x,-x-z,z) for z in range(-8,9) for x in range(-8,9) if max(x,-x-z,z)<5 or min(x,-x-z,z)>-5];assert len(P)==121
    F=['#c62f2f','#2563b8','#2f7d3a','#f0c22e','#262626','#f7f7f4'];o=[f'<svg viewBox="-150 -152 300 304" role="img" aria-label="{T("Star board with six corners, numbered clockwise from the bottom. Corner 1 is across from 4, 2 from 5 and 3 from 6.","Stjärnbräde med sex hörn, numrerade medurs nerifrån. Hörn 1 är mittemot 4, 2 mittemot 5 och 3 mittemot 6.")}" style="max-width:340px;margin-inline:auto"><rect x="-150" y="-152" width="300" height="304" rx="6" fill="#4a2f1c"/><path d="M0 138.6L120 -69.3H-120zM0 -138.6L-120 69.3H120z" fill="#e6d2b0" stroke="#e6d2b0" stroke-width="20" stroke-linejoin="round"/>']
    for x,y,z in P:
        c=next((k for k,v in enumerate((z>4,x<-4,y>4,z<-4,x>4,y<-4)) if v),None);u,v=(x+z/2)*20,z*17.32
        o.append(f'<circle cx="{u:.0f}" cy="{v:.1f}" r="{5 if c is None else 8}" fill="{"#b99b72" if c is None else F[c]}" stroke="#1b1f1e" stroke-width="{0 if c is None else 1}"/>')
    for k,(u,v) in enumerate(((32,136),(-128,100),(-128,-90),(32,-126),(128,-90),(128,100))): o.append(f'<text x="{u}" y="{v}" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">{k+1}</text>')
    return ''.join(o)+'</svg><p class="cap">'+T('All six corners filled, as with 6 players. The numbers are used in the table below.','Alla sex hörn fyllda, som med 6 spelare. Siffrorna används i tabellen nedan.')+'</p>'
games=[];g=None;cat=''
for l in open('rules.txt',encoding='utf8'):
    l=l.rstrip()
    if not l: continue
    if l.startswith('@@ '): cat=l[3:]
    elif l.startswith('# '):
        g=dict(zip(('t','y','c','m','u'),l[2:].split('|')));g['s']=[];g['k']=cat;games.append(g)
    elif l.startswith('## '): g['s'].append((l[3:],[]))
    else: g['s'][-1][1].append(l)
# order of the rules on the front page
KO=['Board games','Card games','Small games','Dice games','Casino games'];games.sort(key=lambda g:KO.index(g['k']))
X={};cur=None
for l in open('exp.txt',encoding='utf8'):
    l=l.rstrip()
    if not l: continue
    if l.startswith('# '): cur=X.setdefault(l[2:],[])
    elif l.startswith('## '): cur.append((l[3:].rstrip('~'),l.endswith('~'),[]))
    else: cur[-1][2].append(l)
assert set(X)<={g['t'] for g in games},set(X)-{g['t'] for g in games}
def body(ls):
    out=[];i=0
    while i<len(ls):
        l=ls[i]
        if l=='@board': out.append(board());i+=1
        elif l=='@star': out.append(star());i+=1
        elif l[0]=='|':
            rows=[]
            while i<len(ls) and ls[i][0]=='|':
                rows.append([c.strip() for c in ls[i][1:].split('|')]);i+=1
            n=len(rows[0]);assert all(len(r)==n for r in rows),rows
            wide=' class="num'+(' fst' if any(re.search(r'[^\W\d_].* ',r[0]) for r in rows) else '')+'"' if n>=5 or all(len(c)<9 for r in rows for c in r) else ''
            out.append(f'<div class="tw"><table{wide}><tr>'+''.join(f'<th>{inl(c)}</th>' for c in rows[0])+'</tr>'+''.join('<tr>'+''.join(f'<td>{inl(c)}</td>' for c in r)+'</tr>' for r in rows[1:])+'</table></div>')
        elif l.startswith('- '):
            out.append('<ul>')
            while i<len(ls) and ls[i].startswith('- '): out.append(f'<li>{inl(ls[i][2:])}</li>');i+=1
            out.append('</ul>')
        elif re.match(r'\d+\. ',l):
            out.append(f'<ol start="{l.split(".")[0]}">')
            while i<len(ls) and re.match(r'\d+\. ',ls[i]): out.append(f'<li>{inl(ls[i].split(". ",1)[1])}</li>');i+=1
            out.append('</ol>')
        else: out.append(f'<p>{inl(l)}</p>');i+=1
    return ''.join(out)
CARDS=cards.load()
assert set(CARDS)<={g['t'] for g in games}
P=[]
SR,SM=svload.load([f'sv/r{i}.txt' for i in (1,2,3,4)],svload.secs('rules.txt',0),P)
SE,_=svload.load(['sv/e1.txt','sv/e2.txt'],svload.secs('exp.txt',1),P)
assert not P,P
CAT={'Small games':'Småspel','Dice games':'Tärningsspel','Casino games':'Casinospel','Board games':'Brädspel','Card games':'Kortspel'}
NAME={'Chinese checkers':'Kinaschack','Mahjong for two':'Mahjong för två','Klondike (Harpan)':'Harpan (Klondike)','Find pairs':'Hitta par','Chess':'Schack','Sic bo':'Sic Bo','Balut':'Balut','Poker dice':'Pokertärningar','Threes':'Threes','Mexico':'Mexico','Ship, captain, crew':'Skepp, kapten, besättning','Mia':'Meyer','Pig':'Grisen','Shut the box':'Shut the Box',"Liar's dice":"Liar’s Dice",'Aces up':'Idioten','Canfield':'Canfield','Forty thieves':'Fyrtio rövare','Scorpion':'Skorpionen','Golf solitaire':'Golfpatiens','Yukon':'Yukon','TriPeaks':'TriPeaks','Pyramid':'Pyramiden','Ten thousand':'Tiotusen','Dominoes':'Domino','Code breaker':'Knäck koden','Sea battle':'Sänka skepp','Ludo':'Fia med knuff','Five in a row':'Luffarschack','Checkers':'Damspel',"Nine men's morris":'Kvarn','Four in a row':'Fyra i rad','Spider':'Spindelharpan','500 rummy':'Femhundra'}
H=[];XC=[]
def exps(gi,g):
    inp=[];sec=[]
    if g['t'] not in X: return ''
    for i,(t0,ov,b) in enumerate(X[g['t']]):
        t=t0
        if SV: t,b=SE[g['t']][i]
        k=f'{T("x","z")}{gi}-{i}';XC.append(f'#{k}:checked~.{k}')
        inp.append(f'<input type="checkbox" class="cb" id="{k}" data-k="{html.escape(t0+"|"+g["t"])}"><label class="chip" for="{k}">{inl(t)}</label>')
        tag=f'<span class="ov">{T("overview","översikt")}</span>' if ov else ''
        sec.append(f'<details class="s x {k}"><summary><span>{inl(t)}{tag}</span></summary><div class="b">{body(b)}</div></details>')
    if g['t']=='Backgammon': head=T('Variants','Varianter')
    elif g['t']=='Brass: Birmingham': head=T('Variant','Variant')
    elif g['k']=='Board games': head=T('Playing with expansions?','Spelar ni med expansioner?')
    else: head=T('House rules and variants','Husregler och varianter')
    return f'<p class="ph">{head}</p>'+''.join(inp)+'<div class="gap"></div>'+''.join(sec)
SCJ=open('js/t3_score.js',encoding='utf8').read();RDJ=open('js/t4_round.js',encoding='utf8').read()
def wbox(t,c=''):
    return '' if t in picker.SK else f'<details class="w{c}" data-g="{html.escape(t)}"><summary>'+('<span>'+T("Timer and tools","Timer och verktyg")+' <small>'+T("who starts","vem börjar")+(T(", score",", poäng") if f"'{t}':{{" in SCJ or t in ('Vändtia','Skitgubbe') else '')+(T(", round",", runda") if t and (f"'{t}':" in RDJ or f'"{t}":' in RDJ) else '')+T(", dice",", tärning")+'</small></span>')+'</summary></details>'
def pcat():
    return f'<details class="cat pcat" open><summary><h2>{T("Play here","Spela här")}</h2><span>{sum(len(q[2]) for q in picker.PLAY)}</span></summary>'+''.join(f'<div class="pgg"><h3>{q[1] if SV else q[0]}</h3><div class="pgr">'+''.join(f'<button type="button" class="pti" data-play="{p[0]}" data-w="{p[6]}" style="--c:{p[1]}"><b>{p[3] if SV else p[2]}</b><span>{p[5] if SV else p[4]}</span></button>' for p in q[2])+'</div></div>' for q in picker.PLAY)+'</details>'
def pbt(t):
    i={**picker.CARDS,'Klondike (Harpan)':'klondike','Backgammon':'backgammon','Blackjack':'blackjack',"Poker: Texas hold'em":'holdem','Roulette':'roulette','Baccarat':'baccarat','Craps':'craps','Chinese checkers':'chinese','Kalaha':'kalaha','Reversi':'reversi','Chess':'chess','Yatzy':'yatzy','FreeCell':'freecell','Spider':'spider','Four in a row':'fyra',"Nine men's morris":'kvarn','Checkers':'dam','Five in a row':'luffar','Ludo':'fia','Sea battle':'skepp','Code breaker':'koden','Dominoes':'domino','Ten thousand':'tiotusen','Pyramid':'pyramid','TriPeaks':'tripeaks','Yukon':'yukon','Golf solitaire':'golfpat','Scorpion':'skorpion','Forty thieves':'rovare','Canfield':'canfield','Aces up':'idioten',"Liar's dice":'liar','Shut the box':'box','Pig':'gris','Mia':'meyer','Ship, captain, crew':'skc','Mexico':'mexico','Threes':'threes','Poker dice':'pokert','Balut':'balut','Sic bo':'sicbo'}.get(t)
    return f'<button type="button" class="pbt" data-play="{i}">{T("Play here in the app","Spela här i appen")}</button>' if i else ''
# card lookup, filled by t8_lookup.js
def kbox(t): return f'<div class="kx" data-kx="{html.escape(t)}"></div>' if t in CARDS else ''
def render():
    H.clear()
    for gi,g in enumerate(games):
        ss=SR[g['t']] if SV else g['s'];m=SM[g['t']] if SV else g['m'];nm=NAME.get(g['t'],g['t']) if SV else g['t']
        secs=''.join(f'<details class="s"{" open" if k==0 else ""}><summary>{inl(t)}</summary><div class="b">{body(b)}</div></details>' for k,(t,b) in enumerate(ss))
        link=f'<p class="src"><a href="{g["u"]}">{T("Longer rules online","Längre regler på nätet (oftast engelska)")}</a></p>' if g['u'] else ''
        if gi==0 or games[gi-1]['k']!=g['k']: H.append(('</details>' if gi else '')+f'<details class="cat"><summary><h3>{CAT[g["k"]] if SV else g["k"]}</h3><span>{sum(x["k"]==g["k"] for x in games)}</span></summary>')
        y=T('classic','klassiker') if g['y']=='classic' else g['y']
        H.append(f'<details class="g" data-n="{html.escape(g["t"])}" style="--c:{g["c"]}"><summary><span class="t">{inl(nm)}</span><span class="y">{y}</span></summary><div class="in"><p class="m">{inl(m)}</p>{kbox(g["t"])}{pbt(g["t"])}{wbox(g["t"])}{exps(gi,g)}{secs}{link}</div></details>')
    return wbox('',' top')+pcat()+f'<div class="rl"><h2>{T("Rules","Regler")}</h2><p class="lead">{T("Tap a game, tick the expansions or variants you use, then open a section.","Tryck på ett spel, bocka i de expansioner eller varianter ni använder och öppna sedan ett avsnitt.")}</p>'+''.join(H)+'</details></div>'
EN=render();SV=True;SVH=render();SV=False
css=''.join(c+',' for c in XC)[:-1]+'{display:block}.x.f{display:block}'
css='''.cat{margin-bottom:22px}.cat>summary{display:flex;align-items:baseline;gap:10px;min-height:44px;padding:8px 2px;color:var(--ink)}.cat>summary span{color:var(--mut);font-size:15px}.cat>summary:after{content:"+";margin-left:auto;font-size:24px;line-height:1;color:var(--mut)}.cat[open]>summary:after{content:"\\2212"}h2,.rl h3{font:700 24px/1.1 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;margin:0}.rl{margin-top:30px}.rl .lead{margin:4px 0 8px;font-size:16px}.rl .cat{margin:0;border-top:1px solid var(--ln)}.rl .cat>summary{min-height:54px;align-items:center}.rl .cat>summary h3{font-size:21px}.rl .cat[open]{padding-bottom:16px}.rl .cat:last-child{border-bottom:1px solid var(--ln)}
.x{display:none}
.cb{position:absolute;opacity:0;width:1px;height:1px}
.chip{display:inline-flex;align-items:center;min-height:44px;margin:0 8px 8px 0;padding:6px 13px;border:1px solid var(--mut);border-radius:4px;font-size:15px;line-height:1.25;cursor:pointer;-webkit-tap-highlight-color:transparent}
.chip:before{content:"";flex:none;width:15px;height:15px;margin-right:9px;border:2px solid var(--mut);border-radius:3px}
.cb:checked+.chip{background:var(--c);border-color:var(--c);color:#fff}
.cb:checked+.chip:before{border-color:#fff;background:#fff;box-shadow:inset 0 0 0 2px var(--c)}
.cb:focus-visible+.chip{outline:3px solid #4c8dff;outline-offset:2px}
.ph{margin:6px 0 8px;font-weight:600}.gap{height:6px}
.x>summary{background:var(--th);padding-left:10px!important;padding-right:10px!important}.x .b{padding:10px 10px 12px}
.ov{font-weight:400;font-size:14px;color:var(--mut);margin-left:8px}
'''+css+'''
'''+picker.CSS+'''
:root{color-scheme:light dark;--bg:#e9ecea;--pg:#fbfcfb;--ink:#1d2422;--mut:#59645f;--ln:#d3dad6;--th:#eef2f0}
@media(prefers-color-scheme:dark){:root{--bg:#141817;--pg:#1e2422;--ink:#e8edeb;--mut:#a3afa9;--ln:#37403c;--th:#28302d}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 -apple-system,"Segoe UI",Roboto,sans-serif;padding:calc(20px + env(safe-area-inset-top)) 14px 48px}
main{max-width:680px;margin:auto}
h1{font:700 30px/1.1 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;margin:0 0 12px}
.lead{margin:0 0 18px;color:var(--mut)}
summary{cursor:pointer;list-style:none;-webkit-tap-highlight-color:transparent}
summary::-webkit-details-marker{display:none}
summary:focus-visible{outline:3px solid #4c8dff;outline-offset:2px}
.g{margin-bottom:5px}
.g>summary{background:var(--c);color:#fff;border-radius:4px;min-height:58px;padding:12px 16px;display:flex;align-items:center;gap:12px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2)}
.g[open]>summary{position:sticky;top:0;z-index:2;border-radius:4px 4px 0 0}
.g[open]{margin-bottom:18px}
.t{font:700 22px/1.15 "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;flex:1}
.y{font-size:14px;font-variant-numeric:tabular-nums}
.g[open]>summary .y{font-size:0}.g[open]>summary .y:after{content:"Close";font-size:15px}
.in{background:var(--pg);border-radius:0 0 4px 4px;padding:12px 16px 14px}
.m{margin:0 0 6px;color:var(--mut);font-size:15px}
.s{border-top:1px solid var(--ln)}
.s>summary{font-weight:600;padding:12px 0;display:flex;justify-content:space-between;gap:12px}
.s>summary:after{content:"+";font-size:22px;line-height:1;color:var(--mut)}
.s[open]>summary:after{content:"\\2212"}
.b{padding-bottom:12px}
.b p{margin:0 0 10px}.b ul,.b ol{margin:0 0 10px;padding-left:24px}.b li{margin-bottom:6px}
.tw{overflow-x:auto;margin:0 0 12px;-webkit-overflow-scrolling:touch}
table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.35}
th,td{text-align:left;vertical-align:top;padding:7px 9px 7px 6px;border-bottom:1px solid var(--ln)}
th{background:var(--th);font-weight:600}.num{font-variant-numeric:tabular-nums}.num td,.num th{white-space:nowrap;padding-left:4px;padding-right:4px;font-size:14px}
.num td:last-child{white-space:normal;min-width:44px}.fst td:first-child,.fst th:first-child{white-space:normal}@media(max-width:380px){th,td{padding-left:4px;padding-right:5px}.num td,.num th{padding-left:3px;padding-right:3px}}
svg{width:100%;height:auto;display:block;margin-bottom:6px}.b .cap{font-size:15px;color:var(--mut)}
.src{margin:14px 0 0;font-size:15px}a{color:inherit;text-underline-offset:3px}
input[type=search]{display:none;width:100%;font:inherit;padding:12px 14px;margin:0 0 12px;border:1px solid var(--mut);border-radius:4px;background:var(--pg);color:var(--ink)}
.js input[type=search]{display:block}[hidden]{display:none!important}
#sv:checked~main.en,#en:checked~main.sv{display:none}
.lr{position:absolute;opacity:0;width:1px;height:1px}
.lang{display:flex;max-width:680px;margin:0 auto 18px}
.lang label{flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;border:1px solid var(--mut);cursor:pointer;-webkit-tap-highlight-color:transparent}
.lang label:first-child{border-radius:4px 0 0 4px;border-right:0}.lang label:last-child{border-radius:0 4px 4px 0}
#en:checked~.lang [for=en],#sv:checked~.lang [for=sv]{background:var(--ink);color:var(--bg);font-weight:600}
#en:focus-visible~.lang [for=en],#sv:focus-visible~.lang [for=sv]{outline:3px solid #4c8dff;outline-offset:2px}
.sv .g[open]>summary .y:after{content:"Stäng"}
footer{color:var(--mut);font-size:15px;margin-top:22px}
'''
js='''(function(){var d=document,H=d.documentElement,A=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};H.className='js';
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var M=A('main'),R={en:d.getElementById('en'),sv:d.getElementById('sv')};
function lc(t){return t.toLowerCase().replace(/[\u2018\u2019\u00b4]/g,"'")}
function find(m,v){v=lc(v.trim());var any=false;
A('.g',m).forEach(function(g){var nm=v&&lc(g.querySelector('.t').textContent).indexOf(v)>-1,hit=false;
A('.s',g).forEach(function(s){var h=!v||nm||lc(s.textContent).indexOf(v)>-1,x=s.classList.contains('x'),p=s.previousElementSibling;s.classList.toggle('f',!!v&&!nm&&h);s.hidden=!h;s.open=v&&!nm?h:!x&&!!p&&(p.className==='gap'||p.classList.contains('x')||p.className==='m'||p.classList.contains('w')||p.classList.contains('pbt'));if(h)hit=true});
g.hidden=!hit;g.open=!!(v.length>1&&hit);if(hit)any=true});
A('.pti',m).forEach(function(b){b.hidden=!!v&&lc(b.textContent+' '+b.getAttribute('data-w')).indexOf(v)<0;if(!b.hidden)any=true});A('.pgg,.pcat',m).forEach(function(c){c.hidden=!c.querySelector('.pti:not([hidden])')});
/* groups open while searching and go back to how they were afterwards */
var D=A('.cat',m);if(v&&!m.was)m.was=D.map(function(c){return c.open});D.forEach(function(c,i){if(!c.classList.contains('pcat'))c.hidden=!c.querySelector('.g:not([hidden])');if(v)c.open=true;else if(m.was)c.open=m.was[i]});if(!v)m.was=null;m.querySelector('.sen').classList.toggle('f',!!v);m.querySelector('.rl').hidden=D.slice(1).every(function(c){return c.hidden});m.querySelector('.none').hidden=any}
M.forEach(function(m){var q=m.querySelector('input[type=search]');q.addEventListener('input',function(){find(m,q.value)})});
function title(){var s=R.sv.checked;H.lang=s?'sv':'en';d.title=s?'Spelregler':'Game rules'}
function sw(){var n=R.sv.checked?1:0,a=M[1-n],b=M[n],qa=a.querySelector('input[type=search]'),qb=b.querySelector('input[type=search]');
if(qa.value||qb.value){qa.value=qb.value='';find(a,'');find(b,'')}var y=A('details',b);A('details',a).forEach(function(x,i){y[i].open=x.open});
put('lang',n?'sv':'en');title()}
var l=get('lang')||(/^sv/i.test(navigator.language||'')?'sv':'en');R[l==='sv'?'sv':'en'].checked=true;title();R.en.addEventListener('change',sw);R.sv.addEventListener('change',sw);
var S={};try{S=JSON.parse(get('exp')||'{}')||{}}catch(e){}
var C=A('.cb');C.forEach(function(c){var k=c.getAttribute('data-k');c.checked=!!S[k];c.addEventListener('change',function(){S[k]=c.checked;C.forEach(function(o){if(o.getAttribute('data-k')===k)o.checked=c.checked});put('exp',JSON.stringify(S))})})})();'''
pjs=picker.JS.replace('/*DATA*/',picker.data(games)).replace('/*CARDS*/',cards.data()).replace('</','<\\/')
def page(l,h,ph,none,foot,B): return f'<main class="{l}" lang="{l}"><h1>{h}</h1><input type="search" placeholder="{ph}" aria-label="{ph}"><p class="none" hidden>{none}</p><div class="sen" hidden></div>{B}<footer>{foot}</footer></main>'
E=page('en','Game rules','Search games and rules','No rules match. Try a shorter word.','Condensed rules in plain words. For card texts, scenarios and rare cases, the rulebook in the box decides. Card games have many house rules, so agree on yours first. Expansions marked “overview” list what changes, not every rule.',EN)
V=page('sv','Spelregler','Sök spel och regler','Inga regler matchar. Prova ett kortare ord.','Kortfattade regler med enkla ord. Namn på kort, rutor och roller står ofta på engelska, som i de engelska utgåvorna. För korttexter, scenarier och ovanliga fall gäller regelboken i lådan. Kortspel har många husregler, så kom överens om era först. Expansioner märkta ”översikt” visar vad som ändras, inte alla regler.',SVH)
DOC=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Game rules</title><style>{css}</style></head><body><input class="lr" type="radio" name="lang" id="en" checked><input class="lr" type="radio" name="lang" id="sv"><div class="lang"><label for="en" lang="en">English</label><label for="sv" lang="sv">Svenska</label></div>{E}{V}<script>{js}
{pjs}</script></body></html>'''
print(len(games),sum(len(g['s']) for g in games))
open('../Board game rules.html','w',encoding='utf8').write(DOC)
META='<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Game rules"><meta name="description" content="Condensed board and card game rules with selectable expansions and variants."><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" href="icon-192.png">'
SW="<script>if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){})</script>"
assert DOC.count('<title>')==1 and DOC.count('</body>')==1
open('../index.html','w',encoding='utf8').write(DOC.replace('<title>',META+'<title>').replace('</body>',SW+'</body>'))

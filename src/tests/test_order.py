# The order on the front page: groups, A-Z by the Swedish name, the same in both languages, and the group headings when searching
import glob,os,re
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
N=len(re.findall(r"^    \('",open(os.path.join(os.path.dirname(__file__),'../picker.py'),encoding='utf8').read(),re.M))
RULES=[l[2:].split('|')[0] for l in open(os.path.join(os.path.dirname(__file__),'../rules.txt'),encoding='utf8') if l.startswith('# ')]
def ck(n,a,w=True):print(n,'ok' if a==w else ['FAIL',a,'want',w])
def key(s):return re.sub(r'^the ','',s.lower()).translate(str.maketrans('åäö','{|}'))
def az(x):return sorted(x,key=key)
TILES="l=>[...document.querySelectorAll('main.'+l+' .pgg')].map(g=>[g.querySelector('h3').textContent,[...g.querySelectorAll('.pti')].map(b=>[b.dataset.play,b.querySelector('b').textContent])])"
CATS="l=>[...document.querySelectorAll('main.'+l+' .cat:not(.pcat)')].map(c=>[c.querySelector('h3').textContent,c.querySelector('summary span').textContent,[...c.querySelectorAll('.g')].map(g=>[g.dataset.n,g.querySelector('.t').textContent])])"
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(w=390,**k):
        g=b.new_context(viewport={'width':w,'height':844},locale='sv-SE',**k).new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    pg=new();T={l:pg.evaluate(TILES,l) for l in('sv','en')};C={l:pg.evaluate(CATS,l) for l in('sv','en')}
    # tiles
    ck('tile groups sv',[g[0] for g in T['sv']],['Småspel','Patiens','Kortspel','Casinospel']);ck('tile groups en',[g[0] for g in T['en']],['Small games','Solitaire','Card games','Casino games'])
    ids=lambda l:[[t[0] for t in g[1]] for g in T[l]];ck('tiles same order in both',ids('sv'),ids('en'))
    al=[i for g in ids('sv') for i in g];ck('every tile once',[len(al),len(set(al))],[N,N])
    bad=[]
    for i in al:
        pg.locator('.sv .pti[data-play=%s]'%i).click();pg.wait_for_timeout(120)
        if not(pg.locator('#pv').is_visible() and pg.locator('#pv header b').inner_text()):bad.append(i)
        pg.click('#px');pg.wait_for_timeout(60)
    ck('every tile opens its game',bad,[])
    ck('tile count',[pg.locator('.%s .pcat summary span'%l).inner_text() for l in('sv','en')],[str(N)]*2)
    for n,t in T['sv']:x=[q[1] for q in t];ck('tiles A-Ö '+n,x,az(x))
    ck('solitaire',[q[0] for q in T['sv'][1][1]],[i for i in 'canfield freecell rovare golfpat klondike idioten pyramid skorpion spider tripeaks yukon'.split() if i in ids('sv')[1]])
    # every game that can be played has a tile. Card games have a button in their rules too
    J=''.join(open(f,encoding='utf8').read() for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../js/t8_*.js')));P=set(re.findall(r'\bPG\.(\w+)=',J))|set(re.findall(r"kbord\('(\w+)'",J))
    KB={l:pg.evaluate("l=>[...document.querySelectorAll('main.'+l+' .cat:not(.pcat)')].flatMap(c=>c.querySelector('h3').textContent.match(/^(Kortspel|Card games)$/)?[...c.querySelectorAll('.pbt')].map(b=>b.dataset.play):[])",l) for l in('sv','en')}
    ck('buttons same in both',KB['sv'],KB['en']);ck('every game is found',sorted(P-set(al)),[]);ck('card tiles have rules',sorted(KB['sv']),sorted([q[0] for q in T['sv'][2][1]]+[q[0] for q in T['sv'][1][1]]))
    for i in KB['sv']:pg.evaluate("i=>{document.querySelector('.sv .pbt[data-play='+i+']').closest('.g').open=true;document.querySelectorAll('.sv .cat').forEach(c=>c.open=true)}",i);pg.click('.sv .pbt[data-play=%s]'%i);pg.wait_for_timeout(80);ck('button opens '+i,pg.locator('#pv').is_visible(),True);pg.click('#px');pg.wait_for_timeout(60)
    pg.reload()
    # rules
    ck('categories sv',[c[0] for c in C['sv']],['Brädspel','Kortspel','Småspel','Casinospel']);ck('categories en',[c[0] for c in C['en']],['Board games','Card games','Small games','Casino games'])
    ids=lambda l:[[g[0] for g in c[2]] for c in C[l]];ck('rules same order in both',ids('sv'),ids('en'))
    al=[i for c in ids('sv') for i in c];ck('every game once',sorted(al),sorted(RULES));ck('category counts',[int(c[1]) for c in C['sv']],[len(c[2]) for c in C['sv']])
    for n,_,g in C['sv']:
        x=[q[1] for q in g]
        if n=='Kortspel':ck('Vändtia first',x.pop(0),'Vändtia')
        ck('rules A-Ö '+n,x,az(x))
    ck('small games: a rules page for each tile, and mahjong',len(C['sv'][2][2]),len(T['sv'][0][1])+1);ck('casino',[g[1] for g in C['sv'][3][2]],['Baccarat','Blackjack','Craps',"Poker: Texas hold'em",'Roulette','Sic Bo'])
    # search hides empty groups
    heads=lambda:[pg.locator('.sv .pgg h3:visible').all_inner_texts(),pg.locator('.sv .pti:visible b').all_inner_texts()]
    q=lambda s:pg.fill('.sv input[type=search]',s)
    q('roulette');ck('search one group',heads(),[['Casinospel'],['Roulette']])
    q('schack');ck('search small games',heads(),[['Småspel'],['Kinaschack','Luffarschack','Schack']]);pg.screenshot(path='/tmp/o_search.png')
    q('sandmask');ck('no tile, no headings',[heads(),pg.locator('.sv .pcat').is_visible()],[[[],[]],False])
    q('');ck('all back',[len(x) for x in heads()],[4,N])
    # the rules are folded: only headings. Searching unfolds them, and afterwards they fold again
    vis=lambda:[pg.locator('.sv .rl .cat>summary h3:visible').all_inner_texts(),pg.locator('.sv .rl .g:visible').count()];ck('rules are folded',vis(),[['Brädspel','Kortspel','Småspel','Casinospel'],0]);ck('rules come last',pg.evaluate("()=>document.querySelector('.sv .pcat').getBoundingClientRect().bottom<document.querySelector('.sv .rl').getBoundingClientRect().top"))
    q('agricola');ck('search unfolds',vis(),[['Brädspel'],1]);q('');ck('folded again',vis()[1],0);q('othello');ck('no empty Rules heading',pg.locator('.sv .rl h2').is_visible(),pg.locator('.sv .rl .g:visible').count()>0)
    q('');pg.locator('.sv .rl .cat>summary').nth(2).click();q('uno');q('');ck('an open group stays open',vis()[1],len(C['sv'][2][2]))
    # an open game in a moved category stays open when the language changes
    pg.locator('.sv .g[data-n="Chinese checkers"]>summary').click();pg.locator('[for=en]').click();ck('groups after switch',pg.locator('.en .rl .cat[open] h3').all_inner_texts(),['Small games']);ck('open after switch',pg.locator('.en .g[open] .t').all_inner_texts(),['Chinese checkers'])
    pg.locator('.en [data-play=chinese]').first.click();ck('tile opens',pg.locator('.pc h3').inner_text(),'Chinese checkers');pg.click('#px')
    # narrow phones, both languages
    for w in(320,390,430):
        g=new(w)
        for l in('en','sv'):
            g.locator('[for=%s]'%l).click();ck('%d %s fits'%(w,l),g.evaluate("()=>[document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('.pti')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).length]"),[True,0])
            if w==390:g.screenshot(path='/tmp/o_%s.png'%l,full_page=True)
    # without JavaScript: rules are there, the games are not
    g=new(java_script_enabled=False);[c.click() for c in g.locator('.en .rl .cat>summary').all()];ck('no JS',[g.locator('.en .g[data-n="%s"]'%n).is_visible() for n in('Backgammon','Kalaha','Chinese checkers')]+[g.locator('.en .pcat').is_visible()],[True,True,True,False])
    print('errors',err)

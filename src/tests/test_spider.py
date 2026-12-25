# Spider: screen, taps, drag, undo, stock, a whole game to the end, phones
import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20');bad=0
def eq(n,a,b):
    global bad
    if a!=b:bad+=1;print('FAIL',n,a,'want',b)
    else:print('ok',n)
FIT="()=>{let v=document.getElementById('pb').getBoundingClientRect();return [...document.querySelectorAll('#pb *,#pf *,#pm')].filter(e=>{let r=e.getBoundingClientRect();return r.width&&!e.closest('.kc .kf>*')&&(r.right>innerWidth+1||r.left<-1||e.closest('#pb')&&(r.bottom>v.bottom+2||r.top<v.top-2))}).slice(0,3).map(e=>e.className+' '+JSON.stringify(e.getBoundingClientRect()))}"
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(w=390,h=664):
        g=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion='reduce').new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    pg=new();S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').spider");op=lambda:pg.click('.sv .pti[data-play=spider]')
    def put(piles,n=1,**k):
        s=dict(p=piles+[[] for _ in range(19-len(piles))],mv=0,o=dict(n=n),h=[],e=0);s['p'][10:18]=k.get('f',[[] for _ in range(8)]);u={-x-1 if x<0 else x for a in s['p'] for x in a};s['p'][18]=[-c-1 for c in range(104) if c not in u];pg.evaluate("s=>localStorage.setItem('play',JSON.stringify({spider:s}))",s);pg.reload();op();pg.wait_for_timeout(250)
    at=lambda c:pg.evaluate("c=>{let r=document.querySelector('.kc[data-k=\"'+c+'\"]').getBoundingClientRect();return [r.x+9,r.y+6]}",c);tap=lambda c:(pg.mouse.click(*at(c)),pg.wait_for_timeout(60))
    eq('one button in the rules',pg.locator('.sv .g[data-n="Spider"] .pbt').count(),1);op();eq('setup',pg.locator('.pc h3').inner_text(),'Spindelharpan');pg.screenshot(path='/tmp/spider_setup.png');pg.click('#pgo');pg.wait_for_timeout(250);eq('one suit, easy',set(pg.evaluate("()=>[...document.querySelectorAll('.kt i')].map(e=>e.textContent)")),{'♠\ufe0e'});eq('104 cards',pg.locator('.kc').count(),104);pg.screenshot(path='/tmp/spider_start.png');eq('fits',pg.evaluate(FIT),[])
    D=[S()['p']]
    for _ in range(2):pg.click('#pn');pg.click('#pgo');pg.wait_for_timeout(120);D.append(S()['p'])
    eq('shuffled: three deals differ, and none is in order',[D[0]!=D[1],D[1]!=D[2],any(sorted(abs(c) for c in x[18])==list(range(55,105)) for x in D)],[True,True,False])
    s=S();c=pg.locator('.sl').nth(18).bounding_box();pg.mouse.click(c['x']+9,c['y']+9);pg.wait_for_timeout(60);eq('ten new cards',[len(S()['p'][18]),[len(a) for a in S()['p'][:10]]],[40,[7]*4+[6]*6]);pg.click('#ku');eq('undo a deal',S()['p'],s['p'])
    # rank r of suit s in pack k is k*52+s*13+r
    put([[12,11,10,9],[8],[26+7],[-7,40+13]],n=4);tap(8);eq('one suit first',S()['p'][:2],[[12,11,10,9,8],[]]);pg.click('#ku');tap(33);eq('mixed suits are allowed',S()['p'][1],[8,33]);tap(8);eq('but do not move together',S()['p'][1],[8,33]);pg.click('#ku');eq('undo',S()['p'][2],[33])
    put([[12,11,10,9],[8],[26+7],[-7,53]],n=4);pg.mouse.click(*[(lambda r:(r['x']+9,r['y']+9))(pg.locator('.sl').nth(18).bounding_box())][0]);pg.wait_for_timeout(60);eq('few cards left: a column may be empty',len(S()['p'][3]),3);put([[12,11,10,9],[8],[33],[-7,53],[1,14,27,40]]);n=len(S()['p'][18]);pg.mouse.click(*[(lambda r:(r['x']+9,r['y']+9))(pg.locator('.sl').nth(18).bounding_box())][0]);pg.wait_for_timeout(60);eq('no column may be empty',[pg.locator('#pm').inner_text(),len(S()['p'][18])],['Lägg först ett kort i varje tom kolumn',n])
    # a finished suit goes away, and the card below is turned up
    put([[-20]+list(range(12,0,-1)),[0],[53]],n=1);tap(0);eq('a whole suit is put away',[len(S()['p'][10]),S()['p'][0]],[13,[19]]);pg.wait_for_timeout(200);pg.screenshot(path='/tmp/spider_suit.png');pg.click('#ku');eq('undo it',[len(S()['p'][10]),len(S()['p'][0])],[0,13])
    # drag
    put([[12,11,10,9],[8,7],[33]],n=4);x,y=at(8);x2,y2=at(9);pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x2,y2+20,steps=6);pg.screenshot(path='/tmp/spider_drag.png');pg.mouse.up();eq('drag two',S()['p'][0],[12,11,10,9,8,7])
    # last suit: the game is won
    f=[[q*13+r for r in range(12,-1,-1)] for q in range(1,8)]+[[]];put([list(range(12,0,-1)),[0]],n=4,f=f);tap(0);pg.wait_for_timeout(700);eq('won',[pg.locator('.pc h3').inner_text(),S()],['Du klarade den!',None]);pg.click('#pno');pg.click('#px')
    # hints and taps on several phones, both languages
    for w,h in((320,568),(375,553),(390,664),(430,840),(844,390)):
        pg=new(w,h);F=[]
        for n in(1,4) if w%2 else (2,4) if w!=390 else (1,):
            pg.evaluate("()=>localStorage.removeItem('play')");pg.reload();op();pg.click('[data-c=n] [data-i="%d"]'%(0 if n==1 else 1 if n==2 else 2));pg.click('#pgo');pg.wait_for_timeout(120)
            for i in range(70):
                pg.click('#kh')
                if not pg.locator('.hi').count():break
                e=pg.evaluate("()=>{let e=[...document.querySelectorAll('.hi')].sort((a,b)=>a.getBoundingClientRect().y-b.getBoundingClientRect().y)[0],r=e.getBoundingClientRect();return [r.x+8,r.y+5]}");pg.mouse.click(*e)
                pg.wait_for_timeout(4)
                if i%20==0:F+=pg.evaluate(FIT)
            pg.wait_for_timeout(200);s=S()
            if s:eq('moves were made %d'%n,s['mv']>20,True);eq('no cards lost',sorted(-x-1 if x<0 else x for a in s['p'] for x in a),list(range(104)))
            pg.screenshot(path='/tmp/spider_%dx%d_%d.png'%(w,h,n));
            if pg.locator('#pno').count():pg.click('#pno')
            pg.click('#px')
        eq('fits %dx%d'%(w,h),F[:2],[])
    pg.click('[for=en]');pg.click('.en .pti[data-play=spider]');eq('English',pg.locator('#pv header b').inner_text(),'Spider');eq('page errors',err,[])
print('spider problems',bad);raise SystemExit(1 if bad else 0)

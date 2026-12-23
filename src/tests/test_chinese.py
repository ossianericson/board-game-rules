import os,random
from playwright.sync_api import sync_playwright
random.seed(3)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def ck(n,got,want=True):
    global bad
    if got!=want:bad+=1
    print(n,'ok' if got==want else ['FAIL',got,'want',want])
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(w=390,h=664,rm='reduce'):
        c=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=rm);g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    S=lambda g:g.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').chinese")
    def op(g,n,seats,lang='sv'):
        g.click('.%s [data-play=chinese]'%lang);g.wait_for_selector('#pgo');g.click('[data-c=n] [data-i="%d"]'%[2,3,4,6].index(n))
        for i,k in enumerate(seats):g.click('[data-c=p%d] [data-i="%d"]'%(i,'hln'.index(k)))
    # screen position of hole i, and the size of one hole
    POS="i=>{let v=document.getElementById('hx'),m=v.getScreenCTM(),c=v.querySelectorAll('#hxg>circle')[i];return[m.e+m.a*c.cx.baseVal.value,m.f+m.d*c.cy.baseVal.value,m.a*20]}"
    pos=lambda g,i:g.evaluate(POS,i)
    own=lambda g:g.evaluate("()=>[...document.querySelectorAll('#hx [data-i]')].filter(e=>/din pj/.test(e.getAttribute('aria-label'))).map(e=>+e.dataset.i)")
    dots=lambda g:g.evaluate("()=>[...document.querySelectorAll('#hx [data-i]')].filter(e=>/till/.test(e.getAttribute('aria-label'))).map(e=>+e.dataset.i)")
    def tap(g,i,dx=0,dy=0):
        x,y,_=pos(g,i);g.touchscreen.tap(x+dx,y+dy)
    def fits(g,n):
        o=g.evaluate("()=>{let v=document.getElementById('pb').getBoundingClientRect(),o=[...document.querySelectorAll('#hxg>circle,#pf *')].filter(e=>{let r=e.getBoundingClientRect(),f=e.closest('#pf');return r.width&&(r.right>innerWidth+.5||r.left<-.5||(f?r.bottom>innerHeight+.5:r.bottom>v.bottom+1||r.top<v.top-1))});return o.slice(0,3).map(e=>e.outerHTML.slice(0,80))}")
        ck('fits '+n+' (%.1f px per hole)'%pos(g,60)[2],o,[])
    # person against person: play a whole game by tapping, using dots only
    pg=new();op(pg,2,'hh');pg.fill('[data-n="0"]','<b>Lisa');pg.fill('[data-n="1"]','Bo');pg.screenshot(path='/tmp/c_setup.png');pg.click('#pgo');pg.wait_for_timeout(50)
    fits(pg,'390');ck('names escaped',pg.locator('#hs small').first.inner_text(),'<b>Lisa');s=S(pg);ck('20 pieces',sum(1 for x in s['b'] if x),20)
    # taps that are off by a third of a hole still hit, all dots, every direction
    miss=0;tried=0;w=pos(pg,60)[2]
    for f in own(pg):
        tap(pg,f);D=dots(pg)
        if not D:continue
        for t in D:
            for dx,dy in((.4,0),(-.4,0),(0,.4),(0,-.4)):
                tried+=1;b0=S(pg);tap(pg,t,dx*w,dy*w);pg.wait_for_timeout(75);s=S(pg);miss+=s['h'][-1:]==b0['h'][-1:] or s['b'][t]==0;pg.click('#hu');pg.wait_for_timeout(10);miss+=S(pg)['b']!=b0['b'];tap(pg,f)
        tap(pg,f)
    ck('off-centre taps %d'%tried,miss,0)
    # nothing else is possible: tap every hole without a dot
    f=[i for i in own(pg) if (tap(pg,i),bool(dots(pg)),tap(pg,i) if dots(pg) else 0)[1]][0];b0=S(pg)['b']
    for i in range(121):
        if not dots(pg):tap(pg,f)
        if i in dots(pg) or i in own(pg):continue
        tap(pg,i)
    ck('illegal taps change nothing',S(pg)['b'],b0)
    # slide the finger: the ring and the magnifier follow, the move happens on release
    if not dots(pg):tap(pg,f)
    D=dots(pg);x,y,_=pos(pg,60);ev="([t,x,y])=>document.getElementById('hx').dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true}))"
    pg.evaluate("Element.prototype.setPointerCapture=()=>{}");pg.evaluate(ev,['pointerdown',x,y]);x,y,_=pos(pg,D[0]);pg.evaluate(ev,['pointermove',x+5,y+4]);pg.wait_for_timeout(260);pg.evaluate(ev,['pointermove',x+4,y+4]);ck('magnifier',pg.locator('#hx3 clipPath').count(),1);pg.screenshot(path='/tmp/c_loupe.png');ck('not moved yet',S(pg)['b'],b0);pg.evaluate(ev,['pointerup',x+4,y+4]);pg.wait_for_timeout(80);ck('moved on release',S(pg)['b'][D[0]]>0)
    n=0
    while n<6:
        o=own(pg);f=random.choice(o);tap(pg,f);D=dots(pg)
        if D:tap(pg,random.choice(D));pg.wait_for_timeout(80);n+=1
    before=S(pg);pg.click('#px');pg.reload();pg.click('.sv [data-play=chinese]');pg.wait_for_timeout(60);ck('saved',S(pg)==before and len(own(pg))==10)
    tap(pg,[f for f in own(pg)][0]);pg.screenshot(path='/tmp/c_two.png')
    for _ in range(len(before['h'])):pg.click('#hu')
    ck('undo to the start',sum(S(pg)['b'][:10])==20 and pg.locator('#hu').is_disabled())
    # win although a piece is left behind
    def rig(g,st):
        g.evaluate("s=>localStorage.setItem('play',JSON.stringify({chinese:s}))",st);g.reload();g.click('.sv [data-play=chinese]');g.wait_for_timeout(60)
    P2=[{'n':'Lisa','c':'red'},{'n':'Bo','c':'blue'}];B=[1]*9+[0]+[0]*111;B[4]=2;B[17]=1;B[60]=1
    for i in range(112,121):B[i]=2
    B[112]=0;B[70]=2;B[71]=2
    rig(pg,dict(b=B,P=P2,t=0,h=[],e=0));tap(pg,17);ck('last free hole offered',9 in dots(pg))
    tap(pg,9);pg.wait_for_selector('#pag',timeout=4000);r=pg.locator('.pc').inner_text().replace('\n',' ');print('win:',r);ck('winner','Lisa vinner!' in r and 'stod kvar' in r);pg.screenshot(path='/tmp/c_win.png');ck('finished game is not saved',S(pg),None);pg.click('#pag');pg.wait_for_timeout(60);ck('again',len(S(pg)['b']),121)
    # keyboard
    pg.click('#px');rig(pg,dict(b=B,P=P2,t=0,h=[],e=0));pg.evaluate("()=>document.querySelector('#hx [data-i=\"17\"]').focus()");pg.keyboard.press('Enter');ck('keyboard',len(dots(pg))>0)
    # all sizes and player counts; whole games by computers only; one person against five
    for wd,h in((375,548),(320,450),(430,740),(664,330)):
        g=new(wd,h)
        for k,n in enumerate((2,4,6)):
            op(g,n,'h'+'n'*(n-1)) if k==0 else (g.click('#pn'),g.click('[data-c=n] [data-i="%d"]'%[2,3,4,6].index(n)));g.click('#pgo');g.wait_for_timeout(50);fits(g,'%dx%d, %d players'%(wd,h,n));g.screenshot(path='/tmp/c_%d_%d.png'%(wd,n))
        g.context.close()
    for n,seats in((3,'nln'),(4,'lnln'),(6,'nlnlnl')):
        g=new();op(g,n,seats);ck('no name boxes',g.locator('#pv input').count(),0);g.click('#pgo');g.wait_for_timeout(6000);g.screenshot(path='/tmp/c_cpu%d.png'%n);ck('undo off without people',g.locator('#hu').is_disabled());g.wait_for_selector('#pag',timeout=200000);print(n,'computers:',g.locator('.pc').inner_text().replace('\n',' '));g.context.close()
    g=new(rm='no-preference');op(g,6,'hnlnln');g.screenshot(path='/tmp/c_setup6.png',full_page=True);g.click('#pgo');k=0
    while k<8:
        g.wait_for_function("()=>document.querySelectorAll('#hx [data-i]').length>0",timeout=20000);o=own(g);random.shuffle(o)
        for f in o:
            tap(g,f);D=dots(g)
            if D:break
        tap(g,min(D));k+=1;g.wait_for_timeout(400)
        if k==4:
            hn=len(S(g)['h']);g.click('#hu');g.wait_for_timeout(1500);s=S(g);ck('undo while the computer thinks',s['t']==0 and len(s['h'])<hn and len(own(g))==10)
        if k==6:g.click('#px');g.reload();g.click('.sv [data-play=chinese]')
    g.wait_for_function("()=>document.querySelectorAll('#hx [data-i]').length>0",timeout=20000);g.screenshot(path='/tmp/c_six.png')
    # rules, search, English
    pg.click('#px');pg.locator('.sv input[type=search]').fill('stjärnhalma');ck('search',pg.locator('.sv .pti:visible b').all_inner_texts(),['Kinaschack']);pg.fill('.sv input[type=search]','')
    for l,nm in(('en','Chinese checkers'),('sv','Kinaschack')):
        pg.locator('[for=%s]'%l).click();q=pg.locator('.%s .g[data-n="Chinese checkers"]'%l);ck('name '+l,q.locator('.t').inner_text(),nm);q.evaluate("e=>{e.open=true;e.querySelectorAll('.s')[1].open=true}");q.screenshot(path='/tmp/c_rules_%s.png'%l);ck('sections '+l,q.locator('.s').count(),7);q.locator('.pbt').click();ck('opens from the rules '+l,pg.locator('#pv').is_visible());print(pg.locator('#pm').inner_text());pg.click('#px')
    ck('errors',err,[])
raise SystemExit(1 if bad else 0)

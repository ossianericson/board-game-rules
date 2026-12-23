import os,json,random
from playwright.sync_api import sync_playwright
random.seed(7)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(w=390,h=760,**k):
        c=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion='reduce',**k);g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    pg=new();S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').blackjack")
    def fits(n):
        o=pg.evaluate("()=>{let W=innerWidth,v=document.getElementById('pb').getBoundingClientRect(),t=document.getElementById('jt'),o=[...document.querySelectorAll('#pb *,#pf *')].filter(e=>{let r=e.getBoundingClientRect(),f=e.closest('#pf');return r.width&&(r.right>W+1||r.left<-1||f&&r.bottom>innerHeight+1||e.closest('.jh')&&!e.closest('.gc')&&r.right>e.closest('.jh').getBoundingClientRect().right+3)}).slice(0,3).map(e=>e.tagName+'.'+e.className);document.querySelectorAll('.jn b').forEach(e=>{if(e.getBoundingClientRect().width<12)o.push('name hidden')});if(t.scrollHeight>t.clientHeight+1)o.push('scrolls '+t.scrollHeight+'>'+t.clientHeight);return o}");print(n,'fits' if not o else ['FAIL',o])
    def op(*ch):
        pg.click('.sv [data-play=blackjack]');pg.wait_for_selector('#pgo')
        for k,i in ch:pg.click('[data-c="%s"] [data-i="%d"]'%(k,i))
    # put a chosen round on the table: cards are given in dealing order
    def rig(P,cards,chips=1000,bet=50,R=0,r=1):
        cols=['red','blue','green','yellow'];s=dict(P=[{'n':n,'c':cols[i]} for i,n in enumerate(P)],S=1000,R=R,r=r,e=0,f='bet',ch=[chips]*len(P),bet=[bet]*len(P),sh=[1]*100+cards[::-1],D=[],H=[],t=0)
        pg.evaluate("s=>{let p=JSON.parse(localStorage.getItem('play')||'{}');p.blackjack=s;localStorage.setItem('play',JSON.stringify(p))}",s);pg.reload();pg.click('.sv [data-play=blackjack]');pg.wait_for_timeout(60)
    def act(a):pg.wait_for_selector('[data-a="%s"]:not([disabled])'%a,timeout=6000);pg.click('[data-a="%s"]'%a)
    def done():pg.wait_for_selector('#jn,#je',timeout=20000);return pg.locator('#pm').inner_text()
    # rules: both languages, search, button from the rules
    for l in('en','sv'):
        pg.locator('[for=%s]'%l).click();g=pg.locator('.%s .g[data-n=Blackjack]'%l);g.locator('>summary').click();print(l,g.locator('.s').count(),'sections',g.locator('.pbt').inner_text());g.locator('>summary').click()
    pg.fill('.sv input[type=search]','tjugoett');print('search',pg.locator('.sv .pti:visible b').all_inner_texts());pg.fill('.sv input[type=search]','')
    # start panel and bets
    op(('n',0));pg.screenshot(path='/tmp/j_setup.png');pg.click('#pgo');fits('bets 1')
    pg.click('[data-b="0"][data-d="1"]');print('bet up',S()['bet']);[pg.click('[data-b="0"][data-d="-1"]') for _ in range(6)];print('sits out',S()['bet'],'deal off',pg.locator('#jg').is_disabled());pg.click('#px')
    # win on double
    rig(['Anna'],[4,9,5,6,9]);pg.click('#jg');pg.wait_for_timeout(80);fits('play 1');pg.screenshot(path='/tmp/j_one.png');act('d');print('double',done(),S()['ch'],'want [1100]')
    # blackjack pays 3:2 with no buttons to press
    rig(['Anna'],[0,9,12,6]);pg.click('#jg');print('blackjack',done(),S()['ch'],'want [1075]')
    # dealer blackjack
    rig(['Anna'],[9,0,8,12]);pg.click('#jg');print('dealer bj',done(),S()['ch'],'want [950]')
    # split to four, close in the middle, go on
    rig(['Anna'],[7,9,20,6,33,46,3,4]);pg.click('#jg');act('p');pg.wait_for_timeout(60);pg.click('#px');pg.reload();pg.click('.sv [data-play=blackjack]');act('p');pg.wait_for_timeout(60);print('hands',len(S()['H']));act('s');pg.wait_for_timeout(100);act('s');pg.wait_for_timeout(100);act('p');pg.wait_for_timeout(60);print('hands',len(S()['H']),S()['ch'],'no more split',pg.locator('[data-a=p]').is_disabled());fits('split 4');pg.screenshot(path='/tmp/j_split.png')
    for _ in range(2):act('s')
    print('split result',done().replace('\n',' '));fits('split 4 result')
    # double tap must not play for the next person
    rig(['Anna','Bo'],[9,8,9,7,9,8]);pg.click('#jg');pg.wait_for_selector('[data-a=s]:not([disabled])');pg.evaluate("()=>{for(let i=0;i<5;i++)document.querySelector('[data-a=s]').click()}");pg.wait_for_timeout(100);print('double tap',[h.get('x',0) for h in S()['H']],'want [1, 0]')
    # names are escaped
    rig(['<img src=x>','Bo'],[9,8,9,7,9,8]);print('escaped',pg.locator('#jt img').count()==0)
    # four players, splits everywhere, phone sizes
    for w,h in((390,760),(375,553),(320,568)):
        pg.set_viewport_size({'width':w,'height':h});rig(['Alexander','Bo','Cecilia','Didrik'],[7,7,7,7,9,20,20,20,20,6]+[7,20,33]*8);fits('bets 4 %d'%w);pg.screenshot(path='/tmp/j_bets%d.png'%w);pg.click('#jg');n=0
        while not pg.locator('#jn').count() and n<200:
            n+=1
            if pg.locator('[data-a=p]:not([disabled])').count():act('p')
            elif pg.locator('[data-a=s]:not([disabled])').count():
                if n>=0 and len(S()['H'])>9 and not os.environ.get('x%d'%w):os.environ['x%d'%w]='1';print('turn in view',pg.evaluate("()=>{let v=document.getElementById('pb').getBoundingClientRect(),c=document.querySelector('.jh.cu').getBoundingClientRect();return c.top>=v.top&&c.bottom<=v.bottom+1}"),pg.evaluate("()=>{let t=document.getElementById('jt');return[t.scrollHeight,t.clientHeight]}"));pg.screenshot(path='/tmp/j_busy%d.png'%w)
                act('s')
            pg.wait_for_timeout(60)
        pg.screenshot(path='/tmp/j_res%d.png'%w)
        # the usual case, no splits, must fit without scrolling
        rig(['Alexander','Bo','Cecilia','Didrik'],[9,5,8,4,9,20,3,12,20,6]);pg.click('#jg');pg.wait_for_selector('[data-a=s]:not([disabled])');fits('plain 4 %d'%w);pg.screenshot(path='/tmp/j_plain%d.png'%w)
        while not pg.locator('#jn').count():
            if pg.locator('[data-a=s]:not([disabled])').count():act('s')
            pg.wait_for_timeout(60)
        fits('plain result %d'%w)
    pg.set_viewport_size({'width':390,'height':760})
    # last round and result
    rig(['Anna','Bo'],[9,9,8,9,6,7],R=10,r=10);pg.click('#jg');act('s');act('s');print('last',done());fits('result 2');pg.screenshot(path='/tmp/j_res2.png');pg.click('#je');print('end',pg.locator('.pc').inner_text().replace('\n',' '),'saved',S());pg.screenshot(path='/tmp/j_end.png');pg.click('#pno');pg.click('#je');pg.wait_for_timeout(50);print('again',S()['r'],S()['ch'])
    # out of chips
    rig(['Anna'],[9,9,6,12],chips=50);pg.click('#jg');act('s');done();print('broke',pg.locator('#pf').inner_text());pg.click('#je');print(pg.locator('.pc h3').inner_text());pg.click('#px')
    # random play, chips always add up, no limit, then end by hand
    pg.evaluate("()=>localStorage.removeItem('play')");pg.reload();op(('n',2),('r',2));pg.click('#pgo');n=0;R=0
    while R<6 and n<900:
        n+=1;s=S();k=pg.locator('#pf button:not([disabled])')
        if s and s['f']!='done':assert all(c>=0 for c in s['ch'])
        if s and s['f']=='done' and s['r']>R:
            R=s['r'];assert all(c%5==0 for c in s['ch']);fits('random %d'%R)
        if pg.locator('#jg').count():pg.click('#jg')
        elif pg.locator('#jn').count():pg.click('#jn')
        elif k.count():k.nth(random.randrange(k.count())).click()
        pg.wait_for_timeout(60)
    while not pg.locator('#je').count():
        for q in('#jn','[data-a=s]:not([disabled])'):
            if pg.locator(q).count():pg.click(q)
        pg.wait_for_timeout(60)
    pg.click('#je');print('ended',pg.locator('.pc').inner_text().replace('\n',' '));pg.click('#px')
    # English
    pg.locator('[for=en]').click();pg.click('.en [data-play=blackjack]');print(pg.locator('.pc').inner_text().replace('\n',' ')[:150]);pg.click('#pgo');pg.click('#jg');pg.wait_for_selector('.jb,#jn');t=pg.locator('#pv').inner_text();print('English',not any(x in t for x in('Banken','insats','Satsa','kort')))
    print('errors',err)

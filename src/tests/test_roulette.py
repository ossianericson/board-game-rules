import os,random
from playwright.sync_api import sync_playwright
random.seed(5)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
def ck(n,a,b=True):print(n,'ok' if a==b else ['FAIL',a,'want',b])
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(w=390,h=760,rm='reduce'):
        c=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=rm);g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    pg=new();S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').roulette")
    def fits(n):
        o=pg.evaluate("()=>{let W=innerWidth,o=[...document.querySelectorAll('#pb *,#pf *')].filter(e=>{let r=e.getBoundingClientRect(),f=e.closest('#pf');return r.width&&!e.closest('svg')&&(r.right>W+1||r.left<-1||f&&r.bottom>innerHeight+1)}).slice(0,3).map(e=>e.tagName+'.'+e.className);document.querySelectorAll('.rou-t b,.rou-l b').forEach(e=>{if(e.getBoundingClientRect().width<12&&!e.classList.contains('dot'))o.push('hidden '+e.textContent)});document.querySelectorAll('.rou-b button,.rou-m button,.rou-v button,.rou-f button').forEach(e=>{if(!e.querySelector('em')&&e.scrollWidth>e.clientWidth+1)o.push('clipped '+e.textContent)});let P=document.querySelector('#pb').getBoundingClientRect(),R=document.querySelector('#rou');if(R.scrollHeight>P.height+1)o.push('too tall '+R.scrollHeight+'>'+P.height);return o}");print(n,'fits' if not o else ['FAIL',o])
    def rig(P,g=None,**k):
        n=len(P);cols=['red','blue','black','white'];s=dict(P=[{'n':x,'c':cols[i]} for i,x in enumerate(P)],S=1000,R=0,r=1,e=0,f='bet',a=0,n=None,ch=[1000]*n,b=[{} for _ in P],h=[[] for _ in P],l=[None]*n,w=[],hi=[]);s.update(k);g=g or pg
        g.evaluate("s=>{let p=JSON.parse(localStorage.getItem('play')||'{}');p.roulette=s;localStorage.setItem('play',JSON.stringify(p))}",s);g.reload();g.click('.sv [data-play=roulette]');g.wait_for_timeout(60)
    def tap(x,y):
        pg.evaluate("y=>{let n=document.querySelector('.rou-n').getBoundingClientRect(),s=document.querySelector('.rou-s');s.scrollTop+=n.top+y/13*n.height-s.getBoundingClientRect().top-s.clientHeight/2}",y)
        r=pg.locator('.rou-n').bounding_box();pg.mouse.click(r['x']+x/3*r['width'],r['y']+y/13*r['height'])
    def done():pg.wait_for_selector('#re',timeout=12000);return pg.locator('#pm').inner_text().replace('\n',' ')
    for l in('en','sv'):
        pg.locator('[for=%s]'%l).click();g=pg.locator('.%s .g[data-n=Roulette]'%l);g.locator('>summary').click();print(l,g.locator('.s').count(),'sections',g.locator('.pbt').inner_text());g.evaluate("e=>e.querySelectorAll('.s').forEach(d=>d.open=true)");g.screenshot(path='/tmp/r_rules_%s.png'%l)
        g.locator('.w>summary').click();pg.wait_for_timeout(200);print('tools',pg.locator('#pk .mt').inner_text().replace('\n',' '));pg.click('#pk #spin');pg.wait_for_timeout(800);print(pg.locator('#pk .res').inner_text());g.locator('.w>summary').click();pg.wait_for_timeout(100);g.locator('>summary').click()
    pg.fill('.sv input[type=search]','snurra');print('search',pg.locator('.sv .pti:visible b').all_inner_texts());pg.fill('.sv input[type=search]','')
    pg.click('.sv [data-play=roulette]');pg.wait_for_selector('#pgo');pg.screenshot(path='/tmp/r_setup.png');pg.click('#pgo');fits('one player');ck('spin off',pg.locator('#rg').is_disabled())
    # a tap lands on the right bet, for every bet on the table
    for m in(1,2,3,4,6):
        pg.click('[data-m="%d"]'%m);bad=[]
        # places written out here on purpose, not taken from the app
        W=[]
        if m==1:W=[('s0',1.5,.5)]+[('s%d'%n,(n-1)%3+.5,(n+2)//3+.5) for n in range(1,37)]
        if m==2:W=[('p0-%d'%n,n-.5,1) for n in(1,2,3)]+[('p%d-%d'%(n,n+1),(n-1)%3+1,(n+2)//3+.5) for n in range(1,37) if n%3]+[('p%d-%d'%(n,n+3),(n-1)%3+.5,(n+2)//3+1) for n in range(1,34)]
        if m==3:W=[('z1',1,.6),('z2',2,.6)]+[('t%d'%n,1.4,(n+2)//3+.5) for n in range(1,37,3)]
        if m==4:W=[('f',.5,.6)]+[('c%d'%n,(n-1)%3+1.1,(n+2)//3+1.1) for n in range(1,34) if n%3]
        if m==6:W=[('l%d'%n,1.4,(n+2)//3+1.1) for n in range(1,34,3)]
        for k,x,y in W:
            tap(x,y);got=list(S()['b'][0])
            if got!=[k]:bad.append((k,got))
            pg.click('#rc')
        ck('taps, %d numbers, %d places'%(m,len(W)),bad,[])
    pg.click('[data-m="1"]')
    for k in('low','even','red','black','odd','high','d1','d2','d3','k1','k2','k3'):pg.click('.rou-b [data-k="%s"]'%k)
    ck('outside bets',len(S()['b'][0]),12);ck('chips left',S()['ch'],[880]);pg.click('#ru');ck('undo',S()['ch'],[890]);pg.click('#rc');ck('clear',[S()['ch'],S()['b']],[[1000],[{}]])
    pg.locator('[data-n="17"]').focus();pg.keyboard.press('Enter');ck('keyboard',S()['b'],[{'s17':10}]);pg.click('#px')
    # known results
    def play(n,bets,P=('Anna',),**k):
        rig(P,f='spin',n=n,b=bets,ch=[1000-sum(x.values()) for x in bets],**k);return done()
    print(play(17,[{'s17':10,'red':50,'black':20,'d2':10}]));ck('17',S()['ch'],[1000-90+360+40+30]);fits('result 1');pg.screenshot(path='/tmp/r_win.png');pg.reload();pg.click('.sv [data-play=roulette]');pg.wait_for_timeout(60);ck('paid once',S()['ch'],[1340])
    pg.click('#rn');pg.click('#rs');ck('same again',[S()['b'],S()['ch']],[[{'s17':10,'red':50,'black':20,'d2':10}],[1250]]);pg.click('#ru');ck('undo same again',S()['ch'],[1340])
    print(play(0,[{'red':50,'even':50,'low':50,'d1':50,'k1':50,'p0-2':10,'f':10}]));ck('zero',S()['ch'],[730+180+90])
    # leaving during the spin gives the same number
    rig(['Anna']);pg.click('.rou-b [data-k=red]');pg.click('#rg');n=S()['n'];pg.click('#px');pg.reload();pg.click('.sv [data-play=roulette]');done();ck('same number after leaving',S()['n'],n)
    # full animation: the ball ends in the pocket under the drawn number
    g2=new(rm='no-preference')
    for n in(0,17,26,32,5):
        rig(['Anna'],g2,f='spin',n=n,b=[{'red':10}],ch=[990]);
        if n==0:
            for t in range(4):g2.wait_for_timeout(1500);g2.screenshot(path='/tmp/r_spin%d.png'%t)
        else:g2.click('.rou-w')
        g2.wait_for_selector('#re',timeout=12000)
        ck('ball at %d'%n,g2.evaluate("()=>{let o=document.querySelector('#rou-o').getBoundingClientRect(),x=o.left+o.width/2,y=o.top+o.height/2,b=null,z=1e9,c=document.querySelector('.rou-w svg').getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2,A=(x,y)=>Math.atan2(y-cy,x-cx);document.querySelectorAll('#rou-r text').forEach(t=>{let r=t.getBoundingClientRect(),d=Math.abs(A(r.left+r.width/2,r.top+r.height/2)-A(x,y));d=Math.min(d,Math.PI*2-d);if(d<z){z=d;b=+t.textContent}});return b}"),n)
    g2.click('#px');g2.close()
    # one place shared by four, names escaped, all phone sizes
    for w,h in((390,760),(375,553),(320,568)):
        pg.set_viewport_size({'width':w,'height':h});rig(['Alexander','<img src=x>','Cecilia','Didrik']);ck('escaped',pg.locator('#rou img').count(),0)
        for i in range(4):
            pg.click('[data-p="%d"]'%i);tap(1.5,6.5);pg.click('.rou-b [data-k=red]');pg.click('[data-m="4"]');tap(1+i%2,3+i);pg.click('[data-v="100"]');pg.click('.rou-b [data-k=d2]');pg.click('[data-m="1"]');pg.click('[data-v="10"]')
        fits('table 4 %d'%w);pg.evaluate("()=>document.querySelector('.rou-s').scrollTop=0");pg.screenshot(path='/tmp/r_table%d.png'%w);pg.click('#rg');pg.wait_for_timeout(100);fits('wheel 4 %d'%w);pg.screenshot(path='/tmp/r_wheel%d.png'%w);print(done());fits('result 4 %d'%w);pg.screenshot(path='/tmp/r_res%d.png'%w)
    pg.set_viewport_size({'width':390,'height':760})
    # a double tap on Spin does nothing more
    rig(['Anna','Bo']);pg.click('.rou-b [data-k=red]');pg.evaluate("()=>{let b=document.querySelector('#rg');b.click();b.click()}");done();ck('double tap',[S()['r'],len(S()['hi'])],[1,1])
    # out of chips: the turn passes on, all out ends the game
    rig(['Anna','Bo'],f='spin',n=2,b=[{'red':1000},{'black':10}],ch=[0,990]);done();pg.click('#rn');ck('next with chips',[S()['a'],pg.locator('[data-p="0"]').is_disabled()],[1,True])
    rig(['Anna'],f='spin',n=2,b=[{'red':1000}],ch=[0]);done();ck('broke',pg.locator('#rn').count(),0);pg.click('#re');print(pg.locator('.pc').inner_text().replace('\n',' '),'saved',S());pg.screenshot(path='/tmp/r_end.png');pg.click('#pno');pg.click('#re');pg.wait_for_timeout(50);ck('again',[S()['r'],S()['ch']],[1,[1000]])
    rig(['Anna','Bo'],R=10,r=10,f='spin',n=2,b=[{'red':10},{'black':10}],ch=[990,990]);done();pg.click('#re');print(pg.locator('.pc').inner_text().replace('\n',' '));pg.click('#px')
    # large sums
    rig(['Anna'],ch=[1234560]);fits('large');pg.click('[data-v="100000"]');pg.click('.rou-b [data-k=red]');pg.screenshot(path='/tmp/r_large.png');pg.click('#px')
    # random play: no chips appear or vanish
    rig(['A','B','C']);r=0
    while r<25:
        s=S();
        if s['f']=='bet':
            for i in range(3):
                q=pg.locator('[data-p="%d"]'%i)
                if q.is_disabled():continue
                q.click();pg.click('[data-m="%d"]'%random.choice([1,2,3,4,6]))
                for _ in range(random.randrange(5)):
                    k=pg.locator('.rou-v button:not([disabled])')
                    if k.count():k.nth(random.randrange(k.count())).click()
                    if random.random()<.5:tap(random.random()*3,random.random()*13)
                    else:pg.locator('.rou-b [data-k]').nth(random.randrange(12)).click()
            s=S();T=[c+sum(x.values()) for c,x in zip(s['ch'],s['b'])]
            if pg.locator('#rg').is_disabled():continue
            pg.click('#rg');done();s=S();r+=1
            assert all(c>=0 and c%10==0 for c in s['ch']),s
            assert [t-w['i']+w['o'] for t,w in zip(T,s['w'])]==s['ch'],s
        elif pg.locator('#rn').count():pg.click('#rn')
        else:break
    print('random rounds',r,S()['ch']);pg.click('#px')
    pg.locator('[for=en]').click();pg.evaluate("()=>localStorage.removeItem('play')");pg.reload();pg.click('.en [data-play=roulette]');pg.click('#pgo');fits('English');pg.click('.rou-b [data-k=red]');t=pg.locator('#pv').inner_text();pg.click('#rg');done();t+=pg.locator('#pv').inner_text();ck('English',[x for x in('Runda','Satsa','satsat','Snurra','Rött','Jämnt','Ångra','runda') if x in t],[])
    print('errors',err)

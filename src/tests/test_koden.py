# Code breaker on screen: filling in, answers, whole games, leaving, language, sizes
import os,json,random
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def eq(n,a,b):
    global bad
    if a!=b:bad+=1;print('FAIL',n,a,'want',b)
    else:print('ok',n)
FIT="()=>{let f=document.querySelector('#pf').getBoundingClientRect(),m=document.querySelector('#pm').getBoundingClientRect(),o=[];document.querySelectorAll('.kn-r>*,#pf button').forEach(e=>{let r=e.getBoundingClientRect(),q=e.closest('#pf');if(r.width&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||!q&&(r.bottom>f.top+1||r.top<m.bottom-1)))o.push([e.className,r.left,r.top,r.right,r.bottom])});return o.slice(0,3)}"
random.seed(3)
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664):
        g=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion='reduce').new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').koden||null")
    def op(l='sv'):pg.click('.%s .pti[data-play=koden]'%l);pg.wait_for_timeout(30)
    def start(**k):
        if not pg.locator('#pgo').count():pg.click('#pn')
        for a,i in k.items():pg.click('[data-c=%s] [data-i="%d"]'%(a,i))
        pg.click('#pgo');pg.wait_for_timeout(20)
    def g(c):[pg.click('.kn-k [data-y="%d"]'%i) for i in c];pg.click('#kn-g');pg.wait_for_timeout(15)
    def put(k,H=(),**x):pg.evaluate("z=>localStorage.setItem('play',JSON.stringify({koden:z}))",dict(ver=1,x=dict(dict(n=len(k),k=6,rep=1,hint=0),**x),k=k,H=list(H),c=[None]*len(k),e=0));pg.reload();op()
    pg=ctx()
    for l in('en','sv'):pg.locator('[for=%s]'%l).click();eq('button in the rules '+l,pg.locator('.%s .g[data-n="Code breaker"] .pbt[data-play=koden]'%l).count(),1)
    op();start(n=0,k=0,r=0,h=0);eq('ten rows, six symbols',(pg.locator('.kn-r').count(),pg.locator('.kn-k button').count()),(10,6));eq('fits start',pg.evaluate(FIT),[])
    put([0,0,1,2]);eq('cannot guess yet',pg.locator('#kn-g').is_disabled(),True);g([0,1,0,3]);eq('answer',pg.locator('.kn-r').nth(0).locator('.kn-p').get_attribute('aria-label'),'1 rätt plats, 2 fel plats');eq('dots',[pg.locator('.kn-r').nth(0).locator('i.%s'%c).count() for c in 'rh'],[1,2])
    pg.click('.kn-k [data-y="4"]');pg.click('.kn-k [data-y="5"]');pg.click('.no [data-i="0"]');pg.click('.kn-k [data-y="2"]');eq('changed a place',S()['c'],[2,5,None,None]);pg.click('.no [data-i="1"]');pg.click('.no [data-i="1"]');eq('tapped away',S()['c'],[2,None,None,None]);a=S();pg.click('#px');pg.reload();op();eq('comes back',S(),a);pg.click('#kn-c');eq('cleared',S()['c'],[None]*4)
    g([0,1,0,3]);eq('not the same again',(len(S()['H']),pg.locator('#pm').inner_text()),(1,'Den har du redan provat.'));pg.click('#kn-c');g([4,4,4,4]);pg.screenshot(path='/tmp/koden_mid.png');g([0,0,1,2]);pg.wait_for_selector('.pc');eq('solved',pg.locator('.pc h3').inner_text(),'Du knäckte koden!');eq('best','Bäst hittills' in pg.locator('.pc').inner_text(),True);eq('not saved when over',S(),None);pg.screenshot(path='/tmp/koden_won.png');pg.click('#pno');eq('fits end',pg.evaluate(FIT),[]);pg.click('#px')
    put([0,1,2,3],rep=0,hint=1);pg.click('.kn-k [data-y="4"]');pg.click('.kn-k [data-y="5"]');pg.click('.kn-k [data-y="4"]');eq('a symbol moves when it may come once',S()['c'],[None,5,4,None]);pg.click('#kn-c');g([0,1,4,5]);eq('how many fit',pg.locator('#pm').inner_text(),'12 koder passar fortfarande.');pg.click('#px')
    for k in(dict(n=0,k=0,r=0,h=0),dict(n=1,k=1,r=0,h=1),dict(n=1,k=1,r=1,h=0)):
        op();start(**k);z=S();N,K=z['x']['n'],z['x']['k'];eq('the code is not on the page',pg.locator('.kn-r.an').count(),0);t=0
        while not pg.locator('.pc').count() and t<20:
            t+=1;c=[None]
            while None in c or c==z['k'] or c in [h[0] for h in (S() or z)['H']]:c=random.sample(range(K),N) if not z['x']['rep'] else [random.randrange(K) for _ in range(N)]
            g(c)
            if t==5:pg.screenshot(path='/tmp/koden_n%d%d.png'%(N,K));eq('fits %s'%k,pg.evaluate(FIT),[])
        eq('out of guesses %s'%k,(t,pg.locator('.pc h3').inner_text()),(10 if N==4 else 12,'Slut på gissningar'));pg.click('#pno');eq('the code is shown, and fits',(pg.locator('.kn-r.an').count(),pg.evaluate(FIT)),(1,[]));pg.click('#px')
    op();start(n=0,k=0,r=0,h=1);g([1,2,3,4]) if S()['k']!=[1,2,3,4] else g([1,2,3,5]);pg.click('#px');pg.click('[for=en]');op('en');e=pg.locator('#pv').inner_text()+pg.evaluate("[...document.querySelectorAll('#pv [aria-label]')].map(e=>e.getAttribute('aria-label')).join()");eq('English',[w for w in('å','ä','ö','plats','Gissa') if w in e],[]);pg.click('#px');pg.click('[for=sv]');op();v=pg.locator('#pv').inner_text();eq('Swedish',[w for w in('Guess','code','fit ','Clear') if w in v],[])
    pg.evaluate("localStorage.setItem('play','{\"koden\":{\"ver\":1,\"x\":{\"n\":4}}}')");pg.reload();op();eq('bad save',pg.locator('#pgo').count(),1)
    for w,h in((320,568),(375,553),(430,840),(844,390)):
        for k in(0,1):
            pg=ctx(w,h);op();start(n=k,k=k,r=0,h=0);[g([i%6,1,2,3,4][:4+k]) for i in range(3)];eq('fits %dx%d %d'%(w,h,k),pg.evaluate(FIT),[]);pg.screenshot(path='/tmp/koden_w%dx%d%s.png'%(w,h,'b'*k));eq('big enough to tap',pg.evaluate("[...document.querySelectorAll('.kn-k button')].every(e=>e.getBoundingClientRect().width>=36&&e.getBoundingClientRect().height>=36)"),True)
    eq('errors',err,[]);b.close();print('koden problems',bad);raise SystemExit(1 if bad else 0)

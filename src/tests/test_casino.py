# Baccarat and craps on screen: bets, payments, leaving in the middle, the end, four people, small phones, both languages, rules pages
import os,random
from pw import sync_playwright
random.seed(3)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
FIT="""()=>{let o=[],B=document.getElementById('pb').getBoundingClientRect();document.querySelectorAll('#pb *,#pf *,#pm').forEach(e=>{let r=e.getBoundingClientRect();if(!r.width||e.closest('svg'))return;let f=e.closest('#pf');if(r.right>innerWidth+1||r.left<-1||f&&r.bottom>innerHeight+1||!f&&e.id!=='pm'&&(r.bottom>B.bottom+1||r.top<B.top-1))o.push(e.tagName+'.'+e.className+' '+Math.round(r.top)+'-'+Math.round(r.bottom)+' '+Math.round(B.top)+'-'+Math.round(B.bottom));if(e.tagName==='BUTTON'&&(r.width<40||r.height<40))o.push('small '+e.className+Math.round(r.width)+'x'+Math.round(r.height))});let c=[...document.querySelectorAll('#cas>*')].map(e=>e.getBoundingClientRect());c.forEach((r,i)=>{if(i&&r.top<c[i-1].bottom-1&&r.height)o.push('rows overlap '+i)});document.querySelectorAll('.bac-h').forEach(h=>{let q=h.getBoundingClientRect();h.querySelectorAll('.gc,p').forEach(e=>{let r=e.getBoundingClientRect();if(r.bottom>q.bottom+1||r.top<q.top-1||r.right>q.right+1||r.left<q.left-1)o.push('card outside its hand')})});return o.slice(0,4)}"""
COL=['red','blue','green','yellow']
def base(N_,**k):
    n=N_
    s=dict(P=[{'n':x,'c':COL[i]} for i,x in enumerate(['Anna','Bo','Cecilia','Maximiliana Ande'][:n])],S=1000,R=0,r=1,e=0,f='bet',a=0,ch=[1000]*n,b=[{} for _ in range(n)],h=[[] for _ in range(n)],l=[None]*n,w=[],hi=[]);s.update(k);return s
def crap(N_,**k):return base(N_,**{**dict(pt=0,t=0,D=[3,4],n=0,x='',k=1),**k})
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664,m='reduce',lang='sv'):
        pg=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);pg.click('[for=%s]'%lang);return pg
    S=lambda pg,g:pg.evaluate("g=>JSON.parse(localStorage.getItem('play')||'{}')[g]",g)
    def put(pg,g,s,lang='sv'):
        if pg.locator('#px').count():pg.click('#px');pg.wait_for_timeout(50)
        pg.evaluate("a=>localStorage.setItem('play',JSON.stringify({[a[0]]:a[1]}))",[g,s]);pg.reload();pg.click('.%s [data-play=%s]'%(lang,g));pg.wait_for_timeout(60)
    K=lambda pg,k:pg.click('#cas [data-k="%s"]'%k)
    # --- baccarat
    pg=ctx();pg.click('.sv [data-play=baccarat]');pg.click('#pgo');ok('no deal without a bet',pg.is_disabled('#rg'));K(pg,'b');K(pg,'b');K(pg,'t');s=S(pg,'baccarat');ok('bets',s['b']==[{'b':40,'t':20}] and s['ch']==[940]);pg.click('#ru');ok('undo',S(pg,'baccarat')['b']==[{'b':40}]);pg.click('#rc');ok('clear',S(pg,'baccarat')['ch']==[1000]);pg.click('#cas [data-v="500"]');K(pg,'p');K(pg,'p');K(pg,'p');ok('not more than you have',S(pg,'baccarat')['ch']==[0]);pg.click('#rc')
    c=lambda *v:[x-1 if x else 12 for x in v]
    def shoe(*v):return [0]*30+c(*v)[::-1]
    def play(*v,**k):put(pg,'baccarat',base(1,sh=shoe(*v),**k));pg.click('#rg');pg.wait_for_selector('#rn,#re',timeout=9000);return S(pg,'baccarat')
    s=play(2,2,3,2,6,5,b=[{'b':100,'p':20}],ch=[880]);ok('banker wins, 5 % kept',s['ch']==[880+195] and 'Bank vinner 9–1' in pg.inner_text('#pm').replace('\n',' '),pg.inner_text('#pm'),s['ch']);ok('six cards shown',pg.locator('.bac-h .gc').count()==6);pg.screenshot(path='/tmp/bac_res.png')
    pg.click('#rn');pg.click('#rs');ok('same again',S(pg,'baccarat')['b']==[{'b':100,'p':20}])
    s=play(8,2,0,3,9,b=[{'p':20}],ch=[980]);ok('natural',s['ch']==[1020] and 'direkt' in pg.inner_text('#pm') and pg.locator('.bac-h .gc').count()==4)
    s=play(3,4,4,3,b=[{'t':20,'b':20,'p':40}],ch=[920]);ok('tie pays 8 to 1 and gives the rest back',s['ch']==[920+180+20+40],s['ch'])
    # leaving while the cards are turned gives the same cards
    pg.context.close();pg=ctx(m='no-preference');pg.click('.sv [data-play=baccarat]');pg.click('#pgo');K(pg,'p');pg.click('#rg');pg.wait_for_timeout(1300);n=pg.locator('.bac-h .gc').count();d=S(pg,'baccarat')['d'];ok('one card at a time',0<n<4,n);ok('and no result before the last',not pg.locator('.bac-h.wi').count() and 'vinner' not in pg.inner_text('#pm'));pg.click('#px');pg.reload();pg.click('.sv [data-play=baccarat]');ok('same cards after leaving',S(pg,'baccarat')['d']==d);pg.click('#rk');ok('show all',pg.locator('#rn').count()==1 and pg.locator('.bac-h .gc').count()==len(d['p'])+len(d['b']));ch=S(pg,'baccarat')['ch'];pg.click('#px');pg.reload();pg.click('.sv [data-play=baccarat]');ok('paid once',S(pg,'baccarat')['ch']==ch);pg.click('#re');ok('end','Marker efter 1 runda' in pg.inner_text('.pc') and S(pg,'baccarat') is None,pg.inner_text('.pc').replace('\n',' '));pg.context.close()
    # --- craps: known throws. The dice come from Math.random or crypto, so the state is set just before and rnd is steered
    STEER="d=>{window.__q=d.map(x=>x-1);const o=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(window.__q.length){a[0]=window.__q.shift();return a}return o(a)};const m=Math.random;Math.random=()=>window.__q.length?(window.__q.shift()+.5)/6:m()}"
    pg=ctx()
    def throw(s,*D):
        put(pg,'craps',s);pg.evaluate(STEER,list(D))
        for i in range(len(D)//2):pg.click('#rg');pg.wait_for_function("()=>{let b=document.querySelector('#rg,#re');return b&&!document.querySelector('#cas button:disabled[data-k]')}")
        pg.evaluate("window.__q=[]");return S(pg,'craps')
    s=throw(crap(1,b=[{'pass':50}],ch=[950]),4,4);
    if s['D']!=[4,4]:ok('dice can be steered in the test',False,s['D'])
    ok('a point',s['pt']==8 and s['b']==[{'pass':50}] and 'blir poängen' in pg.inner_text('#pm') and pg.locator('.cra-n .on').inner_text().split()[0]=='POÄNG',pg.inner_text('#pm').replace('\n',' '))
    K(pg,'pass');ok('says why Pass is closed','före första kastet' in pg.inner_text('#pm') and S(pg,'craps')['b']==[{'pass':50}]);pg.click('#cas [data-v="100"]');K(pg,'odds');K(pg,'odds');K(pg,'odds');ok('odds at most five times on 8',S(pg,'craps')['b'][0]['odds']==200 and 'högst 5' in pg.inner_text('#pm'),S(pg,'craps')['b'],pg.inner_text('#pm').replace('\n',' '));pg.click('#cas [data-v="10"]');K(pg,'p6');K(pg,'field');s=S(pg,'craps');ok('a chip of 10 is 12 on 6',s['b'][0]['p6']==12 and s['b'][0]['field']==10);pg.screenshot(path='/tmp/cra_bets.png')
    s2=throw(s,2,6);ok('point made: pass, odds 6 to 5, field lost, 6 stays',s2['ch'][0]==s['ch'][0]+100+440 and s2['b']==[{'p6':12}] and s2['pt']==0 and s2['r']==2 and 'Poängen!' in pg.inner_text('#pm') and '+280' in pg.inner_text('#pm'),s2['ch'],pg.inner_text('#pm').replace('\n',' '))
    pg.click('#rt');ok('take down',S(pg,'craps')['b']==[{}] and S(pg,'craps')['ch'][0]==s2['ch'][0]+12)
    s=throw(crap(3,pt=5,b=[{'pass':10},{'dont':20},{'p5':10,'p9':10}],ch=[990,980,980]),3,4);ok('seven: next shooter',s['t']==1 and s['ch']==[990,1020,980] and s['b']==[{},{},{}] and 'Bo gör första kastet' in pg.inner_text('#pm'),pg.inner_text('#pm').replace('\n',' '));pg.screenshot(path='/tmp/cra_out.png')
    s=throw(crap(1,b=[{'dont':20,'field':10}],ch=[970]),6,6);ok('12: Don’t pass back, field three times',s['ch']==[970+20+40],s['ch'])
    s=throw(crap(1,pt=9,b=[{'p4':10,'p10':50}],ch=[940]),2,2,5,5);ok('numbers pay and stay',s['ch']==[940+18+90] and s['b']==[{'p4':10,'p10':50}],s['ch'])
    s=throw(crap(1,R=1,b=[{'pass':1000}],ch=[0]),1,1);ok('out of chips',pg.locator('#re').count()==1);pg.click('#re');ok('the bank won','Banken vann' in pg.inner_text('.pc') and S(pg,'craps') is None,pg.inner_text('.pc').replace('\n',' '));pg.click('#pag');ok('play again',S(pg,'craps')['ch']==[1000]);pg.context.close()
    # leaving in the middle of a throw
    pg=ctx(m='no-preference');pg.click('.sv [data-play=craps]');pg.click('#pgo');K(pg,'pass');pg.click('#rg');pg.wait_for_timeout(400);ok('waits for the dice',pg.is_disabled('#rg') and 'kastar' in pg.inner_text('#pm') and pg.locator('#cas button:not(:disabled)').count()==0);pg.screenshot(path='/tmp/cra_throw.png');s=S(pg,'craps');pg.click('#px');pg.wait_for_timeout(60);pg.click('.sv [data-play=craps]');z=S(pg,'craps');ok('same throw after leaving',z['D']==s['D'] and z['ch']==s['ch'] and z['k']==1);pg.wait_for_timeout(2700);ok('and paid once',S(pg,'craps')==z);pg.context.close()
    # random play, whole games with four people
    for g in('baccarat','craps'):
        pg=ctx();pg.click('.sv [data-play=%s]'%g);pg.click('#pp [data-c=n] [data-i="3"]');pg.click('#pp [data-c=r] [data-i="0"]');pg.click('#pgo');pg.evaluate("window.T0=setTimeout;window.setTimeout=(f,m)=>T0(f,Math.min(m,4));0");n=0;w=[]
        while n<1500 and not pg.locator('#pag').count():
            n+=1;q=pg.evaluate("r=>{let a=[...document.querySelectorAll('#pv #cas button:not(:disabled),#pf button:not(:disabled)')].filter(e=>r<.93||e.id==='rg'||e.id==='rn');let g=document.querySelector('#rg:not(:disabled),#rn,#rk')||(document.querySelector('#rg')?null:document.querySelector('#re'));let e=r<.35&&g?g:a[Math.floor(r*9973)%a.length];if(e&&(e.id!=='re'||!document.querySelector('#rn,#rg')))e.click();let s=JSON.parse(localStorage.play||'{}')['"+g+"'];return s&&s.ch.every(c=>c>=0&&Number.isInteger(c))}",random.random())
            if q is False:w.append(n)
            if n%60==0:
                f=pg.evaluate(FIT)
                if f:w.append(f)
            pg.wait_for_timeout(5)
        ok(g+': ten rounds with four people',n<1500 and not w,n,'taps',w[:2],pg.inner_text('.pc').replace('\n',' ')[:110] if pg.locator('.pc').count() else '');pg.context.close()
    # sizes
    big=[{'b':10000,'p':500,'t':20}]*4
    for w,h in((320,553),(320,568),(375,553),(390,664),(430,860)):
        pg=ctx(w,h)
        for g,nm,s in(('baccarat','bets',base(4,sh=shoe(1,2,3,4,5,6),b=big,ch=[25000,1000,20,0],hi=['p','b','t']*6)),('baccarat','result',base(4,sh=shoe(2,2,3,2,6,5),b=big,ch=[25000,1000,20,0],hi=['p','b','t']*6)),('craps','bets',crap(4,pt=6,b=[{'pass':1000,'odds':5000,'p6':1200,'p8':120,'p4':10,'field':100}]*3+[{'dont':20}],ch=[25000,1000,20,0],n=6,x='point',w=[{'d':120,'k':[]},{'d':-1000,'k':[]},{'d':30,'k':[]},{'d':20,'k':[]}])),('craps','first',crap(4))):
            put(pg,g,s)
            if nm=='result':pg.click('#rg');pg.click('#rk');pg.wait_for_selector('#rn')
            f=pg.evaluate(FIT);ok('%s %s %dx%d'%(g,nm,w,h),not f,f);pg.screenshot(path='/tmp/cas_%s_%s_%d.png'%(g[:3],nm,w))
        pg.context.close()
    # English, and the rules pages
    pg=ctx(lang='en');put(pg,'craps',crap(1,b=[{'pass':10}],ch=[990]),'en');t=pg.inner_text('#pv');ok('English craps','Throw' in t and 'Field' in t and not any(x in t for x in('kast','insats','Ångra')),t.replace('\n',' ')[:120]);put(pg,'baccarat',base(1,sh=shoe(1,2,3,4,5,6)),'en');t=pg.inner_text('#pv');ok('English baccarat','Banker' in t and '0.95:1' in t and 'Oavgjort' not in t);pg.click('#px')
    for l in('sv','en'):
        pg.click('[for=%s]'%l)
        for g in('Baccarat','Craps'):
            e=pg.locator('.%s .g[data-n="%s"]'%(l,g));e.locator('>summary').click();e.evaluate("e=>e.querySelectorAll('.s').forEach(d=>d.open=true)");ok('rules %s %s'%(l,g),e.locator('.s').count()>6 and e.locator('.pbt').count()==1 and pg.evaluate('document.documentElement.scrollWidth<=innerWidth'));e.screenshot(path='/tmp/cas_rules_%s_%s.png'%(l,g));e.locator('>summary').click()
    pg.context.close()
print('casino screen problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

# Sic bo on screen: bets, payments, same again, leaving in the middle, the end, four people, small phones, both languages
import os,random
from pw import sync_playwright
random.seed(3)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
FIT="""()=>{let o=[],B=document.getElementById('pb').getBoundingClientRect();document.querySelectorAll('#pb *,#pf *,#pm').forEach(e=>{let r=e.getBoundingClientRect();if(!r.width||e.closest('svg'))return;let f=e.closest('#pf');if(r.right>innerWidth+1||r.left<-1||f&&r.bottom>innerHeight+1||!f&&e.id!=='pm'&&(r.bottom>B.bottom+1||r.top<B.top-1))o.push(e.tagName+'.'+e.className+' '+Math.round(r.top)+'-'+Math.round(r.bottom)+' '+Math.round(B.top)+'-'+Math.round(B.bottom));if(e.tagName==='BUTTON'&&(r.width<39||r.height<40))o.push('small '+e.className+Math.round(r.width)+'x'+Math.round(r.height));if(e.closest('#pf')&&e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth)o.push('text too wide '+e.textContent);if(e.tagName==='B'&&e.parentNode.dataset.k&&r.width>e.parentNode.getBoundingClientRect().width+1)o.push('wide text '+e.parentNode.dataset.k)});let c=[...document.querySelectorAll('#cas>*')].map(e=>e.getBoundingClientRect());c.forEach((r,i)=>{if(i&&r.top<c[i-1].bottom-1&&r.height)o.push('rows overlap '+i)});return o.slice(0,4)}"""
COL=['red','blue','green','yellow']
def base(n,**k):
    s=dict(P=[{'n':x,'c':COL[i]} for i,x in enumerate(['Anna','Bo','Cecilia','Maximiliana Ande'][:n])],S=1000,R=0,r=1,e=0,f='bet',a=0,ch=[1000]*n,b=[{} for _ in range(n)],h=[[] for _ in range(n)],l=[None]*n,w=[],hi=[],D=[1,2,3],k=0);s.update(k);return s
STEER="d=>{window.__q=d.map(x=>x-1);const o=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(window.__q.length){a[0]=window.__q.shift();return a}return o(a)};const m=Math.random;Math.random=()=>window.__q.length?(window.__q.shift()+.5)/6:m()}"
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664,m='reduce',lang='sv'):
        pg=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);pg.click('[for=%s]'%lang);return pg
    S=lambda pg:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').sicbo||null")
    def put(pg,s,lang='sv'):
        if pg.locator('#px').count():pg.click('#px');pg.wait_for_timeout(50)
        pg.evaluate("a=>localStorage.setItem('play',JSON.stringify({sicbo:a}))",s);pg.reload();pg.click('.%s .pti[data-play=sicbo]'%lang);pg.wait_for_timeout(60)
    K=lambda pg,k:pg.click('#cas [data-k="%s"]'%k);M=lambda pg,i:pg.click('#cas [data-m="%d"]'%i);pm=lambda pg:pg.inner_text('#pm').replace('\n',' ')
    pg=ctx();pg.click('.sv .pti[data-play=sicbo]');pg.click('#pgo');ok('no throw without a bet',pg.is_disabled('#rg'));K(pg,'s');K(pg,'s');K(pg,'m9');M(pg,1);K(pg,'n4');K(pg,'d5');K(pg,'t6');M(pg,2);K(pg,'c24');s=S(pg);ok('bets',s['b']==[{'s':20,'m9':10,'n4':10,'d5':10,'t6':10,'c24':10}] and s['ch']==[930],s['b']);ok('dots show where the other bets lie',pg.locator('.sib-m i').count()==3);pg.screenshot(path='/tmp/sicbo_two.png');pg.click('#ru');ok('undo','c24' not in S(pg)['b'][0]);M(pg,0);pg.click('#cas [data-v="500"]');K(pg,'b');K(pg,'b');ok('the chip shrinks when there is too little left for it',S(pg)['b'][0]['b']==600 and S(pg)['ch']==[340],pm(pg))
    ok('every bet has a place',pg.evaluate("()=>{let k=new Set();[0,1,2].forEach(i=>{document.querySelector('[data-m=\"'+i+'\"]').click();document.querySelectorAll('#cas [data-k]').forEach(e=>k.add(e.dataset.k))});return k.size}")==50)
    def throw(s,*D):
        put(pg,s);pg.evaluate(STEER,list(D));pg.click('#rg');pg.wait_for_timeout(80);pg.evaluate("window.__q=[]");return S(pg)
    s=throw(base(1,b=[{'s':50,'n2':10,'c24':10,'m8':20}],ch=[910]),2,2,4)
    ok('small, a number twice, two numbers and the sum',s['D']==[2,2,4] and s['ch']==[910+100+30+60+180] and s['b']==[{}] and s['r']==2 and s['hi']==[8],s['D'],s['ch']);ok('says it','8 små · +280' in pm(pg),pm(pg));ok('winners are marked',pg.eval_on_selector_all('#cas .wi','a=>a.map(e=>e.dataset.k)')==['s','m8']);pg.screenshot(path='/tmp/sicbo_won.png');pg.click('#rs');ok('same again',S(pg)['b']==[{'s':50,'n2':10,'c24':10,'m8':20}])
    s=throw(base(3,b=[{'b':50,'x':10},{'t5':10,'d5':10},{}],ch=[940,980,1000]),5,5,5);ok('a triple',s['ch']==[940+310,980+1810+110,1000] and 'trippel' in pm(pg) and 'Anna +250 · Bo +1 900'.replace(' 900','\u00a0900') in pg.inner_text('#pm').replace('\n',' '),s['ch'],pm(pg))
    s=throw(base(2,b=[{'s':10},{}],ch=[0,990]),6,6,5);ok('out of chips: next player',s['a']==1 and pg.is_disabled('[data-p="0"]'))
    put(pg,base(1,b=[{'s':10}],h=[[[['s',10]]]],ch=[0],k=3,R=10,r=10,hi=[4]));pg.click('#rg');pg.wait_for_selector('#re');pg.click('#re');ok('ends after the rounds','Marker efter 10 rundor' in pg.inner_text('.pc') and S(pg) is None,pg.inner_text('.pc').replace('\n',' '));pg.click('#pno');pg.click('#re');ok('play again',S(pg)['ch']==[1000] and S(pg)['R']==10);pg.context.close()
    # leaving during the throw
    pg=ctx(m='no-preference');pg.click('.sv .pti[data-play=sicbo]');pg.click('#pgo');K(pg,'b');pg.click('#rg');pg.wait_for_timeout(300);a=S(pg);ok('settled and saved before they land',a['k']==1 and a['b']==[{}] and 'Inga fler' in pm(pg) and not pg.locator('#cas .wi').count());pg.screenshot(path='/tmp/sicbo_fly.png');pg.click('#px');pg.reload();pg.click('.sv .pti[data-play=sicbo]');ok('the same throw after leaving',S(pg)==a);pg.context.close()
    # sizes and languages
    for w,h in((390,664),(375,553),(320,568),(430,840)):
        pg=ctx(w,h);put(pg,base(4,ch=[10000,900,1230,1000],b=[{'s':100,'m9':1500,'d5':10,'c56':20},{'s':10,'d5':10},{'s':10},{}],hi=[10,11,12,13,14,15],k=1,w=[]))
        for i in range(3):M(pg,i);f=pg.evaluate(FIT);ok('fits %dx%d %d'%(w,h,i),not f,f);pg.screenshot(path='/tmp/sicbo_%d_%d.png'%(w,i))
        put(pg,base(1,l=[{'s':10}],k=1,w=[{'i':10,'o':0}],hi=[12]));f=pg.evaluate(FIT);ok('three buttons fit %d'%w,not f and pg.locator('.sib-f>button').count()==3,f);pg.screenshot(path='/tmp/sicbo_%d_b.png'%w);pg.context.close()
    pg=ctx(lang='en');put(pg,base(2,b=[{'s':10},{}]),'en');t='';
    for i in range(3):M(pg,i);t+=pg.inner_text('#pv')
    ok('English has no Swedish',not [x for x in('Små','Stora','Summa','tal','Kasta','Ångra','marker','å','ä','ö') if x in t],[x for x in('Små','Stora','Summa','tal','Kasta','Ångra','marker','å','ä','ö') if x in t]);pg.click('#px');pg.click('[for=sv]');pg.click('.sv .pti[data-play=sicbo]');t='';
    for i in range(3):M(pg,i);t+=pg.inner_text('#pv')
    ok('Swedish has no English',not [x for x in('Small','Big','Sum ','number','Throw','Undo','chips') if x in t],t[:80]);pg.click('#px')
    for l in('en','sv'):pg.click('[for=%s]'%l);ok('button in the rules '+l,pg.locator('.%s .g[data-n="Sic bo"] .pbt[data-play=sicbo]'%l).count()==1)
    pg.evaluate("()=>localStorage.setItem('play',JSON.stringify({sicbo:{P:1}}))");pg.reload();pg.click('.sv .pti[data-play=sicbo]');ok('bad save',pg.locator('#pgo').count()==1)
    print('sicbo problems',bad,'errors',err);b.close();raise SystemExit(1 if bad or err else 0)

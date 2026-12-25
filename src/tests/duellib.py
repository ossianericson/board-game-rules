# Shared screen test for the board games for two on t8_duel.js. See test_fyra.py for how it is used
import os,json
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
FIT="()=>{let o=[...document.querySelectorAll('#pb *,#pf *,#pm')].filter(e=>{let r=e.getBoundingClientRect();return r.width&&!e.closest('.nofit')&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1)}).slice(0,3).map(e=>e.className+' '+JSON.stringify(e.getBoundingClientRect()));let b=document.querySelector('#db>*').getBoundingClientRect(),f=document.querySelector('#pf').getBoundingClientRect(),m=document.querySelector('#pm').getBoundingClientRect();if(b.bottom>f.top+1||b.top<m.bottom-1)o.push('board over the buttons '+[b.top,b.bottom,m.bottom,f.top].map(Math.round));return o}"
TAP="()=>{const a=[...document.querySelectorAll('#db .do')];if(document.querySelector('.pc'))return 'end';if(!a.length)return 'wait';a[Math.floor(Math.random()*a.length)].dispatchEvent(new MouseEvent('click',{bubbles:true}));return 'tap'}"
SVW=['drar','Din','Lägg','Välj','spelare ','Ångra','å','ä','ö'];ENW=[' to ','your','Undo','Player','choose','the ']
class Duel:
    def __init__(s,id,sv,en,**k):s.id,s.sv,s.en,s.o,s.bad,s.err=id,sv,en,k,0,[]
    def eq(s,n,a,b):
        if a!=b:s.bad+=1;print('FAIL',n,a,'want',b)
        else:print('ok',n)
    def S(s):return s.pg.evaluate("i=>JSON.parse(localStorage.getItem('play')||'{}')[i]",s.id)
    def ctx(s,b,w=390,h=664):
        g=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion='reduce').new_page();g.on('pageerror',lambda e:s.err.append(str(e)));g.goto(U);return g
    def open(s,l='sv'):s.pg.click('.%s .pti[data-play=%s]'%(l,s.id));s.pg.wait_for_timeout(40)
    def start(s,**k):
        if not s.pg.locator('#pgo').count():s.pg.click('#pn')
        for a,i in k.items():s.pg.click('[data-c=%s] [data-i="%d"]'%(a,i))
        s.pg.click('#pgo');s.pg.wait_for_timeout(40)
    def put(s,g,**k):
        s.pg.evaluate("([i,s])=>{let p=JSON.parse(localStorage.getItem('play')||'{}');p[i]=s;localStorage.setItem('play',JSON.stringify(p))}",[s.id,dict(dict(ver=1,g=g,P=[dict(n='Anna',c=s.o['cols'][0]),dict(n='Bo',c=s.o['cols'][1])],lv=1,x={},h=[],l=None,e=0),**k)]);s.pg.reload();s.open()
    def shot(s,n):s.pg.screenshot(path='/tmp/%s_%s.png'%(s.id,n))
    def tap(s,i):s.pg.locator('#db [data-i="%s"]'%i).dispatch_event('click');s.pg.wait_for_timeout(30)
    def pm(s):return s.pg.locator('#pm').inner_text()
    def fits(s,n):s.eq('fits '+n,s.pg.evaluate(FIT),[])
    def play(s,cap=1500,tap=None):
        for n in range(cap):
            r=s.pg.evaluate(tap or s.o.get('tapjs') or TAP)
            if r=='end':return n
            s.pg.wait_for_timeout(2 if r=='tap' else 12)
        return -1
    def run(s,extra=None):
        with sync_playwright() as p:
            b=p.chromium.launch();s.b=b;pg=s.pg=s.ctx(b)
            for l in('en','sv'):pg.locator('[for=%s]'%l).click();s.eq('button in the rules '+l,pg.locator('.%s .g[data-n="%s"] .pbt[data-play=%s]'%(l,s.o['key'],s.id)).count(),1)
            s.open();s.shot('setup');s.eq('setup title',pg.locator('.pc h3').inner_text(),s.sv);s.start(m=0);s.eq('saved',bool(s.S()),True);s.fits('start');s.shot('start')
            sets=s.o.get('sets',[{}])
            for k in sets:
                s.start(m=0,**k);n=s.play();s.eq('whole game for two %s'%k,n>0,True)
                if n<0:s.shot('stuck');continue
                s.eq('not saved when over',s.S(),None);s.shot('end');pg.click('#pno');s.fits('end');pg.click('#px');s.open();s.eq('new game asked for',pg.locator('#pgo').count(),1)
            for lv in(0,1):
                s.start(m=1,l=lv);n=s.play(cap=s.o.get('cap',900));s.eq('whole game against the computer, level %d'%lv,n>0 or n==-1 and s.o.get('long',0)==1,True)
                if pg.locator('#pag').count():pg.click('#pag');s.eq('play again',bool(s.S()),True)
                pg.click('#px');s.open()
            # leave in the middle, come back, undo, change language
            s.start(m=0)
            for _ in range(s.o.get('mid',9)):s.pg.evaluate(s.o.get('tapjs') or TAP);pg.wait_for_timeout(5)
            a=s.S();s.eq('still in the game',bool(a and a['h']),True)
            if a and a['h']:
                pg.click('#px');pg.reload();s.open();s.eq('same game after reload',s.S(),a);t=s.pm();pg.click('#px');pg.click('[for=en]');s.open('en');e=pg.locator('#pv').inner_text();s.eq('English has no Swedish',[w for w in SVW if w in e.replace(s.sv,'')],[]);s.shot('en');pg.click('#px');pg.click('[for=sv]');s.open();v=pg.locator('#pv').inner_text();s.eq('Swedish has no English',[w for w in ENW if w in v.replace(s.en,'')],[])
                n=len(a['h'])
                while n:pg.click('#du_');n-=1
                s.eq('undone to the start',(s.S()['h'],pg.locator('#du_').is_disabled()),([],True))
            pg.evaluate("i=>localStorage.setItem('play',JSON.stringify({[i]:{ver:1,g:{}}}))",s.id);pg.reload();s.open();s.eq('bad save',pg.locator('#pgo').count(),1);pg.click('#px')
            if extra:extra(s)
            for w,h in((320,568),(375,553),(390,760),(430,840),(844,390)):
                s.pg=s.ctx(b,w,h)
                for k in s.o.get('big',sets[:1]):s.open();s.start(m=0,**k);[ (s.pg.evaluate(s.o.get('tapjs') or TAP),s.pg.wait_for_timeout(3)) for _ in range(12)];s.fits('%dx%d'%(w,h)) if not s.pg.locator('.pc').count() else None;s.shot('w%dx%d'%(w,h));(s.pg.click('#pno') if s.pg.locator('.pc').count() else None);s.pg.click('#px')
                s.pg.context.close()
            s.eq('page errors',s.err,[])
        print(s.id,'problems',s.bad);raise SystemExit(1 if s.bad else 0)

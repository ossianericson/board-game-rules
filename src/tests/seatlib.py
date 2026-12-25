# Shared screen test for dice games with several seats, each a person or the computer (Ludo, Ten thousand). See test_fia.py for how it is used
import os,json
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
FIT="()=>{let v=document.querySelector('#pf').getBoundingClientRect(),m=document.querySelector('#pm').getBoundingClientRect(),o=[...document.querySelectorAll('#pb *,#pf *,#pm')].filter(e=>{let r=e.getBoundingClientRect();return r.width&&!e.closest('.nofit')&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1)}).slice(0,3).map(e=>e.tagName+'.'+e.getAttribute('class')+' '+JSON.stringify(e.getBoundingClientRect()));let b=document.querySelector('#pb>*').getBoundingClientRect();[...document.querySelectorAll('#pb>*>*')].forEach(e=>{let r=e.getBoundingClientRect();if(r.height&&(r.bottom>v.top+1||r.top<m.bottom-1))o.push('over the buttons '+[r.top,r.bottom,m.bottom,v.top].map(Math.round))});return o}"
SVW=['drar','Din','Välj','spelare ','slår','Ångra','å','ä','ö'];ENW=[' to ','your','Roll','Player','choose','the ']
class Seats:
    # step: js that does one thing for a person and returns 'tap', 'wait' or 'end'
    def __init__(s,id,sv,en,step,**k):s.id,s.sv,s.en,s.step,s.o,s.bad,s.err=id,sv,en,step,k,0,[]
    def eq(s,n,a,b):
        if a!=b:s.bad+=1;print('FAIL',n,a,'want',b)
        else:print('ok',n)
    def S(s):return s.pg.evaluate("i=>JSON.parse(localStorage.getItem('play')||'{}')[i]||null",s.id)
    def ctx(s,w=390,h=664,m='reduce'):
        g=s.b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();g.on('pageerror',lambda e:s.err.append(str(e)));g.goto(U);return g
    def open(s,l='sv'):s.pg.click('.%s .pti[data-play=%s]'%(l,s.id));s.pg.wait_for_timeout(40)
    def start(s,seats,**k):
        pg=s.pg
        if not pg.locator('#pgo').count():pg.click('#pn')
        pg.click('[data-c=n] [data-i="%d"]'%(len(seats)-s.o.get('least',1)))
        if len(seats)>1:[pg.click('[data-c=p%d] [data-i="%d"]'%(i,'h01'.index(q))) for i,q in enumerate(seats)]
        for a,i in k.items():pg.click('[data-c=%s] [data-i="%d"]'%(a,i))
        pg.click('#pgo');pg.wait_for_timeout(40)
    def put(s,st):s.pg.evaluate("([i,s])=>{let p=JSON.parse(localStorage.getItem('play')||'{}');p[i]=s;localStorage.setItem('play',JSON.stringify(p))}",[s.id,st]);s.pg.reload();s.open()
    def shot(s,n):s.pg.screenshot(path='/tmp/%s_%s.png'%(s.id,n))
    def pm(s):return s.pg.locator('#pm').inner_text()
    def fits(s,n):s.eq('fits '+n,s.pg.evaluate(FIT),[])
    def play(s,cap=6000):
        for n in range(cap):
            r=s.pg.evaluate(s.step)
            if r=='end':return n
            s.pg.wait_for_timeout(2 if r=='tap' else 15)
        return -1
    def run(s,extra=None):
        with sync_playwright() as p:
            s.b=p.chromium.launch();pg=s.pg=s.ctx()
            for l in('en','sv'):pg.locator('[for=%s]'%l).click();s.eq('button in the rules '+l,pg.locator('.%s .g[data-n="%s"] .pbt[data-play=%s]'%(l,s.o['key'],s.id)).count(),1)
            s.open();s.shot('setup');s.start('hh');s.eq('saved',bool(s.S()),True);s.fits('start');s.shot('start')
            for seats,k in s.o['games']:
                s.start(seats,**k);n=s.play();s.eq('whole game %s %s'%(seats,k),n>=0,True)
                if n<0:s.shot('stuck');continue
                s.eq('not saved when over',s.S(),None);s.shot('end');pg.click('#pno');s.fits('end');pg.click('#px');s.open()
            s.start('101');pg.wait_for_timeout(150);s.eq('only computers','slutet' in pg.locator('#pf').inner_text(),True);pg.locator('#pf .go').click();pg.wait_for_selector('#pag');pg.click('#pag');s.eq('play again',[bool(q.get('cpu')) for q in s.S()['P']],[True]*3);pg.click('#px')
            pg.reload();s.open();s.eq('comes back',pg.locator('#pgo').count(),0)
            # leave on the computer's turn and in the middle
            s.start('h1')
            for i in range(60):
                s.pg.evaluate(s.step);pg.wait_for_timeout(10)
                if i%9==0 and s.S():
                    a=s.S();pg.click('#px');z=s.S();pg.wait_for_timeout(60);s.eq('nothing happens while closed',s.S(),z) if i==9 else 0
                    s.open()
            s.start('hh')
            for i in range(8):s.pg.evaluate(s.step);pg.wait_for_timeout(200)
            a=s.S();pg.click('#px');pg.reload();s.open();s.eq('same game after reload',s.S(),a);pg.click('#px');pg.click('[for=en]');s.open('en');e=pg.locator('#pv').inner_text();s.eq('English has no Swedish',[w for w in SVW if w in e.replace(s.sv,'')],[]);s.shot('en');pg.click('#px');pg.click('[for=sv]');s.open();v=pg.locator('#pv').inner_text();s.eq('Swedish has no English',[w for w in ENW if w in v.replace(s.en,'').replace(s.sv,'')],[])
            pg.evaluate("i=>localStorage.setItem('play',JSON.stringify({[i]:{ver:1,g:{}}}))",s.id);pg.reload();s.open();s.eq('bad save',pg.locator('#pgo').count(),1);pg.click('#px')
            if extra:extra(s)
            for w,h in((320,568),(375,553),(390,664),(430,840),(844,390)):
                s.pg=s.ctx(w,h);s.open();s.start(s.o['big'])
                for _ in range(40):
                    if s.pg.evaluate(s.step)=='end':break
                    s.pg.wait_for_timeout(5)
                s.fits('%dx%d'%(w,h));s.shot('w%dx%d'%(w,h));s.pg.context.close()
            s.eq('errors',s.err,[]);s.b.close();print(s.id,'problems',s.bad);raise SystemExit(1 if s.bad else 0)

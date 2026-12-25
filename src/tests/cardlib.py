# Shared screen test for the card games on the card table (t8_table.js). See test_vandatta.py for how it is used
import os,json,socket,subprocess,time
from pw import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
U='file://'+os.path.join(ROOT,'Board game rules.html').replace(' ','%20')
PORT=(lambda k:(k.bind(('127.0.0.1',0)),k.getsockname()[1],k.close())[1])(socket.socket())
SVW=['Din tur','Du ','spelar','Lägg','Dra ','Passa','Välj','Giv ','giv','talong','vinner','Poäng','Totalt','kort','stick','Utspel','färg','Nästa','Vänta','trumf','bjud','å','ä','ö']
ENW=['Your','You ','playing','Play ','Draw','Choose','Deal','deal','stock','wins','Points','cards','trick','suit','Next','Wait','bid']
FIT="""()=>{let W=innerWidth,t=document.getElementById('ko'),o=[...document.querySelectorAll('#ko *,#pf *,#pm')].filter(e=>{let r=e.getBoundingClientRect();if(!r.width||e.closest('.ko-t'))return false;return r.right>W+1||r.left<-1||e.closest('#pf')&&r.bottom>innerHeight+1||(e.tagName==='BUTTON'&&!e.closest('.ko-h')||e.className==='ko-n')&&e.scrollWidth>e.clientWidth+1}).slice(0,3).map(e=>e.tagName+'.'+e.className+' '+e.textContent.slice(0,40));let M=document.getElementById('ko-m').getBoundingClientRect();[...document.querySelectorAll('#ko-m *')].forEach(e=>{let r=e.getBoundingClientRect();if(r.height&&(r.top<M.top-9||r.bottom>M.bottom+9)&&o.length<4)o.push('outside the middle '+e.className+' '+Math.round(M.top-r.top)+' '+Math.round(r.bottom-M.bottom))});if(t.scrollHeight>t.clientHeight+1)o.push('scrolls '+t.scrollHeight+'>'+t.clientHeight);[...document.querySelectorAll('.ko-r>span')].forEach(e=>{if(e.getBoundingClientRect().width<27)o.push('narrow card '+e.getBoundingClientRect().width)});return o}"""
# taps like a careless person: mostly the white button, otherwise any card or button that is lit
DRIVE="""()=>{const pick=a=>a[Math.floor(Math.random()*a.length)],vis=q=>[...document.querySelectorAll(q)].filter(e=>!e.disabled&&e.offsetParent);window.TAP=()=>{if(document.querySelector('.pc'))return 'end';if(document.querySelector('[data-b=slut]'))return 'wait';let q=document.querySelector('#pm .tipb');if(q&&Math.random()<.12){q.click();return 'tap'}let g=vis('#ko-f .go'),b=vis('#ko-f button'),m=vis('#ko-m button'),k=vis('.ko-h .gc:not(.ej):not(.va)'),v=vis('.ko-h .va'),x;if(!b.length&&!m.length&&!document.querySelector('.ko-me.cu')){let z=document.querySelector('#ko-m');z&&z.click();return 'wait'}x=g.length&&Math.random()<.75?g[0]:Math.random()<.65&&k.length?pick(k):m.length&&Math.random()<.5?pick(m):b.length&&Math.random()<.8?pick(b):pick(k.concat(v,b,m));if(x)x.click();return 'tap'}}"""
class Test:
    def __init__(s,id,sv,en=None,**k):
        s.id,s.sv,s.en,s.bad=id,sv,en or sv,0;s.key=k.get('key',s.sv);s.o=k;s.err=[]
    def eq(s,n,a,b):
        if a!=b:s.bad+=1;print('FAIL',n,a,'want',b)
        else:print('ok',n)
    def S(s,pg=None):return (pg or s.pg).evaluate("i=>JSON.parse(localStorage.getItem('play')||'{}')[i]",s.id)
    def put(s,st):
        s.pg.evaluate("([i,s])=>{let p=JSON.parse(localStorage.getItem('play')||'{}');p[i]=s;localStorage.setItem('play',JSON.stringify(p))}",[s.id,st]);s.pg.reload();s.open()
    def open(s,l='sv'):
        g=s.pg.locator('.%s .g[data-n="%s"]'%(l,s.key))
        if g.get_attribute('open') is None:g.locator('>summary').click()
        g.locator('.pbt').click();s.pg.wait_for_timeout(60)
    def shot(s,n):s.pg.screenshot(path='/tmp/%s_%s.png'%(s.id,n))
    def fits(s,n):s.eq('fits '+n,s.pg.evaluate(FIT),[])
    def start(_t,**k):
        for a,i in k.items():
            if _t.pg.locator('[data-c=%s] [data-i="%d"]'%(a,i)).count():_t.pg.click('[data-c=%s] [data-i="%d"]'%(a,i))
        _t.pg.click('#pgo');_t.pg.wait_for_timeout(50)
    def labels(s):return s.pg.evaluate("()=>[...document.querySelectorAll('#ko [aria-label]')].map(e=>e.getAttribute('aria-label'))")
    def ctx(s,b,w=390,h=760,**k):
        c=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,**k);pg=c.new_page();pg.on('pageerror',lambda e:s.err.append(str(e)));return pg
    def play(s,pg,steps=6000,each=None):
        """whole game by random taps. Returns the number of taps, or -1 if it never ended"""
        n=0
        while n<steps:
            r=pg.evaluate("()=>{let r='',i=0;while(i++<4&&r!=='end')r=TAP();return r}")
            if r=='end':return n
            n+=4;pg.wait_for_timeout(6)
            if each and n%40==0:each(n)
        return -1
    def run(s,extra=None):
        with sync_playwright() as p:
            b=p.chromium.launch();s.b=b;pg=s.pg=s.ctx(b,reduced_motion='reduce');pg.goto(U)
            for l in('en','sv'):
                pg.locator('[for=%s]'%l).click();g=pg.locator('.%s .g[data-n="%s"]'%(l,s.key));g.locator('>summary').click();s.eq('button in the rules '+l,g.locator('.pbt[data-play=%s]'%s.id).count(),1);s.eq('score sheet and rules still there '+l,[g.locator('.s').count()>2,g.locator('.w').count()],[True,1]);g.locator('>summary').click()
            pg.fill('.sv input[type=search]',s.sv);s.eq('search',s.sv in pg.locator('.sv .g:visible .t').all_inner_texts(),True);pg.fill('.sv input[type=search]','')
            s.open();s.shot('setup');s.eq('setup title',pg.locator('.pc h3').inner_text(),s.sv);s.start();s.eq('saved at once',bool(S0:=s.S()),True)
            # hidden cards are not in the page
            if not s.o.get('open'):
                lab=set(s.labels());st=s.S();s.eq('hidden cards not in the page',[c for h in st['h'][1:]+st.get('d',[])+[st.get('st') or []] for c in h if s.cname(c) in lab],[])
            if extra:extra(s)
            # a bad save must not lock the game
            pg.evaluate("i=>localStorage.setItem('play',JSON.stringify({[i]:{ver:1,h:[1]}}))",s.id);pg.reload();s.open();s.eq('bad save',pg.locator('#pgo').count(),1);pg.click('#px')
            # whole games by random taps, with short waits
            pg=s.pg=s.ctx(b,reduced_motion='reduce');pg.add_init_script("{let f=window.setTimeout;window.setTimeout=(g,m,...a)=>f(g,(m||0)/60,...a)};("+DRIVE+")()");pg.goto(U);G=0;F=[]
            sets=s.o.get('sets',[{}])
            for i,k in enumerate(sets):
                pg.evaluate("()=>{for(let i=0;i<2e5;i++)clearTimeout(i);localStorage.removeItem('play')}");pg.reload();s.open();s.start(**k)
                def each(n):
                    if len(F)<3:F.extend(pg.evaluate(FIT) if pg.locator('#ko').count() else [])
                n=s.play(pg,each=each)
                if n<0:print('FAIL never ended',k);s.shot('stuck');break
                G+=1
                if i==0:
                    s.shot('end');s.eq('not saved when over',s.S(),None);pg.click('#pno');s.shot('endtable');pg.click('#ko-f .go');pg.wait_for_timeout(60);s.eq('play again',bool(s.S()),True)
                pg.click('#px')
            s.eq('whole games',G,len(sets));s.eq('fits during games',F[:3],[])
            # leave in the middle, come back, change language: same game
            for i,k in enumerate(sets[:2]):
                pg.evaluate("()=>{for(let i=0;i<2e5;i++)clearTimeout(i);localStorage.removeItem('play')}");pg.reload();s.open();s.start(**k)
                for _ in range(s.o.get('mid',25)):
                    if pg.evaluate('TAP()')=='end':break
                    pg.wait_for_timeout(5)
                if pg.locator('.pc').count():continue
                pg.evaluate("()=>{window.setTimeout=()=>0}");pg.wait_for_timeout(120);a=s.S();T=pg.locator('#pv').inner_text();pg.click('#px');s.eq('closed',pg.locator('#pv').is_visible(),False);b1=s.S();s.eq('kept when closed',b1,a)
                slow=s.ctx(b,reduced_motion='reduce');slow.goto(U);slow.evaluate("([i,x])=>localStorage.setItem('play',JSON.stringify({[i]:x}))",[s.id,a]);slow.reload();old,s.pg=s.pg,slow;s.open();s.eq('same game after reload',slow.evaluate("i=>JSON.parse(localStorage.getItem('play'))[i]",s.id),a);sv=slow.locator('#pv').inner_text();slow.click('#px')
                slow.locator('[for=en]').click();s.open('en');en=slow.locator('#pv').inner_text();s.eq('English has no Swedish',[w for w in SVW if w in en.replace(s.sv,'').replace('Du','Du')],[]);s.shot('en%d'%i);s.eq('Swedish has no English',[w for w in ENW if w in sv.replace(s.en,'') and w not in s.o.get('same',[])],[]);slow.click('#px');slow.locator('[for=sv]').click();s.open();s.eq('back to Swedish',slow.locator('#pv').inner_text()[:60],sv[:60]);slow.context.close();s.pg=old;pg.reload()
            # phones
            for w,h in((390,760),(390,664),(375,553),(320,568),(430,840)):
                s.pg=pg=s.ctx(b,w,h,reduced_motion='reduce');pg.add_init_script("("+DRIVE+")()");pg.goto(U)
                for i,k in enumerate(s.o.get('big',sets[-1:])):
                    pg.evaluate("()=>{for(let i=0;i<2e5;i++)clearTimeout(i);localStorage.removeItem('play')}");pg.reload();s.open();s.start(**k)
                    for _ in range(40):
                        if pg.locator('.ko-me.cu').count():break
                        pg.evaluate("()=>document.querySelector('#ko-m').click()");pg.wait_for_timeout(5)
                    s.fits('%dx%d %d'%(w,h,i));s.shot('w%dx%d_%d'%(w,h,i));s.eq('hand in view %dx%d %d'%(w,h,i),pg.evaluate("()=>[...document.querySelectorAll('.ko-h .gc')].every(e=>e.getBoundingClientRect().bottom<=document.getElementById('pf').getBoundingClientRect().top+1)"),True);pg.click('#px')
                pg.context.close()
            # offline: the server is stopped, then the page is loaded again and a game is played
            srv=subprocess.Popen(['python3','-m','http.server',str(PORT),'--bind','127.0.0.1','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
            try:
                s.pg=pg=s.ctx(b,reduced_motion='reduce');pg.add_init_script("{let f=window.setTimeout;window.setTimeout=(g,m,...a)=>f(g,(m||0)/60,...a)};("+DRIVE+")()");pg.goto('http://127.0.0.1:%d/'%PORT);pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.wait_for_timeout(500);srv.terminate();srv.wait();pg.reload();s.open();s.start(**sets[0]);n=0
                for _ in range(30):pg.evaluate('TAP()');pg.wait_for_timeout(5)
                s.eq('offline',pg.locator('#ko').count(),1)
            finally:srv.poll() is None and srv.terminate()
            s.eq('page errors',s.err,[])
        print(s.id,'problems',s.bad);raise SystemExit(1 if s.bad else 0)
    def cname(s,c):return ['spader','hjärter','ruter','klöver'][c%54//13]+' '+['ess','2','3','4','5','6','7','8','9','10','knekt','dam','kung'][c%54%13] if c%54<52 else 'joker'
C=lambda t:['shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]

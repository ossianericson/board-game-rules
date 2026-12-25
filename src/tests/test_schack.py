# Chess against the computer on screen: both colors, whole games, undo, draw offer, leaving while it thinks, language, sizes
import os,json
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def eq(n,a,b):
    global bad
    if a!=b:bad+=1;print('FAIL',n,a,'want',b)
    else:print('ok',n)
sq=lambda s:(8-int(s[1]))*8+'abcdefgh'.index(s[0])
FIT="()=>[...document.querySelectorAll('.cbx,#pv .cap,#cb button,#pf button')].filter(e=>{let r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||!e.closest('#pf')&&(r.bottom>document.querySelector('#pf').getBoundingClientRect().top+1||r.top<document.querySelector('#pm').getBoundingClientRect().bottom-1)}).length"
# a random legal move by taps, as a person
STEP="""()=>{if(document.querySelector('.pro')){document.querySelector('.pro button').click();return 'tap'}if(document.querySelector('.pc'))return 'end';if(document.querySelector('#cd_').disabled)return 'wait';const B=[...document.querySelectorAll('#cb button')],o=[...document.querySelectorAll('#cb .ok,#cb .tk_')];if(o.length){o[Math.floor(Math.random()*o.length)].click();return 'tap'}B[Math.floor(Math.random()*64)].click();return 'tap'}"""
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664,m='reduce'):
        g=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').chess||null")
    def op(l='sv'):pg.click('.%s .pti[data-play=chess]'%l);pg.wait_for_timeout(40)
    def start(**k):
        if not pg.locator('#pgo').count():pg.click('#pn')
        for a,i in k.items():pg.click('[data-c=%s] [data-i="%d"]'%(a,i))
        pg.click('#pgo');pg.wait_for_timeout(30)
    ready=lambda:pg.wait_for_function("()=>document.querySelector('.pc')||!document.querySelector('#cd_').disabled",timeout=60000)
    tap=lambda s:pg.click('#cb [data-i="%d"]'%sq(s));row=lambda:pg.evaluate("[...document.querySelectorAll('#cb button')].slice(-8).map(e=>e.getAttribute('aria-label'))")
    def fen(f):
        q,w=f.split()[:2];a=[]
        for x in q.replace('/',''):a+=['.']*int(x) if x.isdigit() else [x]
        return dict(b=a,w=w=='w',c='',e=-1,h=0)
    def put(g,cpu=1,lv=1,h=()):
        P=[dict(n='Anna',c='white'),dict(n='',c='black',cpu=1)] if cpu else [dict(n='',c='white',cpu=1),dict(n='Anna',c='black')]
        pg.evaluate("z=>localStorage.setItem('play',JSON.stringify({chess:z}))",dict(g=g,P=P,v='s',lv=lv,h=list(h),l=None,seen=[],e=0));pg.reload();op()
    pg=ctx();op();eq('no seating against the computer',pg.locator('[data-c=v]').count(),0);pg.screenshot(path='/tmp/schack_setup.png');pg.click('[data-c=m] [data-i="0"]');eq('seating for two',(pg.locator('[data-c=v]').count(),pg.locator('[data-c=l]').count()),(1,0));pg.click('[data-c=m] [data-i="1"]')
    seen=set()
    for _ in range(14):
        start(m=1,l=0);ready();z=S();c=bool(z['P'][0].get('cpu'));seen.add(c);r=row();eq('own pieces at the bottom',all(('svart' if c else 'vit') in x for x in r if x[:2]!=('g8' if 0 else 'xx')),True) if len(seen)<3 else 0
        if c:eq('the computer has started',(len(z['h']),z['g']['w'],pg.locator('#cu_').is_disabled()),(1,False,True));pg.screenshot(path='/tmp/schack_black.png')
        if len(seen)==2:break
    eq('both colors come',len(seen),2)
    put(fen('4k3/8/8/8/8/8/4P3/4K3 w'));tap('e2');tap('e4');ready();eq('answered',(len(S()['h']),S()['g']['w']),(2,True));pg.click('#cu_');eq('undo takes back both',(len(S()['h']),S()['g']['b'][sq('e2')],pg.locator('#cu_').is_disabled()),(0,'P',True))
    pg.click('#cd_');eq('offer',pg.locator('#q1').inner_text(),'Erbjud remi');pg.click('#q1');eq('says no early',pg.locator('#pm').inner_text(),'Datorn vill spela vidare.');pg.click('#px')
    put(fen('4k3/8/8/8/8/8/QQ2P3/4K3 w'),h=['[{"w":true},null]']*40);pg.click('#cd_');pg.click('#q1');pg.wait_for_selector('.pc h3');eq('says yes when it is behind',pg.locator('.pc h3').inner_text(),'Remi');pg.click('#pno');pg.click('#px')
    put(fen('6k1/5ppp/8/8/8/8/8/K3R3 w'),cpu=0,lv=2);pg.wait_for_selector('.pc h3');eq('it gives checkmate',pg.locator('.pc h3').inner_text()+' '+pg.locator('.pc p').inner_text(),'Datorn vinner! Schack matt');pg.screenshot(path='/tmp/schack_mate.png');pg.click('#pag');ready();eq('colors change places',[bool(x.get('cpu')) for x in S()['P']],[False,True]);pg.click('#px')
    for lv in(0,1):
        op();start(m=1,l=lv);n=0
        while n<6000:
            n+=1;r=pg.evaluate(STEP)
            if r=='end':break
            if r=='wait':pg.wait_for_timeout(8)
            if n==60 and S():a=len(S()['h']);pg.click('#px');op();ready();eq('comes back',S() is None or len(S()['h'])>=a,True)
        eq('whole game, level %d'%lv,(r,S()),('end',None));print(pg.locator('.pc').inner_text().replace('\n',' ')[:80]);pg.click('#pno');pg.click('#px')
    # leaving while Hard thinks: the game waits, and goes on when it is opened again
    t=ctx(m='no-preference');pg=t;op();put(fen('r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N1BN2/PP3PPP/R2QKB1R w'),cpu=0,lv=2);pg.wait_for_timeout(200);eq('locked while it thinks',(pg.locator('#cu_').is_disabled(),pg.locator('#pm').inner_text()),(True,'Datorn tänker …'));pg.click('#px');z=S();pg.wait_for_timeout(1800);eq('nothing while closed',S(),z);op();ready();eq('then it moves',S()['g']['w'],False);pg.click('#px');pg.click('[for=en]');op('en');e=pg.locator('#pv').inner_text();eq('English',[w for w in('å','ä','ö','Dator','drar') if w in e],[]);pg.screenshot(path='/tmp/schack_en.png')
    for w,h in((320,568),(375,553),(430,840),(844,390)):pg=ctx(w,h);op();start(m=1,l=0);ready();eq('fits %dx%d'%(w,h),pg.evaluate(FIT),0);pg.screenshot(path='/tmp/schack_w%dx%d.png'%(w,h))
    eq('errors',err,[]);b.close();print('schack problems',bad);raise SystemExit(1 if bad else 0)

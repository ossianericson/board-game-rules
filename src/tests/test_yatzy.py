# Yatzy with computer players on screen: seats, whole games, undo, leaving, skip ahead, language, six seats on small phones, offline file
import os,json
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
FIT="""()=>{let v=document.getElementById('pb').getBoundingClientRect(),o=[];document.querySelectorAll('#pb *,#pf *').forEach(e=>{let r=e.getBoundingClientRect(),f=e.closest('#pf');if(r.width&&(r.right>innerWidth+1||r.left<-1||!f&&(r.bottom>v.bottom+2||r.top<v.top-2)||f&&r.bottom>innerHeight+1))o.push(e.tagName+'.'+e.className)});return o.slice(0,3)}"""
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664,m='reduce'):
        pg=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);return pg
    S=lambda pg:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').yatzy")
    def op(pg,seats,lang='sv'):
        pg.click('.%s [data-play=yatzy]'%lang);pg.wait_for_selector('#pgo')
        pg.click('[data-c=n] [data-i="%d"]'%(len(seats)-1))
        if len(seats)>1:[pg.click('[data-c=p%d] [data-i="%d"]'%(i,'h01'.index(k))) for i,k in enumerate(seats)]
    pg=ctx();op(pg,'h1');ok('a name only for the person',pg.locator('#pp [data-n]').count()==1);pg.screenshot(path='/tmp/yz_set.png');pg.fill('[data-n="0"]','Anna');pg.click('#pgo')
    n=0;undone=left=skipped=False;rolls=0
    while not pg.locator('#pag').count() and n<2500:
        n+=1;s=S(pg)
        if s and s['P'][s['t']].get('cpu'):
            if pg.locator('#yr').count() or pg.locator('tr.ok').count():ok('nothing to tap on the computer\'s turn',False);break
            if s['r'] and not left:left=True;pg.screenshot(path='/tmp/yz_cpu.png');pg.click('#px');pg.wait_for_timeout(80);pg.click('.sv [data-play=yatzy]');z=S(pg);ok('leaving on the computer\'s turn',z['r']>=s['r'] and (z['r']>s['r'] or z['D']==s['D']))
            elif left and n%3==0:pg.click('#yf',timeout=900) if pg.locator('#yf').count() else 0;skipped=True
            pg.wait_for_timeout(60);continue
        if not s:pg.wait_for_timeout(60);continue
        if pg.locator('#yr').is_enabled() and s['r']==0:
            f=[sum(x is not None for x in c) for c in s['S']]
            pg.click('#yr');rolls+=1;pg.wait_for_timeout(40);continue
        if pg.locator('tr.ok').count():
            before=S(pg);pg.locator('tr.ok').first.click()
            if not undone and pg.locator('#yu').count():undone=True;ok('undo before the computer rolls',[pg.click('#yu'),S(pg)['S']][1]==before['S']);pg.wait_for_timeout(2000);ok('the computer waits after undo',not S(pg)['P'][S(pg)['t']].get('cpu'))
    t=pg.locator('.pc').inner_text();ok('whole game to the end',rolls>=15 and 'vinner' in t or 'delar' in t,t.replace('\n',' ')[:90]);ok('skipped, left and undone',skipped and left and undone)
    pg.click('#pag');z=S(pg);ok('play again keeps the seats',[bool(q.get('cpu')) for q in z['P']]==[False,True] and z['P'][1]['lv']==1);pg.context.close()
    # records only by people
    pg=ctx();op(pg,'101');pg.click('#pgo');pg.wait_for_timeout(100);ok('only computers: skip to the end','slutet' in pg.inner_text('#yf'));pg.click('#yf');pg.wait_for_selector('#pag');ok('three computers by color, no record',all(c in pg.inner_text('.pc') for c in('Röd','Blå','Grön')) and 'rekord' not in pg.inner_text('.pc').lower() and not pg.evaluate("JSON.parse(localStorage.getItem('playSets')).yb"),pg.inner_text('.pc').replace('\n',' ')[:120]);ok('cleared',S(pg) is None);pg.context.close()
    # the choice depends only on the dice and the own column: other columns and names changed
    pg=ctx();op(pg,'h1');pg.click('#pgo');H=[]
    for k in range(3):
        st={'P':[{'n':'Bo%d'%k,'c':'red'},{'n':'','c':'blue','cpu':1,'lv':1}],'S':[[k*3 if i<5*k else None for i in range(15)],[None]*13+[20,None]],'t':1,'r':1,'D':[2,5,5,3,6],'H':[0]*5,'u':None,'l':None,'e':0}
        pg.click('#px');pg.wait_for_timeout(60);pg.evaluate("s=>localStorage.setItem('play',JSON.stringify({yatzy:s}))",st);pg.reload();pg.click('.sv [data-play=yatzy]');pg.wait_for_function("()=>{let s=JSON.parse(localStorage.getItem('play')).yatzy;return s.H.some(x=>x)}");H.append(S(pg)['H'])
    ok('same choice whatever the others have',H[0]==H[1]==H[2],H[0]);pg.context.close()
    # with motion: the computer throws, and a person can skip in the middle of a throw
    pg=ctx(m='no-preference');op(pg,'0h');pg.click('#pgo');pg.evaluate("0")
    s=S(pg)
    if not s['P'][s['t']].get('cpu'):pg.click('#yr');pg.wait_for_selector('tr.ok');pg.locator('tr.ok').first.click()
    pg.wait_for_function("()=>JSON.parse(localStorage.getItem('play')).yatzy.r>0");pg.wait_for_timeout(300);pg.screenshot(path='/tmp/yz_throw.png');pg.click('#yf');s=S(pg);ok('skip in the middle of a throw',s['t']==1 and s['r']==0 and sum(x is not None for x in s['S'][0])>=1 and pg.locator('#yr').is_enabled());pg.wait_for_timeout(2800);ok('nothing goes on afterwards',S(pg)==s);pg.context.close()
    # sizes and English
    for w,h in((320,568),(375,553),(390,664),(430,860)):
        pg=ctx(w,h);op(pg,'h01h10');pg.evaluate("window.scrollTo(0,0)");pg.click('#pgo');pg.wait_for_timeout(120);ok('six seats %dx%d'%(w,h),not pg.evaluate(FIT),pg.evaluate(FIT));pg.screenshot(path='/tmp/yz_%d.png'%w);pg.context.close()
    pg=ctx();pg.click('[for=en]');op(pg,'h1','en');pg.click('#pgo');s=S(pg)
    if not s['P'][s['t']].get('cpu'):pg.click('#yr');pg.wait_for_timeout(50);pg.locator('tr.ok').first.click()
    ok('English','The computer' in pg.inner_text('#pm') and pg.inner_text('#yf')=='Skip ahead',pg.inner_text('#pm'));pg.context.close()
print('yatzy screen problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

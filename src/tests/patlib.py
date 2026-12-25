# Shared screen test for the solitaires in PAT (t8_pat.js). See test_pyramid.py for how it is used
import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
FIT="()=>{let v=document.getElementById('pb').getBoundingClientRect();return [...document.querySelectorAll('#pb *,#pf *,#pm')].filter(e=>{let r=e.getBoundingClientRect();return r.width&&!e.closest('.kc .kf>*')&&(r.right>innerWidth+1||r.left<-1||e.closest('#pb')&&(r.bottom>v.bottom+2||r.top<v.top-2))}).slice(0,3).map(e=>e.className+' '+JSON.stringify(e.getBoundingClientRect()))}"
SVW=['Drag','Kvar','Tips','Ångra','å','ä','ö'];ENW=['Moves','Left','Hint','Undo','the ']
class Pat:
    def __init__(s,id,sv,en,key,**k):s.id,s.sv,s.en,s.key,s.o,s.bad,s.err=id,sv,en,key,k,0,[];s.all=k.get('all',52)
    def eq(s,n,a,b):
        if a!=b:s.bad+=1;print('FAIL',n,a,'want',b)
        else:print('ok',n)
    def ctx(s,w=390,h=664):
        g=s.b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion='reduce').new_page();g.on('pageerror',lambda e:s.err.append(str(e)));g.goto(U);return g
    def S(s):return s.pg.evaluate("i=>JSON.parse(localStorage.getItem('play')||'{}')[i]||null",s.id)
    def open(s,l='sv'):s.pg.click('.%s .pti[data-play=%s]'%(l,s.id));s.pg.wait_for_timeout(120)
    def start(s,**k):
        if not s.pg.locator('#pgo').count():s.pg.click('#pn')
        for a,i in k.items():s.pg.click('[data-c=%s] [data-i="%d"]'%(a,i))
        s.pg.click('#pgo');s.pg.wait_for_timeout(120)
    # piles as a dict, the rest of the cards face down in pile rest. o = choices
    def put(s,piles,rest,o,x=0):
        p=[list(piles.get(i,[])) for i in range(s.o['n'])];u={-c-1 if c<0 else c for a in p for c in a};p[rest]=p[rest]+[-c-1 for c in range(s.all) if c not in u]
        s.pg.evaluate("([i,z])=>localStorage.setItem('play',JSON.stringify({[i]:z}))",[s.id,dict(p=p,x=x,mv=0,o=o,h=[],e=0)]);s.pg.reload();s.open();s.pg.wait_for_timeout(150)
    def tap(s,c):
        x,y=s.pg.evaluate("c=>{let r=document.querySelector('.kc[data-k=\"'+c+'\"]').getBoundingClientRect();return [r.x+6,r.y+6]}",c);s.pg.mouse.click(x,y);s.pg.wait_for_timeout(40)
    def slot(s,i):r=s.pg.locator('.sl').nth(i).bounding_box();s.pg.mouse.click(r['x']+r['width']/2,r['y']+r['height']/2);s.pg.wait_for_timeout(40)
    def drag(s,c,t):
        f="c=>{let r=document.querySelector('.kc[data-k=\"'+c+'\"]').getBoundingClientRect();return [r.x+8,r.y+8]}";a=s.pg.evaluate(f,c);b=s.pg.evaluate(f,t) if isinstance(t,int) else (lambda r:[r['x']+8,r['y']+8])(s.pg.locator('.sl').nth(t[0]).bounding_box())
        s.pg.mouse.move(*a);s.pg.mouse.down();s.pg.mouse.move(b[0],b[1]+3,steps=6);s.pg.mouse.up();s.pg.wait_for_timeout(40)
    def pm(s):return s.pg.locator('#pm').inner_text()
    def shot(s,n):s.pg.screenshot(path='/tmp/%s_%s.png'%(s.id,n))
    def fits(s,n):s.eq('fits '+n,s.pg.evaluate(FIT),[])
    # follows the hints by tapping, n moves at most
    def hints(s,n):
        k=0
        for _ in range(n):
            if s.S() is None:s.pg.wait_for_selector('.pc',timeout=5000);break
            s.pg.click('#kh')
            if not s.pg.locator('.hi').count() or s.pg.locator('.pc').count():break
            e=s.pg.evaluate("p=>{let q=[...document.querySelectorAll('.hi')].sort((a,b)=>a.getBoundingClientRect().y-b.getBoundingClientRect().y)[0],r=q.getBoundingClientRect(),t=document.querySelector('.ht'),u=t&&t.getBoundingClientRect();return [[r.x+6,r.y+5],p&&u?[u.x+u.width/2,u.y+u.height/2]:null]}",bool(s.o.get('two')))
            s.pg.mouse.click(*e[0]);k+=1
            if e[1]:s.pg.mouse.click(*e[1])
            s.pg.wait_for_timeout(4)
        return k
    def run(s,extra):
        with sync_playwright() as p:
            s.b=p.chromium.launch();pg=s.pg=s.ctx()
            for l in('en','sv'):pg.locator('[for=%s]'%l).click();s.eq('button in the rules '+l,pg.locator('.%s .g[data-n="%s"] .pbt[data-play=%s]'%(l,s.key,s.id)).count(),1)
            s.open();s.eq('setup',pg.locator('.pc h3').inner_text(),s.sv);s.shot('setup');s.start();s.eq('cards',pg.locator('.kc').count(),s.all);s.shot('start');s.fits('start');a=S0=s.S()['p']
            pg.click('#pn');s.start();s.eq('shuffled',(S0!=s.S()['p'],any(len(q)>3 and [abs(c) for c in q] not in(sorted(abs(c) for c in q),sorted((abs(c) for c in q),reverse=True)) for q in S0)),(True,True));S0=s.S()['p'];s.hints(12);z=s.S();s.eq('moves were made',bool(z and z['mv']>0),True)
            if z:
                pg.click('#px');pg.reload();s.open();s.eq('same after reload',(s.S()['p'],s.S().get('x')),(z['p'],z.get('x')))
                while pg.evaluate("()=>JSON.parse(localStorage.getItem('play'))[Object.keys(JSON.parse(localStorage.getItem('play')))[0]].h.length"):pg.click('#ku')
                s.eq('undone to the start',s.S()['p'],S0)
            pg.click('#px');pg.click('[for=en]');s.open('en');e=pg.locator('#pm,#pf').all_inner_texts()+pg.locator('#pv header').all_inner_texts();s.eq('English',[w for w in SVW if w in ' '.join(e)],[]);pg.click('#pn');e=pg.locator('.pc').inner_text();s.eq('English help',[w for w in('å','ä','ö') if w in e],[]);pg.click('#pno');pg.click('#px');pg.click('[for=sv]');s.open();e=' '.join(pg.locator('#pm,#pf').all_inner_texts());s.eq('Swedish',[w for w in ENW if w in e],[]);pg.click('#px')
            pg.evaluate("i=>localStorage.setItem('play',JSON.stringify({[i]:{p:[[1]]}}))",s.id);pg.reload();s.open();s.eq('bad save',pg.locator('#pgo').count(),1);pg.click('#px')
            extra(s)
            for w,h in((320,568),(375,553),(390,664),(430,840),(844,390)):
                s.pg=pg=s.ctx(w,h);F=[]
                for k in s.o.get('sets',[{}]):
                    if not pg.locator('#pv').is_visible():s.open()
                    s.start(**k)
                    for _ in range(5):
                        s.hints(14)
                        if pg.locator('.pc').count():pg.click('#pno');F+=pg.evaluate(FIT);break
                        F+=pg.evaluate(FIT)
                    z=s.S()
                    if z:s.eq('no cards lost',sorted(-c-1 if c<0 else c for a in z['p'] for c in a),list(range(s.all)))
                s.eq('fits %dx%d'%(w,h),F[:2],[]);s.shot('w%dx%d'%(w,h));pg.context.close()
            s.eq('errors',s.err,[]);s.b.close();print(s.id,'problems',s.bad);raise SystemExit(1 if s.bad else 0)

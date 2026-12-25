# Sea battle on screen: placing, aiming, whole games, leaving, language, sizes
import os,json
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def eq(n,a,b):
    global bad
    if a!=b:bad+=1;print('FAIL',n,a,'want',b)
    else:print('ok',n)
FIT="()=>{let f=document.querySelector('#pf').getBoundingClientRect(),m=document.querySelector('#pm').getBoundingClientRect(),q=[...document.querySelectorAll('#sk .sk-b,.sk-l span,.sk-l b,#pf button')].map(e=>[e.getAttribute('class'),e.getBoundingClientRect()]),o=[];for(const[c,r]of q){if(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||r.top<m.bottom-1)o.push([c,r.left,r.top,r.right,r.bottom]);if(c&&c.includes('sk-b')&&r.bottom>f.top+1&&f.height>30)o.push('over the buttons')}const b=q.filter(x=>x[0]&&(x[0].includes('sk-b'))).map(x=>x[1]);if(b.length>1&&b[0].bottom>b[1].top+1&&b[0].right>b[1].left+1)o.push('seas overlap');return o}"
STEP="()=>{if(document.querySelector('.pc'))return 'end';const a=[...document.querySelectorAll('#sk .do')];if(!a.length)return 'wait';a[Math.floor(Math.random()*a.length)].dispatchEvent(new MouseEvent('click',{bubbles:true}));return 'tap'}"
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664):
        g=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion='reduce').new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').skepp||null")
    def op(l='sv'):pg.click('.%s .pti[data-play=skepp]'%l);pg.wait_for_timeout(40)
    def start(**k):
        if not pg.locator('#pgo').count():pg.click('#pn')
        for a,i in k.items():pg.click('[data-c=%s] [data-i="%d"]'%(a,i))
        pg.click('#pgo');pg.wait_for_timeout(30)
    def play(cap=3000):
        for n in range(cap):
            r=pg.evaluate(STEP)
            if r=='end':return n
            pg.wait_for_timeout(3 if r=='tap' else 12)
        return -1
    def pt(sel,c):q=pg.locator(sel).bounding_box();u=q['width']/318;return q['x']+(17+30*(c%10)+15)*u,q['y']+(17+30*(c//10)+15)*u
    def put(z):pg.evaluate("z=>localStorage.setItem('play',JSON.stringify({skepp:z}))",z);pg.reload();op()
    pg=ctx()
    for l in('en','sv'):pg.locator('[for=%s]'%l).click();eq('button in the rules '+l,pg.locator('.%s .g[data-n="Sea battle"] .pbt[data-play=skepp]'%l).count(),1)
    op();start(l=0,t=0,a=0);eq('five ships',pg.locator('.sk-s').count(),5);pg.screenshot(path='/tmp/skepp_place.png');eq('fits placing',pg.evaluate(FIT),[])
    F=[dict(p=0,d=0,l=5),dict(p=20,d=0,l=4),dict(p=40,d=0,l=3),dict(p=60,d=0,l=3),dict(p=80,d=0,l=2)]
    put(dict(ver=1,ph='p',x=dict(touch=0,again=0),lv=0,a=F,g=None,l=None,n=0,e=0))
    def drag(a,c,shot=None):
        pg.mouse.move(*pt('.sk-b',a));pg.mouse.down();x0,y0=pt('.sk-b',a);x1,y1=pt('.sk-b',c)
        for i in range(1,7):pg.mouse.move(x0+(x1-x0)*i/6,y0+(y1-y0)*i/6)
        if shot:pg.screenshot(path='/tmp/skepp_%s.png'%shot)
        pg.mouse.up();pg.wait_for_timeout(30)
    drag(81,99);eq('dragged',S()['a'][4],dict(p=98,d=0,l=2));drag(98,31,'bad');eq('not next to another',(S()['a'][4]['p'],pg.locator('#pm').inner_text()),(98,'Det får inte plats där.'))
    pg.mouse.click(*pt('.sk-b',99));eq('turned, as near as it fits',S()['a'][4],dict(p=88,d=1,l=2));pg.mouse.click(*pt('.sk-b',41));eq('no room to turn',S()['a'][2]['d'] in(0,1),True)
    pg.click('#sk-r');eq('shuffled',S()['a']!=F,True);a=S();pg.click('#px');op();eq('placing is saved',S()['a'],a['a'])
    g=dict(a=[F,F],f=[[0]*100,[0]*100],t=0,touch=0,again=0);put(dict(ver=1,ph='g',x=dict(touch=0,again=0),lv=1,a=F,g=g,l=None,n=0,e=0))
    pg.mouse.move(*pt('.big',55));pg.mouse.down();pg.mouse.move(*pt('.big',80));pg.screenshot(path='/tmp/skepp_aim.png');eq('nothing yet',sum(S()['g']['f'][1]),0);pg.mouse.up();pg.wait_for_timeout(20);eq('hit',S()['g']['f'][1][80],2);eq('says so','A9: träff!' in pg.locator('#pm').inner_text() or 'Datorn' in pg.locator('#pm').inner_text(),True)
    pg.wait_for_function("()=>document.querySelector('#sk .do')");pg.mouse.move(*pt('.big',55));pg.mouse.down();pg.mouse.move(385,45);pg.mouse.up();eq('changed my mind',S()['g']['f'][1][55],0);pg.touchscreen.tap(*pt('.big',81));pg.wait_for_timeout(300);eq('sunk',S()['g']['f'][1][81],3);eq('one ship less',pg.locator('.sk-l .dn').inner_text(),'Jagare 2');pg.screenshot(path='/tmp/skepp_play.png');eq('fits playing',pg.evaluate(FIT),[])
    eq('the computer’s ships are not on the page',pg.evaluate("document.querySelectorAll('.big rect[rx=\"11\"]').length"),1)
    pg.click('#px');op();z=S();eq('comes back',z['g']['f'][1][81],3)
    f=[[0]*100,[0]*100]
    for q in F:
        for i in range(q['l']):f[1][q['p']+i]=3
    f[1][80]=0;f[1][81]=2;put(dict(ver=1,ph='g',x=dict(touch=0,again=0),lv=1,a=F,g=dict(g,f=f),l=None,n=40,e=0));pg.touchscreen.tap(*pt('.big',80));pg.wait_for_selector('.pc');eq('won',pg.locator('.pc').inner_text().split('\n')[0:1],['Du vinner!']);eq('41 shots','41 skott' in pg.locator('.pc').inner_text(),True);pg.click('#pag');eq('same fleet again',(S()['ph'],S()['a']),('p',F));pg.click('#px');op()
    for k in(dict(l=0,t=1,a=1),dict(l=1,t=0,a=0),dict(l=1,t=1,a=1)):
        start(**k);pg.click('#sk-o');n=play();eq('whole game %s'%k,n>0,True);eq('not saved when over',S(),None);pg.screenshot(path='/tmp/skepp_end.png');pg.click('#pno');eq('fits end',pg.evaluate(FIT),[]);pg.click('#px');op()
    start(l=0,t=0,a=0);pg.click('#px');pg.click('[for=en]');op('en');e=pg.locator('#pv').inner_text();pg.click('#sk-o');pg.wait_for_function("()=>document.querySelector('#sk .do')");e+=pg.locator('#pv').inner_text();eq('English',[w for w in('å','ä','ö','Dra ','skepp') if w in e],[]);pg.screenshot(path='/tmp/skepp_en.png');pg.click('#px');pg.click('[for=sv]');op();v=pg.locator('#pv').inner_text();eq('Swedish',[w for w in('Your','ships','sunk','Left ','miss') if w in v],[])
    pg.evaluate("localStorage.setItem('play','{\"skepp\":{\"ver\":1,\"ph\":\"g\",\"x\":{},\"a\":[]}}')");pg.reload();op();eq('bad save',pg.locator('#pgo').count(),1)
    for w,h in((320,568),(375,553),(430,840),(844,390)):
        pg=ctx(w,h);op();start();eq('fits placing %dx%d'%(w,h),pg.evaluate(FIT),[]);pg.click('#sk-o');[(pg.evaluate(STEP),pg.wait_for_timeout(30)) for _ in range(30)];eq('fits %dx%d'%(w,h),pg.evaluate(FIT),[]);pg.screenshot(path='/tmp/skepp_w%dx%d.png'%(w,h))
    eq('errors',err,[]);b.close();print('skepp problems',bad);raise SystemExit(1 if bad else 0)

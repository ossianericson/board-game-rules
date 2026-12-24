# 3D dice on screen: drawn where their buttons are, right result, leaving during a roll, small phones
import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
# is there a die in the canvas at the middle of every die element, and how many are drawn faded
AT="""s=>{let c=document.querySelector(s+' .d3'),r=c.getBoundingClientRect(),g=c.getContext('2d'),k=c.width/r.width;return [...document.querySelectorAll(s+' .die.c3 .bx')].map(e=>{let b=e.getBoundingClientRect(),n=0,m=0;for(let x=.25;x<.8;x+=.1)for(let y=.25;y<.8;y+=.1){let a=g.getImageData((b.left+b.width*x-r.left)*k,(b.top+b.height*y-r.top)*k,1,1).data[3];n+=a>250;m+=a>60&&a<100}return n>20?1:m>20?.3:0})}"""
FIT="""()=>{let v=document.getElementById('pb').getBoundingClientRect(),o=[];document.querySelectorAll('#pb *,#pf *').forEach(e=>{let r=e.getBoundingClientRect(),f=e.closest('#pf');if(r.width&&!e.closest('svg')&&(r.right>innerWidth+1||r.left<-1||!f&&(r.bottom>v.bottom+2||r.top<v.top-2)||f&&r.bottom>innerHeight+1))o.push(e.tagName+'.'+e.className+Math.round(r.bottom)+'>'+Math.round(v.bottom))});return o.slice(0,3)}"""
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664,**k):
        pg=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,**k).new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);return pg
    S=lambda pg,k:pg.evaluate("k=>JSON.parse(localStorage.getItem('play')||'{}')[k]",k)
    lab=lambda pg,s:[int(x) if x.isdigit() else x for x in pg.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.getAttribute('aria-label'))",s)]
    idle="()=>{let b=document.querySelector('#yr');return b&&!b.disabled||document.querySelector('tr.ok')}"
    # yatzy, thrown over the table
    pg=ctx();pg.click('.sv [data-play=yatzy]');pg.click('#pgo');ok('dice from the start',pg.evaluate(AT,'#pv')==[1]*5)
    pg.click('#yr');pg.wait_for_timeout(450);ok('buttons wait',pg.is_disabled('#yr') and not pg.locator('tr.ok').count());ok('dice left their row',sum(pg.evaluate(AT,'#pv'))<3);pg.screenshot(path='/tmp/3_throw.png')
    D=S(pg,'yatzy');pg.wait_for_function(idle);ok('saved before the roll ends',D['D']==S(pg,'yatzy')['D']==lab(pg,'.yd .die') and D['r']==1,D['D']);ok('home again',pg.evaluate(AT,'#pv')==[1]*5)
    pg.click('.yd .die >> nth=1');pg.click('.yd .die >> nth=3');pg.screenshot(path='/tmp/3_keep.png');pg.click('#yr');pg.wait_for_timeout(300);z=S(pg,'yatzy');ok('kept dice stay',(z['D'][1],z['D'][3])==(D['D'][1],D['D'][3]))
    pg.click('#px');pg.wait_for_timeout(100);pg.click('.sv [data-play=yatzy]');ok('leaving gives no new throw',lab(pg,'.yd .die')==z['D'] and S(pg,'yatzy')['r']==2);pg.wait_for_timeout(300);ok('drawn after leaving',pg.evaluate(AT,'#pv')==[1]*5)
    pg.click('#yr');pg.wait_for_timeout(200);pg.click('#pn');pg.click('#pgo');pg.wait_for_timeout(2700);ok('new game during a roll',S(pg,'yatzy')['r']==0 and not pg.is_disabled('#yr') and pg.evaluate(AT,'#pv')==[1]*5);pg.context.close()
    # small phones, both games
    for w,h in((320,568),(375,553),(390,664),(390,760),(430,860),(844,390)):
        pg=ctx(w,h,reduced_motion='reduce')
        for g,r in(('yatzy','#yr'),('backgammon','#bs')):
            pg.click('.sv [data-play=%s]'%g)
            if g=='yatzy':pg.click('[data-c=n] [data-i="5"]')
            else:pg.click('[data-c=m] [data-i="0"]')
            pg.click('#pgo');pg.click(r);pg.wait_for_timeout(60);f=pg.evaluate(FIT);a=pg.evaluate(AT,'#pv');pg.screenshot(path='/tmp/3_%s_%dx%d.png'%(g,w,h));(ok if w<800 else print)('%s %dx%d'%(g,w,h),not f and all(a),a,f);pg.click('#px');pg.wait_for_timeout(80)
        pg.context.close()
    # backgammon, rolled where they are, whole turns with motion
    pg=ctx();pg.click('.sv [data-play=backgammon]');pg.click('[data-c=m] [data-i="0"]');pg.click('#pgo');pg.click('#bs')
    def turn():
        while not pg.locator('#br').count():
            if pg.locator('#bk_').is_enabled():pg.click('#bk_');break
            q=pg.evaluate("()=>{let c=document.querySelector('#pb circle[r=\"10\"]')||document.querySelector('#pb circle[r=\"11\"]')||document.querySelector('#pb circle[stroke=\"#2f9e44\"]');if(!c)return null;let r=c.getBoundingClientRect();return[r.x+5,r.y+5]}")
            if not q:q=pg.evaluate("()=>{let r=[...document.querySelectorAll('#pb rect[fill=\"#2f9e44\"]')][0].getBoundingClientRect();return[r.x+9,r.y+9]}")
            pg.mouse.click(*q)
    two=four=0
    for i in range(40):
        turn();y=pg.evaluate("document.querySelector('#pb svg').getBoundingClientRect().height");pg.click('#br');pg.wait_for_timeout(120)
        if i==0:ok('says who rolls',' slår.' in pg.inner_text('#pm'));pg.wait_for_timeout(280);pg.screenshot(path='/tmp/3_bgroll.png')
        X="document.querySelector('.bd .die').getBoundingClientRect().x";x=pg.evaluate(X);n=pg.locator('.bd .die').count();s=S(pg,'backgammon');pg.wait_for_selector('#bk_');l=lab(pg,'.bd .die');a=pg.evaluate(AT,'#pv')
        if n!=2 or l!=(s['d']*2 if s['d'][0]==s['d'][1] else s['d']) or len(l)==2 and (y!=pg.evaluate("document.querySelector('#pb svg').getBoundingClientRect().height") or x!=pg.evaluate(X)):ok('roll %d'%i,False,n,s['d'],l)
        if len(l)==4:
            four+=1
            if four==1:pg.screenshot(path='/tmp/3_bgdouble.png')
        else:two+=1
        if four and i>7:break
    ok('backgammon rolls',two and four,two,'ordinary',four,'doubles');pg.context.close()
    # the dice tool
    for th in('light','dark'):
        pg=ctx(390,844,color_scheme=th)
        def game(n):
            g=pg.locator('.sv .g[data-n="%s"]'%n);w=g.locator('.w')
            if not g.evaluate('e=>e.open'):g.locator('>summary').click()
            if not w.evaluate('e=>e.open'):w.locator('>summary').click()
            pg.wait_for_function("n=>document.querySelector('.sv .g[data-n=\"'+n+'\"]').contains(document.getElementById('pk'))",arg=n);pg.locator('.mt [data-v=dice]').click()
        for n in('Backgammon','Conan','Wingspan','The Quacks of Quedlinburg','Carcassonne','Uno'):
            game(n)
            if n=='Conan':[pg.click('.stp [data-t=%s][data-d="1"]'%t) for t in 'yyoo']
            if n=='Uno':[pg.click('.stp [data-t=k][data-d="1"]') for _ in range(8)]
            pg.click('#dq' if n=='Backgammon' else '#dr');pg.wait_for_timeout(350);pg.locator('#dw').scroll_into_view_if_needed()
            if n=='Conan':pg.screenshot(path='/tmp/3_%s_mid.png'%th)
            ok('no result yet '+n,pg.inner_text('#pk .res')=='');pg.wait_for_function("!document.querySelector('#dg').classList.contains('rl')")
            if n in('Conan','Wingspan'):pg.click('#dg .die >> nth=1')
            a=pg.evaluate(AT,'#pk');ok(th+' '+n,all(a) and (n!='Wingspan' or a[1]==.3),a,pg.inner_text('#pk .res'));pg.locator('#pk').screenshot(path='/tmp/3_%s_%s.png'%(th,n[:3]))
        for u in('4','8','10','12','20','6'):pg.click('#dt [data-v="%s"]'%u);pg.click('#dr');pg.wait_for_timeout(1800);a=pg.evaluate(AT,'#pk');v=lab(pg,'#dg .die');ok('D'+u,len(a)==10 and all(a) and all(1<=x<=int(u) for x in v) and pg.inner_text('#pk .res').endswith(' %d'%sum(v)),v);pg.click('#dg .die >> nth=2');pg.wait_for_timeout(80);pg.locator('#pk').screenshot(path='/tmp/3_%s_D%s.png'%(th,u));pg.click('#dm');pg.wait_for_timeout(1800);z=lab(pg,'#dg .die');ok('D%s, one rolled again'%u,z[:2]+z[3:]==v[:2]+v[3:])
        [pg.click('.stp [data-t=k][data-d="-1"]') for _ in range(9)];pg.click('#dt [data-v="20"]');pg.click('#dr');pg.wait_for_timeout(1800);ok('one die says its number',pg.inner_text('#pk .res')==str(lab(pg,'#dg .die')[0]));[pg.click('.stp [data-t=k][data-d="1"]') for _ in range(3)]
        pg.click('#dr');pg.wait_for_timeout(200);pg.locator('.mt button').first.click();pg.wait_for_timeout(1700);pg.locator('.mt [data-v=dice]').click();pg.wait_for_timeout(100);ok('tab change during a roll',all(pg.evaluate(AT,'#pk')));ok('no sideways scroll',pg.evaluate('document.documentElement.scrollWidth<=innerWidth'));pg.context.close()
print('dice3d screen problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

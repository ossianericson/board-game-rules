# Backgammon on screen: match, doubling cube, Crawford, level Hard, saved between games, two people, both languages, small phones
import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
FIT="""()=>{let v=document.getElementById('pb').getBoundingClientRect(),o=[],s=document.querySelector('#pb svg').getBoundingClientRect();if(s.bottom>v.bottom+1||s.right>innerWidth+1)o.push('board');document.querySelectorAll('#pm,#pm *,#pf button').forEach(e=>{let r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1))o.push(e.tagName+'.'+e.id)});if(s.height<250)o.push('small board '+s.height);return o}"""
def pos(a,b):
    z=[0]*26
    for x,n in a.items():z[x]=n
    for x,n in b.items():assert not z[25-x];z[25-x]=-n
    return {'b':z,'r':[0,0],'o':[15-sum(a.values()),15-sum(b.values())]}
START=pos({24:2,13:5,8:3,6:5},{24:2,13:5,8:3,6:5})
def st(**k):
    s={'g':START,'t':0,'P':[{'n':'Anna','c':'white'},{'n':'','c':'black','cpu':1}],'lv':3,'m':5,'cb':1,'cu':{'v':1,'o':-1},'sc':[0,0],'cf':0,'f':'r','d':None,'q':[],'u':[],'l':[],'e':0};s.update(k);return s
two=[{'n':'Anna','c':'white'},{'n':'Bo','c':'black'}]
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664,lang='sv',m='reduce'):
        pg=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);pg.click('[for=%s]'%lang);return pg
    S=lambda pg:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').backgammon")
    def put(pg,s,lang='sv'):
        if pg.locator('#px').count():pg.click('#px');pg.wait_for_timeout(60)
        pg.evaluate("s=>localStorage.setItem('play',JSON.stringify({backgammon:s}))",s);pg.reload();pg.click('.%s [data-play=backgammon]'%lang);pg.wait_for_timeout(60)
    # setup: off from the start, the cube is only offered in a match
    pg=ctx();pg.click('.sv [data-play=backgammon]');pr=lambda c:pg.locator('#pp [data-c=%s] [aria-pressed=true]'%c).inner_text() if pg.locator('#pp [data-c=%s]'%c).count() else None
    ok('one game from the start, no cube to choose',[pr('g'),pr('d'),pr('l')]==['1 (ett parti)',None,'Normal'],[pr('g'),pr('d'),pr('l')]);pg.click('#pp [data-c=g] [data-i="2"]');ok('the cube is off until chosen',pr('d')=='Nej');ok('match lengths and levels',pg.locator('#pp [data-c=g] button').all_inner_texts()==['1 (ett parti)','3','5','7'] and pg.locator('#pp [data-c=l] button').all_inner_texts()==['Lätt','Normal','Svår'])
    pg.click('#pgo');ok('no cube on the board without it',S(pg)['cb']==0 and S(pg)['m']==5 and not pg.locator('.bcu').count());pg.click('#pn');pg.click('#pp [data-c=d] [data-i="1"]');pg.click('#pp [data-c=l] [data-i="2"]');pg.screenshot(path='/tmp/bg_set.png');pg.click('#pgo');s=S(pg);ok('cube in the middle at 1',s['cb']==1 and s['lv']==3 and pg.locator('.bcu').get_attribute('aria-label')=='Dubblingstärning 1');ok('no doubling before the first roll',not pg.locator('#bd_').count())
    # a person doubles, the computer takes
    put(pg,st());ok('may double before the roll',pg.inner_text('#bd_')=='Dubbla till 2');pg.click('#bd_');ok('waits for the answer',S(pg)['f']=='d' and not pg.locator('#br').count());pg.screenshot(path='/tmp/bg_offer.png');pg.wait_for_selector('#br',timeout=8000);s=S(pg);ok('the computer takes and owns the cube',s['cu']=={'v':2,'o':1} and s['t']==0 and 'antar' in pg.inner_text('#pm'),pg.inner_text('#pm'));ok('only the owner doubles next',not pg.locator('#bd_').count());pg.screenshot(path='/tmp/bg_taken.png')
    # the computer drops
    win=pos({1:1},{1:1});put(pg,st(g=win));pg.click('#bd_');pg.wait_for_selector('#pag');t=pg.inner_text('.pc');s=S(pg);ok('the computer drops: 1 point',s['sc']==[1,0] and s['f']=='x' and 'lade sig' in t,t.replace('\n',' '))
    pg.click('#px');pg.wait_for_timeout(60);pg.reload();pg.click('.sv [data-play=backgammon]');pg.wait_for_selector('#pag');ok('leaving between two games keeps the match',S(pg)['sc']==[1,0] and S(pg)['m']==5);pg.click('#pag');s=S(pg);ok('next game',s['sc']==[1,0] and s['f']=='s' and s['cu']=={'v':1,'o':-1} and s['lv']==3)
    # the computer doubles
    put(pg,st(g=win,t=1));pg.wait_for_selector('#by_',timeout=8000);ok('the computer doubles a sure win','dubblar till 2' in pg.inner_text('#pm') and S(pg)['f']=='d',pg.inner_text('#pm'));pg.screenshot(path='/tmp/bg_answer.png');z=S(pg);pg.click('#px');pg.wait_for_timeout(60);pg.click('.sv [data-play=backgammon]');ok('still on offer after leaving',S(pg)==z and pg.locator('#by_').count()==1);pg.click('#bn_');pg.wait_for_selector('#pag');ok('dropping costs what the cube shows',S(pg)['sc']==[0,1])
    put(pg,st(g=win,t=1));pg.wait_for_selector('#by_',timeout=8000);pg.click('#by_');pg.wait_for_selector('#pag',timeout=15000);s=S(pg);ok('taking and losing costs double',s['sc']==[0,2] and s['cu']=={'v':2,'o':0},s['sc'])
    # Crawford, and doubling after it
    put(pg,st(P=two,sc=[3,2],f='m',d=[1,2],q=[1],g=win));pg.locator('#pb [data-x="1"]').click();pg.wait_for_selector('#pag');ok('says that the Crawford game is next','Crawford' in pg.inner_text('.pc') and S(pg)['sc']==[4,2],pg.inner_text('.pc').replace('\n',' '));pg.screenshot(path='/tmp/bg_end.png');pg.click('#pno');pg.click('#bx_');ok('back after looking at the board',pg.locator('#pag').count()==1);pg.click('#pag');s=S(pg);ok('Crawford game',s['cf']==1 and 'Crawford' in pg.inner_text('#pm'))
    for t in(0,1):s.update(f='r',t=t);put(pg,s);ok('nobody doubles in the Crawford game',pg.locator('#br').count()==1 and not pg.locator('#bd_').count())
    s.update(f='m',t=1,d=[1,2],q=[1],g=win);put(pg,s);pg.locator('#pb [data-x="1"]').click();pg.wait_for_selector('#pag');pg.click('#pag');s=S(pg);ok('after it the cube is back',s['cf']==2 and s['sc']==[4,3] and 'Crawford' not in pg.inner_text('#pm'))
    s.update(f='r',t=1);put(pg,s);ok('the one behind may double',pg.locator('#bd_').count()==1);s['t']=0;put(pg,s);ok('the one who needs a point has no use for it',not pg.locator('#bd_').count())
    # end of the match, with a gammon times the cube
    s=st(P=two,sc=[1,0],cu={'v':2,'o':0},f='m',d=[1,2],q=[1],g=pos({1:1},{13:15}));put(pg,s);pg.locator('#pb [data-x="1"]').click();pg.wait_for_selector('#pag');t=pg.inner_text('.pc');ok('gammon with the cube at 2 wins the match','vinner matchen' in t and '2 × 2 = 4' in t and '5 – 0' in t and pg.inner_text('#pag')=='Ny match' and S(pg) is None,t.replace('\n',' '));pg.click('#pag');s=S(pg);ok('new match from zero',s['sc']==[0,0] and s['m']==5 and s['cb']==1 and s['cf']==0)
    # two people on one phone: offer, take, drop
    put(pg,st(P=two));pg.click('#bd_');ok('the other person answers','Bo · anta eller lägg dig?' in pg.inner_text('#pm'),pg.inner_text('#pm'));pg.click('#by_');ok('back to the one who doubled',S(pg)['cu']=={'v':2,'o':1} and S(pg)['t']==0 and pg.locator('#br').count()==1)
    # an old saved game without a match
    o=st();[o.pop(k) for k in('m','cb','cu','cf')];o['lv']=2;put(pg,o);ok('old saved games open as a single game',S(pg)['f']=='r' and pg.locator('#br').count()==1);pg.context.close()
    # whole match against Hard, with random taps, in fast forward
    pg=ctx();pg.click('.sv [data-play=backgammon]');pg.click('#pp [data-c=g] [data-i="1"]');pg.click('#pp [data-c=d] [data-i="1"]');pg.click('#pp [data-c=l] [data-i="2"]');pg.click('#pgo')
    pg.evaluate("window.T0=setTimeout;window.setTimeout=(f,ms)=>T0(f,Math.min(ms,5));0");n=games=0;seen=set()
    while n<6000:
        n+=1;s=S(pg)
        if s:seen.add(s['f'])
        if pg.locator('#pag').count():
            games+=1;t=pg.inner_text('.pc')
            if 'matchen' in t:break
            pg.click('#pag');continue
        k=pg.evaluate("n=>{let q=s=>document.querySelector('#pv '+s),b;if((b=q('#bs')))return b.click(),1;if((b=q('#bd_'))&&n%5==0)return b.click(),1;if((b=q('#by_')))return b.click(),1;if((b=q('#br')))return b.click(),1;b=q('#bk_');if(b&&!b.disabled)return b.click(),1;let c=q('#pb circle[r=\"10\"]'),h=q('#pb rect[fill=\"#2f9e44\"]');if(h)return [...document.querySelectorAll('#pb [data-o]')].forEach(e=>e.dispatchEvent(new Event('click'))),1;if(c){c=c.getBoundingClientRect();document.elementFromPoint(c.x+5,c.y+5).dispatchEvent(new Event('click'));return 1}let a=[...document.querySelectorAll('#pb circle[r=\"11\"]')];if(a.length){c=a[n%a.length].getBoundingClientRect();document.elementFromPoint(c.x+5,c.y+5).dispatchEvent(new Event('click'));return 1}if(q('#bu')){q('#pb [data-x=\"25\"]').dispatchEvent(new Event('click'));return 1}return 0}",n)
        pg.wait_for_timeout(10 if k else 40)
    ok('a whole match against Hard',n<6000 and games>0,games,'games',t.replace('\n',' '),seen);pg.context.close()
    # sizes, and English
    for w,h in((320,568),(375,553),(390,664),(430,860)):
        pg=ctx(w,h)
        for nm,s in(('offer',st(f='d',P=[dict(two[0],n='Maximiliana Andersson'[:16]),two[1]],cu={'v':32,'o':0},m=7,sc=[5,5])),('bar',st(P=two,cf=1,g=dict(START,b=[v if i not in(6,1) else 0 for i,v in enumerate(START['b'])],r=[5,2]),cu={'v':16,'o':1})),('own',st(P=two,cu={'v':4,'o':0}))):
            put(pg,s);ok('%s %dx%d'%(nm,w,h),not pg.evaluate(FIT),pg.evaluate(FIT));pg.screenshot(path='/tmp/bg_%d_%s.png'%(w,nm))
        pg.context.close()
    pg=ctx(lang='en');put(pg,st(P=two),'en');ok('English',pg.inner_text('#bd_')=='Double to 2' and 'First to 5' in pg.inner_text('#pm'));pg.click('#bd_');ok('English answer',pg.locator('.bb button').all_inner_texts()==['Drop (−1)','Take'],pg.inner_text('#pm'));pg.context.close()
print('backgammon screen problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

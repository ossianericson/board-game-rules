import os,random
from playwright.sync_api import sync_playwright
random.seed(11)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
C=lambda t:['shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
bad=0
def eq(n,a,b):
    global bad
    if a!=b:bad+=1;print('FAIL',n,a,'want',b)
    else:print('ok',n)
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    c=b.new_context(viewport={'width':390,'height':760},locale='sv-SE',has_touch=True,reduced_motion='reduce');pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').holdem")
    def fits(n,scroll=False):
        o=pg.evaluate("()=>{let W=innerWidth,t=document.getElementById('hq'),o=[...document.querySelectorAll('#hq *,#pf *')].filter(e=>{let r=e.getBoundingClientRect(),q=e.closest('.hqp,.hqy'),z=q&&q.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1||e.closest('#pf')&&r.bottom>innerHeight+1||z&&r.right>z.right-1&&e!==q||e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1)}).slice(0,3).map(e=>e.tagName+'.'+e.className+' '+e.textContent);if(t.scrollHeight>t.clientHeight+1)o.push('scrolls '+t.scrollHeight+'>'+t.clientHeight);return o}")
        if scroll:o=[x for x in o if not x.startswith('scrolls')]
        eq('fits '+n,o,[])
    def shot(n):pg.screenshot(path='/tmp/h_%s.png'%n)
    def op():pg.click('.sv [data-play=holdem]')
    # a chosen hand: hands per seat, board, chips before the blinds. Seat 0 has the button. The page deals nothing itself
    def rig(hands,bd,c0,t=0,**k):
        n=len(hands);H=[C(h) for h in hands];B=C(bd);r=[x for x in range(52) if x not in sum(H,[])+B];dk=[r.pop(),B[0],B[1],B[2],r.pop(),B[3],r.pop(),B[4]];sb,bb=(0,1) if n==2 else (1,2);bt=[0]*n;bt[sb]=min(10,c0[sb]);bt[bb]=min(20,c0[bb])
        s=dict(ch=[c-x for c,x in zip(c0,bt)],ev=10,hn=1,D=0,sb=sb,bb=bb,pl=[0]*n,ph='bet',s0=c0,f=[0]*n,b=bt,tot=bt[:],lb=[-1]*n,la=[None]*n,ag=[0]*n,H=H,bd=[],dk=r+dk[::-1],st=0,rz=1,cur=20,mr=20,B=20,t=t,lv=1,S=1000,e=0);s.update(k)
        pg.evaluate("s=>{let p=JSON.parse(localStorage.getItem('play')||'{}');p.holdem=s;localStorage.setItem('play',JSON.stringify(p))}",s);pg.reload();op();pg.wait_for_timeout(60)
    done=lambda:pg.wait_for_selector('#hqq-n,#hqq-e',timeout=60000)
    # rules, search, start panel
    for l in('en','sv'):
        pg.locator('[for=%s]'%l).click();g=pg.locator('.%s .g[data-n*="hold\'em"]'%l);g.locator('>summary').click();eq('button in the rules '+l,g.locator('.pbt').count(),1);g.locator('>summary').click()
    pg.fill('.sv input[type=search]','poker');eq('search',"Texas hold'em" in pg.locator('.sv .pti:visible b').all_inner_texts(),True);shot('search');pg.fill('.sv input[type=search]','')
    op();shot('setup')
    for n in range(5):
        if n:pg.click('#pn')
        pg.click('[data-c=n] [data-i="%d"]'%n);pg.click('#pgo');pg.wait_for_timeout(50);eq('seats %d'%(n+1),(len(S()['ch']),pg.locator('.hqp').count(),sum(S()['ch'])+sum(S()['tot'])),(n+2,n+1,1000*(n+2)))
    # hidden cards are not in the page
    eq('hidden',pg.locator('.hqp .gc:not(.dn)').count(),0)
    # raise panel: limits
    rig(['As Ah','Ks 7h','Qs 2h'],'3s 4h 8d 9c Jd',[1000]*3);eq('buttons',pg.locator('.hqb3 button').all_inner_texts(),['Lägg dig','Syna 20','Höj …']);shot('turn');pg.click('[data-a=r]');eq('least',pg.locator('#hqq-r').inner_text(),'Höj till 40');eq('less off',pg.locator('#hqq-m').is_disabled(),True);pg.click('#hqq-p');eq('more',pg.locator('#hqq-r').inner_text(),'Höj till 60');shot('raise');fits('raise')
    pg.click('.hqr [data-v]:nth-child(3)');eq('pot raise',pg.locator('#hqq-r').inner_text(),'Höj till 70');pg.click('.hqr [data-v]:nth-child(4)');eq('all-in',pg.locator('#hqq-r').inner_text().replace('\u00a0',' '),'All-in 1 000');pg.click('#hqq-x');eq('cancel',pg.locator('.hqb3').count(),1)
    # double tap plays once
    pg.evaluate("()=>{let b=document.querySelector('[data-a=c]');b.click();b.click();b.click()}");eq('double tap',(S()['tot'][0],S()['t']),(20,1))
    # three pots, everyone all-in, through the page. The others are already in
    k=dict(ch=[400,0,0,600],b=[0,100,300,0],tot=[0,100,300,0],lb=[-1,100,300,-1],la=[None,['a',100],['a',300],None],cur=300,mr=200,f=[0,0,0,1],rz=3)
    rig(['Qs Qh','As Ah','Ks Kh','2c 7d'],'3s 4h 8d 9c Jd',[400,100,300,600],**k);eq('call only',(pg.locator('[data-a=c]').inner_text(),pg.locator('[data-a=r]').is_disabled()),('Syna 300',True));pg.click('[data-a=c]');pg.wait_for_timeout(100);eq('cards shown',pg.locator('.hqp .gc:not(.dn)').count(),4);shot('allin');done();eq('pots',(S()['ch'],[q['a'] for q in S()['pots']],S()['pl']),([100,300,400,600],[300,400],[0,0,0,0]));shot('pots');fits('pots');print(pg.locator('.hqs').inner_text(),'|',pg.locator('#pm').inner_text())
    # leave in the middle of an all-in, come back
    rig(['Qs Qh','As Ah','Ks Kh','2c 7d'],'3s 4h 8d 9c Jd',[400,100,300,600],**k);pg.click('[data-a=c]');pg.wait_for_timeout(1500);pg.click('#px');pg.reload();op();done();eq('resumed',S()['ch'],[100,300,400,600]);pg.click('#px');op();eq('resumed when done',pg.locator('#hqq-n').count(),1)
    # fold and skip
    rig(['2s 7h','As Ah','Ks Kh','Qc Qd'],'3s 4h 8d 9c Jd',[1000]*4);pg.click('[data-a=f]');pg.evaluate("()=>{window.K=document.querySelector('#hqq-k')}");pg.wait_for_timeout(700);eq('skip button stays',pg.evaluate("()=>K.isConnected"),True);pg.click('#hqq-k');done();eq('skip, chips add up',(sum(S()['ch']),S()['ch'][0]),(4000,1000));pg.click('#hqq-n');pg.wait_for_timeout(50);eq('next hand',(S()['hn'],S()['D']),(2,1))
    # out of the game
    rig(['2s 7h','As Ah','Ks 3h'],'3s 4c 8d 9c Jd',[500,1000,1000],ch=[500,0,980],b=[0,1000,20],tot=[0,1000,20],lb=[-1,1000,-1],la=[None,['a',1000],None],cur=1000,mr=980,f=[0,0,1]);eq('all-in call',pg.locator('[data-a=c]').inner_text(),'All-in 500');pg.click('[data-a=c]');pg.wait_for_selector('#hqq-e',timeout=20000);pg.click('#hqq-e');eq('place',pg.locator('.pc h3').inner_text(),'Du kom på plats 3 av 3');eq('not saved',S(),None);shot('end');pg.click('#pno');fits('after end');pg.click('#hqq-e');pg.wait_for_timeout(50);eq('again',(S()['hn'],len(S()['ch'])),(1,3))
    # win the game
    rig(['As Ah','Ks 3h'],'3s 4c 8d 9c Jd',[1000,1000],ch=[990,0],b=[10,1000],tot=[10,1000],lb=[-1,1000],la=[None,['a',1000]],cur=1000,mr=980);pg.click('[data-a=c]');pg.wait_for_selector('#hqq-e',timeout=20000);pg.click('#hqq-e');eq('won',pg.locator('.pc h3').inner_text(),'Du vann!');pg.click('#px')
    # a bad save must not lock the game
    pg.evaluate("()=>localStorage.setItem('play',JSON.stringify({holdem:{ch:[1]}}))");pg.reload();op();eq('bad save',pg.locator('#pgo').count(),1);pg.click('#px')
    # biggest table on phones, long texts and big numbers, showdown with side pots
    for w,h in((390,760),(375,553),(320,568)):
        pg.set_viewport_size({'width':w,'height':h});big=dict(hn=41,B=160,cur=1600,mr=1440,ch=[8000,0,0,0,0,12000],b=[0,300,600,900,1600,160],tot=[0,300,600,900,1600,160],lb=[-1,300,600,900,1600,-1],la=[None,['a',300],['a',600],['a',900],['a',1600],None],f=[0,0,0,0,0,1],rz=4)
        rig(['Ks Kh','Js Jh','Qs Qh','Td Tc','As Qd','2c 7d'],'3s 4h 4d 9c 3d',[8000,300,600,900,1600,12000],**big);fits('six %d'%w,h<600);shot('six%d'%w);pg.click('[data-a=c]');done();fits('six pots %d'%w,h<600);shot('sixend%d'%w)
        eq('own cards in view %d'%w,pg.evaluate("()=>{let t=document.getElementById('hq');t.scrollTop=0;let v=document.getElementById('pb').getBoundingClientRect(),y=document.querySelector('.hqy .gc').getBoundingClientRect();return y.bottom<=v.bottom+1}"),True)
        rig(['As Ah','Ks 7h','Qs 2h','2c 3c','4c 5c','6c 7c'],'3s 4h 8d 9c Jd',[1000]*6);pg.click('[data-a=c]');pg.wait_for_timeout(50);fits('plain six %d'%w);shot('plain%d'%w)
        rig(['As Ah','Ks 7h','Qs 2h','2c 3c','4c 5c','6c 7c'],'3s 4h 8d 9c Jd',[1000]*6);pg.click('[data-a=r]');fits('raise six %d'%w);shot('raise%d'%w)
        eq('own cards in view, raising %d'%w,pg.evaluate("()=>{let v=document.getElementById('pb').getBoundingClientRect(),y=document.querySelector('.hqy .gc').getBoundingClientRect();return y.bottom<=v.bottom+1}"),True)
    # a computer player with the button wins a big pot at showdown: name, cards and amount fit
    for w,h in((390,760),(375,553),(320,568)):
        pg.set_viewport_size({'width':w,'height':h});rig(['2c 7d','Js Jh','Ks Kh','As Ah','Qs Qh','Td Tc'],'3s 4h 8d 9c 3d',[12000]*6,D=3,sb=4,bb=5,hn=41,B=160,cur=12000,mr=11000,ch=[0,0,0,0,0,0],b=[12000]*6,tot=[12000]*6,lb=[12000]*6,la=[['a',12000]]*6,f=[0]*6,rz=4,ph='deal',t=-1);done();eq('dealer wins %d'%w,S()['w'][3],72000);fits('dealer wins %d'%w,h<600);shot('dealer%d'%w)
    pg.set_viewport_size({'width':390,'height':760})
    # whole games by random taps, with short waits
    pg.add_init_script("{let f=window.setTimeout;window.setTimeout=(g,m,...a)=>f(g,(m||0)/40,...a)}")
    G=0;hands=0
    for g in range(6):
        pg.evaluate("()=>localStorage.removeItem('play')");pg.reload();op();pg.click('[data-c=n] [data-i="%d"]'%(g%5));pg.click('[data-c=l] [data-i="%d"]'%(g%2));pg.click('[data-c=b] [data-i="0"]');pg.click('#pgo');tot=1000*(g%5+2);n=0
        while n<1500:
            n+=1
            if pg.locator('.pc').count():G+=1;break
            if pg.locator('#hqq-e').count():pg.evaluate("()=>{let e=document.querySelector('#hqq-e');if(e&&!document.querySelector('.pc'))e.click()}");continue
            s=S()
            if s:
                x=sum(s['ch'])+(0 if s['ph']=='done' else sum(s['tot']))
                if x!=tot or min(s['ch'])<0:eq('chips',(x,s['ch']),tot);break
            if s and s['ph']=='done' and s['hn']%10==0:fits('random')
            hands+=pg.evaluate("()=>{let k=[...document.querySelectorAll('#pf button:not([disabled])')];if(!k.length||document.querySelector('.pc'))return 0;let e=k[Math.floor(Math.random()*k.length)];e.click();return e.id==='hqq-n'?1:0}")
            pg.wait_for_timeout(8)
        pg.click('#px')
    eq('whole games',G,6);print('hands',hands)
    # English
    pg.evaluate("()=>localStorage.removeItem('play')");pg.reload();pg.locator('[for=en]').click();pg.click('.en [data-play=holdem]');t=pg.locator('.pc').inner_text();pg.click('#pgo');pg.wait_for_timeout(80);t+=pg.locator('#pv').inner_text();pg.wait_for_selector('.hqb3 [data-a=c],#hqq-n',timeout=20000)
    if pg.locator('[data-a=r]').count():pg.click('[data-a=r]');t+=pg.locator('#pv').inner_text();shot('en');pg.click('#hqq-x');pg.click('[data-a=c]')
    pg.wait_for_timeout(100);t+=pg.locator('#pv').inner_text();eq('English',[x for x in('Giv','mörk','Pott','Syna','Höj','Lägg',' giv ','marker','Du ','Par i','Stege','kort') if x in t],[])
    eq('page errors',err,[])
print('fel',bad);raise SystemExit(1 if bad else 0)

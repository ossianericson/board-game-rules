import os,json,random
from playwright.sync_api import sync_playwright
random.seed(3)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(w=390,h=760,m='reduce'):
        c=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m);g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U);return g
    pg=new();S=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('play')||'{}').kalaha")
    def ck(n,a,w):print(n,'ok' if a==w else ['FAIL',a,'want',w])
    def fits(n):
        o=pg.evaluate("()=>{let v=document.getElementById('pb').getBoundingClientRect(),o=[...document.querySelectorAll('#pb *,#pf *')].filter(e=>{let r=e.getBoundingClientRect(),f=e.closest('#pf');return r.width&&(r.right>innerWidth+1||r.left<-1||!f&&(r.bottom>v.bottom+1||r.top<v.top-1)||f&&r.bottom>innerHeight+1)}).map(e=>e.tagName+'.'+e.className);document.querySelectorAll('#ka .kb').forEach(e=>{let r=e.getBoundingClientRect();if(r.width<44||r.height<44)o.push('small '+r.width+'x'+r.height)});document.querySelectorAll('#ka .ks').forEach(e=>{let r=e.getBoundingClientRect();e.querySelectorAll('small,b').forEach(x=>{let z=x.getBoundingClientRect();if(z.top<r.top||z.bottom>r.bottom)o.push('store text')})});document.querySelectorAll('#ka [data-i]').forEach(e=>{let q=e.querySelector('svg').getBoundingClientRect();e.querySelectorAll('circle').forEach(c=>{let r=c.getBoundingClientRect();if(r.left<q.left-1||r.right>q.right+1||r.top<q.top-1||r.bottom>q.bottom+1)o.push('ball outside '+e.dataset.i)})});return o.slice(0,4)}");print(n,'fits' if not o else ['FAIL',o])
    seen=lambda:pg.evaluate("()=>[...document.querySelectorAll('#ka [data-i]')].map(e=>[+e.querySelector('b').textContent,e.querySelectorAll('circle').length])")
    board=lambda:[x[0] for x in seen()]
    def op(*ch):
        pg.click('.sv [data-play=kalaha]');pg.wait_for_selector('#pgo')
        for k,i in ch:pg.click('[data-c="%s"] [data-i="%d"]'%(k,i))
    def rig(bd,t=0,cpu=False,names=('Anna','Bo'),lv=1):
        P=[{'n':names[0],'c':'blue'},{'n':'' if cpu else names[1],'c':'red'}]
        if cpu:P[1]['cpu']=1
        bd=bd[:];k=6;bd[13]+=72-sum(bd);s=dict(b=bd,t=t,P=P,lv=lv,k=k,f=0,h=[],l=None,m='',e=0)
        pg.evaluate("s=>localStorage.setItem('play',JSON.stringify({kalaha:s}))",s);pg.reload();pg.click('.sv [data-play=kalaha]');pg.wait_for_timeout(30)
    tap=lambda i:pg.click('#ka [data-i="%d"]'%i)
    def rest():pg.wait_for_function("()=>document.querySelector('#pag')||(document.querySelectorAll('#ka .ok').length&&document.querySelector('#kh_').hidden)",timeout=30000)
    # rules in both languages, search, button from the rules
    for l in('en','sv'):
        pg.locator('[for=%s]'%l).click();g=pg.locator('.%s .g[data-n=Kalaha]'%l);g.locator('>summary').click();print(l,g.locator('.s:not(.x)').count(),'sections',g.locator('.chip').count(),'variants',g.locator('.pbt').inner_text())
        if l=='sv':g.screenshot(path='/tmp/k_rules.png')
        g.locator('.pbt').click();pg.wait_for_timeout(40);print(pg.locator('.pc h3').inner_text(),'|',pg.locator('.hlp ul').inner_text()[:60]);pg.click('#px');pg.wait_for_timeout(60);g.locator('>summary').click()
    pg.fill('.sv input[type=search]','mancala');print('search',pg.locator('.sv .pti:visible b').all_inner_texts(),pg.locator('.sv .g:visible .t').all_inner_texts());pg.fill('.sv input[type=search]','')
    # two players, each number of balls
    for i,k in enumerate((3,4,5,6)):
        op(('m',0),('k',i))
        if k==6:pg.screenshot(path='/tmp/k_setup.png')
        pg.click('#pgo');pg.wait_for_timeout(40);ck('start %d'%k,sorted(set(board())),[0,k]);fits('start %d'%k);pg.click('#px');pg.wait_for_timeout(60);pg.evaluate("localStorage.removeItem('play')");pg.reload()
    # rules on screen
    rig([6]*6+[0]+[6]*6+[0]);tap(7);print('wrong side:',pg.locator('#pm').inner_text());tap(0);rest();ck('extra turn',[board(),S()['t']],[[0,7,7,7,7,7,1]+[6]*6+[0],0]);print(pg.locator('#pm').inner_text());pg.screenshot(path='/tmp/k_extra.png')
    tap(0);print('empty bowl:',pg.locator('#pm').inner_text());pg.click('#kau');ck('undo',[board(),S()['t'],pg.locator('#kau').is_disabled()],[[6]*6+[0]+[6]*6+[0],0,True])
    rig([2,1,0,4,0,0,20,0,0,5,3,0,1,0]);tap(0);rest();b0=board();ck('capture',[b0[:7],b0[9],S()['t']],[[0,2,0,4,0,0,24],5,1]);print(pg.locator('#pm').inner_text())
    rig([0,0,0,0,0,1,30,2,0,0,0,0,4,30]);tap(5);pg.wait_for_selector('#pag');print('end:',pg.locator('.pc').inner_text().replace('\n',' '));ck('sweep',[board()[6],board()[13],S()],[37,35,None]);pg.click('#pno');pg.click('#kau');ck('undo after the end',[board()[5],S()['e']],[1,0]);tap(5);pg.wait_for_selector('#pag');pg.click('#pag');pg.wait_for_timeout(40);ck('again',[sorted(set(board())),S()['t']],[[0,6],1])
    rig([0,0,0,0,0,1,35,0,0,0,0,0,1,35]);tap(5);pg.wait_for_selector('#pag');print('37-35:',pg.locator('.pc p').inner_text())
    rig([6]*6+[0]+[6]*6+[0],names=('<img src=x>','B'*16));ck('escaped',pg.locator('#ka img').count(),0);fits('long names')
    # leave in the middle of sowing: the move is kept
    pg.close();pg=new(m='no-preference');rig([6]*6+[0]+[6]*6+[0]);tap(2);pg.wait_for_timeout(1000);mid=board();h=pg.locator('#kh_').inner_text();print('one at a time: in the hand',h,'on the board',sum(mid));ck('no ball lost on the way',sum(mid)+int(h),72);pg.screenshot(path='/tmp/k_mid.png');ck('undo locked while sowing',pg.locator('#kau').is_disabled(),True);tap(3);pg.click('#px');pg.wait_for_timeout(60);pg.click('.sv [data-play=kalaha]');pg.wait_for_timeout(60);ck('kept after closing',[board(),S()['t']],[[6,6,0,7,7,7,1,7,7,6,6,6,6,0],1])
    # every step adds exactly one ball
    pg.evaluate("()=>{window.LOG=[];new MutationObserver(()=>{let n=[...document.querySelectorAll('#ka [data-i] b')].map(e=>+e.textContent).join();if(LOG[LOG.length-1]!==n)LOG.push(n)}).observe(document.querySelector('#ka'),{childList:true,subtree:true})}");tap(9);rest();L=[list(map(int,x.split(','))) for x in pg.evaluate('LOG')];st=[[i for i in range(14) if a[i]!=c[i]] for a,c in zip(L,L[1:])];st=[x for x in st if x];ck('steps',st,[[9],[10],[11],[12],[13],[0],[1]]) 
    pg.close();pg=new()
    # full bowls and sizes
    for w,h in((390,760),(375,553),(320,568),(430,932),(844,390),(667,375),(820,1180)):
        pg.set_viewport_size({'width':w,'height':h});rig([1,8,15,22,3,0,9,2,7,1,2,1,1,0]);fits('%dx%d'%(w,h));pg.screenshot(path='/tmp/k_%d.png'%w)
    pg.set_viewport_size({'width':390,'height':760});rig([1,0,0,0,0,0,36,1,0,0,0,0,0,34]);fits('full stores');pg.screenshot(path='/tmp/k_full.png');pg.set_viewport_size({'width':844,'height':390});pg.wait_for_timeout(50);fits('turned');ck('turned',pg.locator('#ka.wi').count(),1);pg.set_viewport_size({'width':390,'height':760})
    # whole games against each level, saved and undone on the way
    pg.evaluate("localStorage.removeItem('play')");pg.reload()
    for lv in(0,1,2):
        op(('m',1),('l',lv),('k',3));pg.click('#pgo');n=0
        while n<200:
            rest()
            if pg.locator('#pag').count():break
            n+=1;s=S();assert sum(s['b'])==72 and s['t']==0 and s['b']==board(),s;assert all(a==c for a,c in seen())
            pg.locator('#ka .ok').nth(random.randrange(pg.locator('#ka .ok').count())).click()
            if n==4:rest();pg.click('#kau');ck('undo against the computer',S()['b'],s['b'])
            if n==6:rest();pg.reload();pg.click('.sv [data-play=kalaha]')
        print('level',lv,pg.locator('.pc').inner_text().replace('\n',' '),'moves',n);pg.click('#px');pg.wait_for_timeout(60)
    # English
    pg.locator('[for=en]').click();pg.click('.en [data-play=kalaha]');pg.click('#pgo');rest();t=pg.locator('#pv').inner_text();print('English','ok' if not any(x in t for x in('skål','Datorn','Ångra','spelar','kulor')) else ['FAIL',t]);pg.screenshot(path='/tmp/k_en.png')
    print('errors',err)

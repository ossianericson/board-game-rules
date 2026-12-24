# Score sheet for canasta: pairs and single players, red threes, first meld, wrong entries, undo, change, delete, old saves
import os
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def eq(n,a,b):
    global bad
    if a!=b: bad+=1;print('FAIL',n,a,b)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE',has_touch=True);pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    G='.sv .g[data-n="Canasta"]'
    def go(g=G):
        if pg.locator(g).get_attribute('open') is None:pg.locator(g+'>summary').click()
        if pg.locator(g+' .w').get_attribute('open') is None:pg.locator(g+' .w>summary').click()
        pg.locator('.mt [data-v=score]').click()
    T=lambda s:pg.locator(s).inner_text().replace('\n',' ').replace('\xa0',' ')
    tot=lambda:[x.replace('\xa0',' ') for x in pg.locator('[data-ct]').all_inner_texts()]
    first=lambda:pg.locator('[data-cm]').all_inner_texts()
    now=lambda k:T('[data-cq="%d"]'%k)
    def side(k,**f):
        pg.locator('[data-cs="%d"]'%k).tap()
        for i,x in f.items():pg.fill('#ca-'+i,str(x))
    def shot(n):pg.locator(G if pg.locator(G).is_visible() else G.replace('.sv','.en')).screenshot(path='/tmp/ca_%s.png'%n)
    go();eq('four players: pairs',(pg.locator('[data-cg=p]').get_attribute('aria-pressed'),pg.locator('[data-ct]').count()),('true',2))
    for i,n in enumerate(['Anna','Bo <b>','Cilla','Dan']):pg.fill('[data-nm="%d"]'%i,n)
    eq('names live',pg.locator('.fwt>div').first.inner_text().split('\n')[0],'Anna & Cilla');pg.locator('[data-fd="0"]').tap();eq('dealer',T('#cad'),'Giv 1: Anna ger');eq('first meld at 0',first(),['50','50']);shot('1')
    pg.locator('#cas').tap();eq('empty',T('#ck'),'Fyll i poängen först.')
    # a deal: 300 + 500 + 800 + 100 against red threes without a meld
    pg.locator('[data-cw="0"]').tap();side(0,me=300,nc=1);[pg.locator('[data-cd="1"][data-ci=r3]').tap() for _ in range(4)];eq('four red threes',(T('[data-cp=r3]'),now(0)),('800 p','1 700 p'));pg.locator('[data-cd="1"][data-ci=r3]').tap();eq('no more than four',pg.input_value('#ca-r3'),'4');shot('2')
    pg.locator('#can').tap();pg.fill('#ca-r3','1');eq('five red threes',T('#ck'),'Det finns bara 4 röda treor. Nu: 5');pg.locator('#cas').tap();eq('not saved',pg.locator('[data-ce]').count(),0);side(0,r3=2);side(1,r3=1,hd=95);eq('minus',(T('[data-cp=r3]'),now(1)),('−100 p, minus utan utlägg','−195 p'));eq('all well',T('#ck'),'')
    pg.locator('#cas').tap();eq('saved',(tot(),first(),T('#cad')),(['1 100','−195'],['50','15'],'Giv 2: Bo <b> ger'))
    # warnings that do not stop, and one that does
    pg.locator('[data-cw="1"]').tap();side(1,me=203);eq('odd sum and no canasta',T('#ck'),'Kort blir alltid jämna femtal. Det krävs en canasta för att gå ut.');side(1,me=0,mc=1);eq('canasta without cards',T('#ck'),'En canasta består av utlagda kort. Fyll i deras värde för Bo <b> & Dan');pg.locator('#cas').tap();eq('still one deal',pg.locator('[data-ce]').count(),1)
    side(1,me=400,mc=2);pg.locator('#cah').check();eq('hidden',now(1),'1 200 p');side(0,me=500);pg.locator('#cas').tap();eq('two deals',(tot(),first()),(['1 600','1 005'],['90','50']));shot('3')
    # change, undo, delete, close
    pg.locator('[data-ce="1"]').tap();eq('change',(T('#cad'),pg.locator('#cah').is_checked()),('Ändra giv 2: Bo <b> ger',True));side(0,me=600);pg.locator('#cas').tap();eq('changed',tot(),['1 700','1 005']);pg.locator('#cau').tap();eq('undone',tot(),['1 600','1 005']);pg.locator('[data-ce="0"]').tap();pg.locator('#cax').tap();eq('deleted',tot(),['500','1 200']);pg.locator('#cau').tap()
    side(1,me=55);pg.reload();go();eq('kept, half a deal too',(tot(),now(1)),(['1 600','1 005'],'55 p'))
    # tie at the goal goes on, then a winner
    side(1,me=3995);side(0,me=3400);pg.locator('#cas').tap();eq('tie',(tot(),pg.locator('.res').count(),'Lika, så spela' in T(G+' #pk')),(['5 000','5 000'],0,True));side(0,me=5);pg.locator('#cas').tap();eq('won',(tot(),T('.res'),pg.locator('#cas').count()),(['5 005','5 000'],'Anna & Cilla vinner!',0));shot('4')
    pg.locator('#cao').tap();pg.locator('#caen [data-v="7500"]').tap();eq('longer game',(pg.locator('.res').count(),pg.locator('#cas').count(),first()),(0,1,['120','120']));eq('kind of game is fixed once it has started',pg.locator('[data-cg]').count(),0)
    # new color keeps seat and points
    pg.locator('.mt [data-v=start]').click();pg.locator('.sws button').nth(0).click();pg.locator('.sws button').nth(7).click();pg.locator('.mt [data-v=score]').click();eq('color changed',(tot(),'Cilla' in T('.fwt>div:first-child')),(['5 005','5 000'],True))
    pg.locator('[for=en]').click();pg.wait_for_selector(G.replace('.sv','.en')+' #pk');pg.locator('.mt [data-v=score]').click();eq('english',(tot(),'deals' in T('#cad'),'First meld: 120' in T('.fwt')),(['5,005','5,000'],True,True));shot('5')
    pg.locator('#ng').tap();pg.locator('#ng').tap();eq('cleared',tot(),['0','0'])
    # three on their own
    pg.locator('[for=sv]').click();pg.wait_for_selector(G+' #pk');pg.locator('.mt [data-v=score]').click();pg.locator('[data-cg="3"]').tap();eq('three',(pg.locator('[data-ct]').count(),pg.locator('[data-nm]').count(),pg.locator('[data-cw]').count()),(3,3,4));[pg.fill('[data-nm="%d"]'%i,n) for i,n in enumerate(['A','B','C'])];pg.locator('[data-sw="0"]').tap();eq('swapped',[pg.input_value('[data-nm="%d"]'%i) for i in range(3)],['B','A','C'])
    pg.locator('[data-cw="2"]').tap();side(2,me=200,mc=1);eq('one canasta is enough',T('#ck'),'');side(0,me=100);pg.locator('#cas').tap();eq('three totals',tot(),['100','0','600']);pg.reload();go();eq('three kept',(tot(),T('#cad')[:6]),(['100','0','600'],'Giv 2:'))
    # someone leaves in the middle
    pg.locator('.mt [data-v=start]').click();pg.evaluate("()=>[...document.querySelectorAll('.sws button[aria-pressed=true]')][1].click()");pg.locator('.mt [data-v=score]').click();eq('two left',pg.locator('[data-ct]').count(),2)
    pg.locator('#ng').tap();pg.locator('#ng').tap();pg.locator('[data-cg="2"]').tap();pg.locator('[data-cw="0"]').tap();side(0,me=300,nc=1);eq('two need two canastas',T('#ck'),'Är ni två krävs två canastor för att gå ut.')
    pg.locator('[data-cg="4"]').tap();eq('four on their own',pg.locator('[data-ct]').count(),4);pg.locator('[data-cg=p]').tap();eq('pairs again',pg.locator('[data-ct]').count(),2)
    # a sheet saved by the old version: one entry per color
    pg.evaluate("localStorage.clear();localStorage.setItem('lang','sv');localStorage.setItem('tools',JSON.stringify({Canasta:{at:Date.now(),pl:[{n:'A',c:'red'},{n:'B',c:'blue'}],s:{v:{blue:{me:50}},r:[{red:{me:300,nc:1,go:1,r3:4},blue:{r3:0,hd:20}},{red:{me:100},blue:{me:200,go:2,mc:1}}]}}}))");pg.reload();go();eq('old save',(tot(),now(1)),(['1 800','680'],'50 p'))
    # narrow phone, long names
    pg.set_viewport_size({'width':320,'height':640});pg.evaluate("localStorage.clear();localStorage.setItem('lang','sv')");pg.reload();go();[pg.fill('[data-nm="%d"]'%i,'W'+'w'*23) for i in range(4)];pg.locator('[data-cw="0"]').tap();side(0,me=12345,nc=1);side(1,me=5,r3=4);pg.locator('#cas').tap();pg.locator('[data-ce="0"]').tap()
    eq('width 320',pg.evaluate("document.documentElement.scrollWidth"),320);eq('nothing sticks out',pg.evaluate("[...document.querySelectorAll('.fwr,.fwt>div,.pcs button,.fr,.fwg button')].filter(e=>e.scrollWidth>e.clientWidth+1).length"),0);shot('6')
    pg.evaluate("localStorage.clear();localStorage.setItem('players',JSON.stringify([{n:'A',c:'red'},{n:'B',c:'blue'}]));localStorage.setItem('lang','sv')");pg.reload();go();eq('two saved players: on their own',(pg.locator('[data-ct]').count(),pg.locator('[data-nm]').count()),(2,2));pg.locator('[data-cg=p]').tap();eq('others untouched',pg.evaluate("JSON.parse(localStorage.players).length"),2)
    print('canasta fel',bad,'errors',err);b.close()
raise SystemExit(1 if bad or err else 0)

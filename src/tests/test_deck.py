# The choice of card deck: in the start panel of every card game but Uno, shared, remembered, drawn at once
import os,re,glob
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20');bad=0
def eq(n,a,b):
    global bad
    if a!=b:bad+=1;print('FAIL',n,a,'want',b)
    else:print('ok',n)
COL="()=>{let e=document.querySelector('#pb .gc:not(.dn),#pb .kc:not(.dn) .kf');return e?getComputedStyle(e).backgroundColor:''}"
with sync_playwright() as p:
    b=p.chromium.launch();err=[];g=b.new_context(viewport={'width':375,'height':640},locale='sv-SE',has_touch=True,reduced_motion='reduce').new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(U)
    ids=g.evaluate("()=>[...document.querySelectorAll('.sv .pti')].map(b=>b.dataset.play)");K=g.evaluate("()=>[...document.querySelectorAll('.sv .pgg')].filter(x=>/Kortspel|Patiens/.test(x.querySelector('h3').textContent)).flatMap(x=>[...x.querySelectorAll('.pti')].map(b=>b.dataset.play))");want=set(K)-{'uno'}|{'blackjack','baccarat','holdem'};has=set()
    for i in ids:
        g.click('.sv .pti[data-play=%s]'%i);g.wait_for_timeout(40)
        if not g.locator('.pc').count():g.click('#pn')
        if g.locator('#kdx').count():has.add(i)
        g.click('#px');g.wait_for_timeout(20)
    eq('in every card game but Uno',sorted(has^want),[])
    op=lambda i:(g.click('.sv .pti[data-play=%s]'%i),g.wait_for_timeout(120))
    op('klondike');c0=g.evaluate(COL);g.click('#pn');g.click('#kdx summary');eq('five decks, four backs',[g.locator('[data-dd]').count(),g.locator('[data-bd]').count()],[5,4])
    eq('nothing sticks out',g.evaluate("()=>[...document.querySelectorAll('.pc *')].filter(e=>e.getBoundingClientRect().right>innerWidth).length"),0)
    seen={c0}
    for i in(1,2,3,4):g.click('[data-dd="%d"]'%i);seen.add(g.evaluate(COL));eq('pressed %d'%i,g.locator('[data-dd][aria-pressed=true]').get_attribute('data-dd'),str(i))
    eq('the cards change behind the panel',len(seen)>=4,True);g.click('[data-bd="2"]');g.click('[data-d=x]') if 0 else None;eq('panel still open',g.locator('#kdx').get_attribute('open') is not None,True)
    g.click('[data-c=d] [data-i="1"]');eq('open after another choice',g.locator('#kdx').get_attribute('open') is not None,True);g.click('#pno');g.click('#px');g.reload();dark=None
    for i in('hearts','klondike','blackjack','golf'):
        op(i)
        if g.locator('#pgo').count():g.click('#pgo');g.wait_for_timeout(200)
        eq('dark in '+i,[g.locator('#pv').get_attribute('data-kd'),g.locator('#pv').get_attribute('data-kb')],['4','2']);
        if g.evaluate(COL):eq('dark cards in '+i,g.evaluate(COL),'rgb(38, 43, 47)')
        g.click('#px')
    g.evaluate("()=>localStorage.setItem('kort','{\"d\":99}')");g.reload();op('klondike');eq('a bad choice gives the classic deck',g.locator('#pv').get_attribute('data-kd'),'0');g.click('#px')
    g.click('[for=en]');g.click('.en .pti[data-play=klondike]');g.click('#pn');g.click('#kdx summary');eq('English',g.locator('[data-dd]').all_inner_texts()[1].split('\n')[-1],'Four colors');eq('page errors',err,[])
print('deck problems',bad);raise SystemExit(1 if bad else 0)

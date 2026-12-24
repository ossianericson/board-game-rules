# Score sheet for bridge: a whole game, wrong entries, zones, undo, change, delete, variants, names
import os
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def eq(n,a,b):
    global bad
    if a!=b: bad+=1;print('FAIL',n,a,'want',b)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE',has_touch=True);pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    G='.sv .g[data-n="Bridge"]'
    def go(g=G):
        pg.locator(g+'>summary').click();pg.locator(g+' .w>summary').click();pg.locator('.mt [data-v=score]').click()
    T=lambda s:pg.locator(s).inner_text().replace('\n',' ').replace('\ufe0e','')
    tot=lambda:[pg.locator('[data-br="%d"]'%i).inner_text() for i in(0,1)]
    tap=lambda s:pg.locator(s).tap()
    def deal(ct,w,t,x=1,save=True):
        tap('[data-bn="%s"]'%ct[0]);tap('[data-bs="%d"]'%'cdhsn'.index(ct[1]));tap('[data-bw="%d"]'%w)
        if x>1:tap('#brx [data-v="%d"]'%x)
        tap('[data-bt="%d"]'%t)
        if save:tap('#brg')
    go()
    for i,n in enumerate(['Anna','Bo <b>','Cilla','Dan']):pg.fill('[data-nm="%d"]'%i,n)
    eq('names live','Bo <b> & Dan' in T('.fwt'),True)
    tap('[data-bd="0"]');eq('dealer',T('#brd'),'Giv 1: Anna ger och bjuder först');eq('zone 1',T('#brv'),'I zon: ingen')
    ck=lambda:T('#ck')
    tap('#brg');eq('empty',ck(),'Välj kontraktets nivå, 1 till 7.');tap('[data-bn="4"]');tap('#brg');eq('no suit',ck(),'Välj trumf eller sang.')
    tap('[data-bs="3"]');tap('#brg');eq('no declarer',ck(),'Välj spelförare.');tap('[data-bw="0"]');eq('leads',T('#brw'),'Bo <b> spelar ut, Cilla är träkarl.');tap('#brg');eq('no tricks',ck(),'Välj antal stick.')
    # the example in the rules
    tap('[data-bt="10"]');eq('preview',ck(),'4♠, precis hemma. 120 trick + 300 utgång. Anna & Cilla +420 p');pg.locator(G).screenshot(path='/tmp/br1.png');tap('#brg')
    eq('one',tot(),['420','0']);eq('deal 2',[T('#brd'),T('#brv'),pg.locator('.brz').count()],['Giv 2: Bo <b> ger och bjuder först','I zon: Anna & Cilla',1])
    deal('3n',2,8);eq('down vulnerable',tot(),['420','100']);eq('zone 3',T('#brv'),'I zon: Bo <b> & Dan')
    deal('2h',1,9,2,False);eq('doubled preview',ck(),'2♥ dubblat, +1. 120 trick + 500 utgång + 50 dubblat och hemma + 200 övertrick. Bo <b> & Dan +870 p');tap('#brg');eq('doubled',tot(),['420','970']);eq('zone 4',[T('#brv'),pg.locator('.brz').count()],['I zon: båda paren',2])
    tap('#bru');eq('undo',[tot(),T('#brd')],[['420','100'],'Giv 3: Cilla ger och bjuder först'])
    # change deal 1, undo the change, cancel, delete, undo that
    tap('[data-be="0"]');eq('change',[T('#brd'),T('#brv')],['Ändra giv 1: Anna ger och bjuder först','I zon: ingen']);tap('[data-bt="9"]');tap('#brg');eq('changed',tot(),['0','150'])
    tap('#bru');eq('undo change',tot(),['420','100']);tap('[data-be="1"]');tap('#brc');eq('cancel',tot(),['420','100'])
    tap('[data-be="0"]');tap('#bre');eq('delete',tot(),['0','100']);tap('#bru');eq('undo delete',tot(),['420','100'])
    # zone of a saved deal can be corrected
    tap('[data-be="0"]');tap('#brzb');tap('[data-bz="1"]');eq('zone picked',T('#brv'),'I zon: Anna & Cilla');tap('#brg');eq('zone corrected',tot(),['620','100']);tap('#bru')
    # passed out, on and off again
    tap('[data-bp="0"]');eq('passed',ck(),'Inga poäng. Nästa spelare ger.');tap('[data-bp="0"]');tap('#brg');eq('unpassed',ck(),'Välj kontraktets nivå, 1 till 7.');tap('[data-bp="0"]');tap('#brg');eq('after pass',[tot(),T('#brd')],[['420','100'],'Giv 4: Dan ger och bjuder först'])
    tap('[data-bn="1"]');pg.reload();go();eq('kept after reload',[tot(),T('#brd'),pg.locator('[data-bn="1"]').get_attribute('aria-pressed')],[['420','100'],'Giv 4: Dan ger och bjuder först','true'])
    # last deal, finish, go on with 8
    deal('1c',3,7,4,False);eq('redoubled preview',ck(),'1♣ redubblat, precis hemma. 80 trick + 50 delkontrakt + 100 redubblat och hemma. Bo <b> & Dan +230 p');tap('#brg');eq('redoubled part score',tot(),['420','330']);eq('finished',[T('.res'),pg.locator('#brg').count()],['Anna & Cilla vinner!',0]);pg.locator(G).screenshot(path='/tmp/br2.png')
    tap('#brn [data-v="8"]');eq('on',[T('#brd'),T('#brv'),pg.locator('.res').count()],['Giv 5: Anna ger och bjuder först','I zon: Anna & Cilla',0])
    tap('[data-bp="0"]');tap('#brg');eq('4 locked',pg.locator('#brn [data-v="4"]').is_disabled(),True)
    # variants change the zone of the next deal, not of saved ones
    def chip(t):pg.locator(G+' .chip',has_text=t).tap()
    eq('deal 6',T('#brv'),'I zon: Bo <b> & Dan');tap('#bru');tap('#bru');tap('#bru');eq('undo steps',T('#brd'),'Giv 3: Cilla ger och bjuder först')
    chip('Givarens par');eq('dealer zone',T('#brv'),'I zon: Anna & Cilla');chip('Aldrig');eq('never',[T('#brv'),tot()],['I zon: ingen',['420','100']]);chip('Aldrig');chip('Givarens par')
    chip('Ge om');eq('no pass button',pg.locator('[data-bp]').count(),0);chip('Ge om');chip('Robbert');eq('rubber note',pg.locator('#brr').count(),1);chip('Robbert')
    # change of color in the start tab keeps seats and pairs
    pg.locator('.mt [data-v=start]').click();pg.locator('.sws button').nth(0).click();pg.locator('.sws button').nth(7).click();pg.locator('.mt [data-v=score]').click();eq('color changed',[tot(),'Cilla' in T('.fwt > div:first-child'),'Dan' in T('.fwt > div:last-child')],[['420','100'],True,True])
    pg.locator('[for=en]').click();pg.wait_for_selector(G.replace('.sv','.en')+' #pk');pg.locator('.mt [data-v=score]').click();eq('english',[tot(),'deals and bids first' in T('#brd')],[['420','100'],True]);tap('#ng');tap('#ng');eq('cleared',tot(),['0','0'])
    # seats: swap; long names; narrow phone; big numbers; two saved players
    pg.set_viewport_size({'width':320,'height':640});[pg.fill('[data-nm="%d"]'%i,n) for i,n in enumerate(['W'*24,'B','C','D'])];tap('[data-sw="0"]');eq('swap',pg.locator('[data-nm="1"]').input_value(),'W'*24)
    deal('7n',1,0,4);deal('7n',1,13,4,False);eq('width 320',pg.evaluate("document.documentElement.scrollWidth"),320);eq('clipped',pg.evaluate("[...document.querySelectorAll('.brr,.brr *,.fwt>div,.fwg button,#brx button,.brl *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline').map(e=>e.outerHTML.slice(0,90))"),[]);eq('tap size',pg.evaluate("[...document.querySelectorAll('.fwg button,.brl button,.brr')].filter(e=>e.offsetHeight<44).length"),0);pg.locator(G.replace('.sv','.en')).screenshot(path='/tmp/br3.png')
    pg.evaluate("localStorage.clear();localStorage.setItem('players',JSON.stringify([{n:'A',c:'red'},{n:'B',c:'blue'}]));localStorage.setItem('lang','sv')");pg.reload();go();eq('two saved become four',pg.locator('[data-nm]').count(),4)
    # rules as read on the phone
    pg.set_viewport_size({'width':390,'height':844});pg.locator(G+' .w>summary').click();pg.evaluate("document.querySelectorAll('.sv .g[data-n=Bridge] .s:not(.x)').forEach(e=>e.open=true)");pg.locator(G).screenshot(path='/tmp/br4.png');eq('tables fit',pg.evaluate("[...document.querySelectorAll('.sv .g[data-n=Bridge] .tw')].filter(t=>t.scrollWidth>t.clientWidth+1).length"),0)
    print('bridge fel',bad,'errors',err);b.close()
raise SystemExit(1 if bad or err else 0)

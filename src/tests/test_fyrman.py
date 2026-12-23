# Score sheet for fyrmanswhist: a whole game, wrong entries, undo, change, delete, variants, names
import os
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def eq(n,a,b):
    global bad
    if a!=b: bad+=1;print('FAIL',n,a,b)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE',has_touch=True);pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    G='.sv .g[data-n="Fyrmanswhist"]'
    def go(g=G):
        pg.locator(g+'>summary').click();pg.locator(g+' .w>summary').click();pg.locator('.mt [data-v=score]').click()
    T=lambda s:pg.locator(s).inner_text().replace('\n',' ')
    tot=lambda:[pg.locator('[data-fw="%d"]'%i).inner_text() for i in(0,1)]
    def deal(k,w,t,save=True):
        pg.locator('#fwk [data-v="%d"]'%k).tap()
        if not k:pg.locator('[data-fr="%d"]'%w).tap()
        pg.locator('[data-ft="%d"]'%t).tap()
        if save:pg.locator('#fws').tap()
    go()
    for i,n in enumerate(['Anna','Bo <b>','Cilla','Dan']):pg.fill('[data-nm="%d"]'%i,n)
    eq('names live',T('.fwt'),'Anna & Cilla0 Bo <b> & Dan0'.replace('a0','a 0').replace('n0','n 0'))
    pg.locator('[data-fd="0"]').tap();eq('dealer',T('#fwd'),'Giv 1: Anna ger')
    pg.locator('#fws').tap();eq('empty',T('#ck'),'Välj spel eller nolo först.')
    # the example in the rules
    pg.locator('#fwk [data-v="0"]').tap();pg.locator('#fws').tap();eq('no red',T('#ck'),'Välj vem som visade rött.')
    pg.locator('[data-fr="2"]').tap();eq('leads',T('#fwl'),'Bo <b> spelar ut först.');pg.locator('#fws').tap();eq('no tricks',T('#ck'),'Välj antal stick.')
    pg.locator('[data-ft="8"]').tap();eq('preview',T('#ck'),'Bo <b> & Dan: 5 stick. Anna & Cilla +2 p.');pg.locator(G).screenshot(path='/tmp/fw1.png');pg.locator('#fws').tap()
    eq('one',tot(),['2','0']);eq('dealer 2',T('#fwd'),'Giv 2: Bo <b> ger')
    pg.locator('#fwk [data-v="1"]').tap();eq('nolo leads',T('#fwl'),'Cilla spelar ut först.');deal(1,0,4);eq('nolo',tot(),['5','0'])
    deal(0,2,5,False);eq('double',T('#ck'),'Bo <b> & Dan: 8 stick. Bo <b> & Dan +4 p (dubbelt, paret som visade rött förlorade).');pg.locator('#fws').tap();eq('lost',tot(),['5','4']);eq('dealer 4',T('#fwd'),'Giv 4: Dan ger')
    pg.locator('#fwu').tap();eq('undo',[tot(),T('#fwd')],[['5','0'],'Giv 3: Cilla ger'])
    # change deal 1, undo the change, delete it, undo that
    pg.locator('[data-fe="0"]').tap();eq('change',T('#fwd'),'Ändra giv 1: Anna ger');pg.locator('[data-ft="5"]').tap();pg.locator('#fws').tap();eq('changed',tot(),['3','4'])
    pg.locator('#fwu').tap();eq('undo change',tot(),['5','0'])
    pg.locator('[data-fe="0"]').tap();pg.locator('#fwc').tap();eq('cancel',tot(),['5','0'])
    pg.locator('[data-fe="0"]').tap();pg.locator('#fwx').tap();eq('delete',[tot(),T('#fwd')],[['3','0'],'Giv 2: Bo <b> ger']);pg.locator('#fwu').tap();eq('undo delete',tot(),['5','0'])
    deal(0,1,4);eq('three',tot(),['5','3']);pg.reload();go();eq('kept after reload',[tot(),T('#fwd')],[['5','3'],'Giv 4: Dan ger']);pg.locator(G).screenshot(path='/tmp/fw2.png')
    # variants change the same deals; 'Alla ger en gång' ends after four
    def chip(t):pg.locator(G+' .chip',has_text=t).tap()
    deal(0,0,6);eq('four',tot(),['5','5']);chip('Alla ger en');eq('tie',[T('.res'),pg.locator('#fws').count()],['Oavgjort!',0]);chip('Alla ger en')
    chip('Enkla');eq('single',tot(),['5','4']);chip('Enkla');chip('Minus');eq('minus',tot(),['2','2']);chip('Minus')
    chip('Vänster om');pg.locator('#fwk [data-v="0"]').tap();pg.locator('[data-fr="3"]').tap();eq('left leads',T('#fwl'),'Bo <b> spelar ut först.');chip('Vänster om');eq('right leads',T('#fwl'),'Cilla spelar ut först.')
    deal(0,3,0);eq('12',[tot(),pg.locator('.res').count()],[['5','12'],0]);deal(1,0,7);eq('won',[tot(),T('.res'),pg.locator('#fws').count()],[['5','13'],'Bo <b> & Dan vinner!',0]);pg.locator(G).screenshot(path='/tmp/fw3.png')
    pg.locator('#fwu').tap();eq('undo win',[tot(),pg.locator('.res').count()],[['5','12'],0])
    # change of color in the start tab keeps seats and pairs
    pg.locator('.mt [data-v=start]').click();pg.locator('.sws button').nth(0).click();pg.locator('.sws button').nth(7).click();pg.locator('.mt [data-v=score]').click();eq('color changed',[tot(),'Cilla' in T('.fwt > div:first-child'),'Dan' in T('.fwt > div:last-child')],[['5','12'],True,True])
    pg.locator('[for=en]').click();pg.wait_for_selector(G.replace('.sv','.en')+' #pk');pg.locator('.mt [data-v=score]').click();eq('english',[tot(),'deals' in T('#fwd')],[['5','12'],True]);pg.locator('#ng').tap();pg.locator('#ng').tap();eq('cleared',tot(),['0','0'])
    # seats: swap; long names; narrow phone; two saved players
    pg.set_viewport_size({'width':320,'height':640});[pg.fill('[data-nm="%d"]'%i,n) for i,n in enumerate(['Wwwwwwwwwwwwwwwwwwwwwwww','B','C','D'])];pg.locator('[data-sw="0"]').tap();eq('swap',pg.locator('[data-nm="1"]').input_value(),'W'+'w'*23)
    deal(0,1,3);eq('width 320',pg.evaluate("document.documentElement.scrollWidth"),320);eq('buttons',pg.evaluate("[...document.querySelectorAll('.fwr,.fwt>div')].filter(e=>e.scrollWidth>e.clientWidth+1).length"),0);pg.locator(G.replace('.sv','.en')).screenshot(path='/tmp/fw4.png')
    pg.evaluate("localStorage.clear();localStorage.setItem('players',JSON.stringify([{n:'A',c:'red'},{n:'B',c:'blue'}]));localStorage.setItem('lang','sv')");pg.reload();go();eq('two saved become four',pg.locator('[data-nm]').count(),4);eq('others untouched',pg.evaluate("JSON.parse(localStorage.players).length"),2)
    print('fyrmanswhist fel',bad,'errors',err);b.close()
raise SystemExit(1 if bad or err else 0)

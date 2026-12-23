import os
from playwright.sync_api import sync_playwright
import collections
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE');pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    def game(n):
        g=pg.locator('.sv .g[data-n="%s"]'%n)
        if not g.evaluate('e=>e.open'):g.locator('>summary').click()
        w=g.locator('.w')
        if not w.evaluate('e=>e.open'):w.locator('>summary').click()
        pg.wait_for_function("n=>document.querySelector('.sv .g[data-n=\"'+n+'\"]').contains(document.getElementById('pk'))",arg=n);pg.locator('.mt [data-v=dice]').click();return g
    def roll(sel='#dr'):
        pg.click(sel);pg.wait_for_function("!document.querySelector('#dg').classList.contains('rl')");return pg.locator('#pk .res').inner_text()
    def dist(n,calc):
        pg.evaluate("window.mm=window.matchMedia;window.matchMedia=()=>({matches:true});0");cnt=collections.Counter()
        for i in range(n):
            pg.evaluate("document.querySelector('#dr').click()")
            cnt.update(pg.evaluate("[...document.querySelectorAll('#dg .die')].map(e=>e.getAttribute('aria-label'))"))
        pg.evaluate("window.matchMedia=window.mm;0");t=sum(cnt.values());return {k:round(v/t*6,2) for k,v in sorted(cnt.items())}
    g=game('Backgammon');print('bg',[roll() for i in range(4)],roll('#dq'));g.screenshot(path='/tmp/d0.png');print('d6 per side x6',dist(600,0));pg.locator('[data-cu="0"]').click();print('cube',pg.locator('.cub').inner_text().replace('\n',' '),[pg.locator('[data-cu]').nth(i).is_disabled() for i in(0,1)])
    g=game('Conan');pg.locator('.stp [data-t=y][data-d="1"]').click();pg.locator('.stp [data-t=o][data-d="1"]').click();r=roll();print('conan',r,[x for x in pg.evaluate("[...document.querySelectorAll('#dg .die')].map(e=>e.getAttribute('aria-label'))")]);
    pg.locator('#dg .die').nth(0).click();pg.locator('#dg .die').nth(2).click();print('mark',pg.locator('#dm').inner_text());g.screenshot(path='/tmp/d1.png');keep=pg.evaluate("[1,3].map(i=>document.querySelectorAll('#dg .die')[i].getAttribute('aria-label'))");roll('#dm');print('others kept',keep==pg.evaluate("[1,3].map(i=>document.querySelectorAll('#dg .die')[i].getAttribute('aria-label'))"))
    for t in 'yor':
        for u in 'yor':
            while int(pg.locator('.stp output').nth('yor'.index(u)).inner_text())>(4 if u==t else 0):pg.locator('.stp [data-t=%s][data-d="-1"]'%u).click()
            while u==t and int(pg.locator('.stp output').nth('yor'.index(u)).inner_text())<4:pg.locator('.stp [data-t=%s][data-d="1"]'%u).click()
        print(' ',t,dist(500,0))
    g=game('Wingspan');roll();pg.locator('#dg .die').nth(1).click();print('wing',pg.locator('#pk .res').inner_text());g.screenshot(path='/tmp/d2.png');print(dist(500,0));cb=g.locator('.cb[data-k="Oceania Expansion|Wingspan"]');g.locator('label[for=%s]'%cb.get_attribute('id')).click();roll();print('oceania',dist(500,0))
    [pg.locator('#dg .die').nth(i).click() for i in range(5)];print(pg.locator('#pk .res').inner_text())
    g=game('The Quacks of Quedlinburg');print('quacks',roll(),dist(1500,0))
    g=game('Carcassonne');print('fly',roll(),dist(900,0));g=game('Uno');print('uno',pg.locator('#pk .pn').first.inner_text());pg.locator('#dt [data-v="20"]').click();[pg.locator('.stp [data-d="1"]').click() for i in range(6)];print(roll());g.screenshot(path='/tmp/d3.png');print('hist',pg.locator('#dh').inner_text());pg.click('#dr');pg.wait_for_timeout(900);print(pg.locator('#dh').inner_text())
    g=pg.locator('.sv .g[data-n="Pandemic"]');g.locator('>summary').click();g.locator('.chip',has_text='State of').click();game('Pandemic');print('hint',roll(),dist(1200,0))
    pg.evaluate("document.querySelectorAll('.g').forEach(g=>g.open=false)");pg.evaluate("scrollTo(0,0)");pg.screenshot(path='/tmp/d4.png');print('errors',err)

import os
from playwright.sync_api import sync_playwright
import random
random.seed(5)
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':760},locale='sv-SE',has_touch=True,reduced_motion='reduce');pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    S=lambda k:pg.evaluate("k=>JSON.parse(localStorage.getItem('play')||'{}')[k]",k)
    def fits(n):
        o=pg.evaluate("()=>{let v=document.getElementById('pb').getBoundingClientRect();return [...document.querySelectorAll('#pb *,#pf *')].filter(e=>{let r=e.getBoundingClientRect(),f=e.closest('#pf');return r.width&&(r.right>391||r.left<-1||!f&&(r.bottom>v.bottom+2||r.top<v.top-2)||f&&r.bottom>761)&&!e.closest('svg')}).slice(0,3).map(e=>e.tagName+'.'+e.className+' '+JSON.stringify(e.getBoundingClientRect()))}");print(n,'fits' if not o else o)
    def op(id,*ch):
        pg.evaluate("i=>{let g=document.querySelector('.sv [data-play='+i+']').closest('.g');if(g)g.open=true}",id);pg.click('.sv [data-play=%s]'%id);pg.wait_for_selector('#pgo')
        for k,i in ch:pg.click('[data-c="%s"] [data-i="%d"]'%(k,i))
    def out():pg.click('#px');pg.wait_for_timeout(70)
    # reversi vs hard
    op('reversi',('l',2));pg.click('#pgo');n=0
    while not pg.locator('#pag').count() and n<400:
        m=pg.locator('#rb .ok');k=m.count()
        if k:m.nth(random.randrange(k)).click()
        if n==14:pg.screenshot(path='/tmp/h_rev.png');fits('reversi')
        pg.wait_for_timeout(90);n+=1
    print('reversi',pg.locator('.pc').inner_text().replace('\n',' '));out()
    # backgammon vs computer, whole games
    op('backgammon',('l',1));pg.click('#pgo');n=0;games=0
    while games<2 and n<4000:
        n+=1
        if pg.locator('#pag').count():
            print('bg',pg.locator('.pc').inner_text().replace('\n',' '));games+=1
            if games<2:pg.click('#pag')
            continue
        st=S('backgammon')
        if n==60:pg.screenshot(path='/tmp/h_bg.png');fits('backgammon')
        if n==90:out();pg.click('.sv [data-play=backgammon]');pg.wait_for_timeout(60)
        if pg.locator('#bs').count():pg.click('#bs');continue
        if pg.locator('#br').count():pg.click('#br');pg.wait_for_timeout(60);continue
        if pg.locator('#bk_').count():
            if not pg.locator('#bk_').is_disabled():pg.click('#bk_');continue
            xs=pg.evaluate("()=>{let o=[];document.querySelectorAll('#pb [data-x]').forEach(r=>o.push(+r.dataset.x));return o}")
            before=str(st['g']);pg.locator('#pb [data-x="%d"]'%random.choice(xs)).click();
            g=pg.evaluate("()=>[...document.querySelectorAll('#pb circle[r=\"10\"]')].map(e=>+e.getAttribute('cy'))")
            hot=pg.locator('#pb rect[fill="#2f9e44"]').count()
            if hot:pg.locator('#pb [data-o]').nth(0 if pg.evaluate("()=>document.querySelectorAll('#pb rect[rx=\"4\"]')[0].getAttribute('fill')==='#2f9e44'") else 1).click()
            elif g:
                bx=pg.evaluate("()=>{let e=document.querySelector('#pb circle[r=\"10\"]').getBoundingClientRect();return[e.x+5,e.y+5]}");pg.mouse.click(*bx)
            continue
        pg.wait_for_timeout(120)
    print('bg loops',n);out()
    # chess: scripted scholar's mate, promotion, illegal move
    op('chess',('v',1));pg.fill('[data-n="0"]','Lisa');pg.click('#pgo');sq=lambda s:(8-int(s[1]))*8+'abcdefgh'.index(s[0]);tap=lambda s:pg.click('#cb [data-i="%d"]'%sq(s))
    tap('a1');print('stuck',pg.locator('#pm').inner_text());tap('e2');print('dots',pg.locator('#cb .ok').count());pg.screenshot(path='/tmp/h_chess.png');fits('chess');tap('e5');print('illegal',pg.locator('#pm').inner_text());
    for a,z in [('e2','e4'),('e7','e5'),('d1','h5'),('b8','c6'),('f1','c4'),('g8','f6')]:tap(a);tap(z)
    pg.click('#cu_');tap('g8');tap('f6');out();pg.click('.sv [data-play=chess]');pg.wait_for_timeout(60);tap('h5');tap('f7');pg.wait_for_timeout(1100);print('chess',pg.locator('.pc').inner_text().replace('\n',' '));pg.screenshot(path='/tmp/h_mate.png');pg.click('#pag')
    for a,z in [('a2','a4'),('b7','b5'),('a4','b5'),('a7','a6'),('b5','a6'),('c8','b7'),('a6','b7'),('h7','h6'),('b7','a8')]:tap(a);tap(z)
    print('promo',pg.locator('.pro button').count());pg.screenshot(path='/tmp/h_promo.png');pg.locator('.pro button').nth(2).click();g=S('chess')['g'];print('became',g['b'][0],'black to move',not g['w']);
    for a,z in [('h6','h5'),('g1','f3'),('h5','h4'),('g2','g3'),('h4','h3'),('f1','h3'),('g8','f6')]:tap(a);tap(z)
    tap('e1');print('castle offered',pg.locator('#cb [data-i="%d"].ok'%sq('g1')).count());tap('g1');g=S('chess')['g']['b'];print('castled',g[62],g[61],g[63]);out()
    # pairs with computer
    op('pairs',('n',1),('c',1),('l',2),('z',2));pg.click('#pgo');n=0
    while not pg.locator('#pag').count() and n<900:
        k=pg.evaluate("()=>{let o=[...document.querySelectorAll('#mg button:not(.op)')];return o.map(e=>+e.dataset.i)}")
        if k:pg.evaluate("i=>document.querySelector('#mg [data-i=\"'+i+'\"]').click()",random.choice(k))
        if n==20:pg.screenshot(path='/tmp/h_pairs.png');fits('pairs')
        pg.wait_for_timeout(60);n+=1
    print('pairs',pg.locator('.pc').inner_text().replace('\n',' '));out()
    # golf vs computer 3 rounds and 4 humans layout
    op('golf',('n',3));pg.click('#pgo');pg.wait_for_timeout(60);pg.screenshot(path='/tmp/h_golf4.png');fits('golf4');out();pg.click('.sv [data-play=golf]');pg.wait_for_timeout(60);pg.click('#pn');pg.click('[data-c="n"] [data-i="0"]');pg.click('#pgo');n=0;r=0
    while n<2500:
        n+=1
        if pg.locator('#pag').count():
            t=pg.locator('.pc').inner_text().replace('\n',' ');print('golf',t);
            if 'vinner!' in t or 'delar' in t:break
            pg.click('#pag');continue
        s=S('golf')
        if s:
            ids=[x['c'] for g in s['g'] for x in g]+s['st']+s['dc']+([s['hd']['c']] if s['hd'] else []);assert sorted(ids)==list(range(52)),len(ids)
        pg.evaluate("r=>{let k=[...document.querySelectorAll('#pb [data-k]')];if(k.length)k[Math.floor(r*k.length)].click()}",random.random())
        if n==25:pg.screenshot(path='/tmp/h_golf.png');fits('golf')
        pg.wait_for_timeout(40)
    out();pg.locator('.sv input[type=search]').fill('schack');print('search',pg.locator('.sv .pti:visible b').all_inner_texts());pg.fill('.sv input[type=search]','');print('all tiles',pg.locator('.sv .pti:visible').count())
    pg.evaluate("localStorage.removeItem('play')");pg.reload();pg.locator('[for=en]').click();pg.click('.en [data-play=chess]');print(pg.locator('.pc h3').inner_text(),pg.locator('#pgo').inner_text());pg.go_back();pg.wait_for_timeout(80);print('back closes',pg.locator('#pv').is_hidden())
    print('errors',err)

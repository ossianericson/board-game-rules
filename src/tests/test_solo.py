import os
from pw import sync_playwright
import sys,json
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':760},locale='sv-SE',has_touch=True);pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    S=lambda k:pg.evaluate("k=>JSON.parse(localStorage.getItem('play')||'{}')[k]",k)
    def fits(n):
        o=pg.evaluate("()=>{let v=document.getElementById('pb').getBoundingClientRect();return [...document.querySelectorAll('#pb *')].filter(e=>{let r=e.getBoundingClientRect();return r.width&&(r.right>391||r.left<-1||r.bottom>v.bottom+2||r.top<v.top-2)&&!e.closest('.kc')}).slice(0,3).map(e=>e.tagName+'.'+e.className+' '+JSON.stringify(e.getBoundingClientRect()))}");print(n,'fits' if not o else o)
    pg.screenshot(path='/tmp/g0.png')
    # solitaire
    for id in('klondike','freecell'):
        pg.click('.sv [data-play=%s]'%id);pg.wait_for_timeout(250);fits(id);pg.screenshot(path='/tmp/g_%s.png'%id)
        n=0
        for i in range(60):
            pg.click('#kh');h=pg.locator('.hi').count()
            if not h:break
            e=pg.evaluate("()=>{let e=document.querySelector('.kc.hi')||document.querySelector('.sl.hi');let r=e.getBoundingClientRect();return [r.x+12,r.y+8]}");pg.mouse.click(*e);n+=1;pg.wait_for_timeout(12)
        s=S(id);tot=sum(len(a) for a in s['p']);ids=sorted((-x-1 if x<0 else x) for a in s['p'] for x in a);print(id,'taps',n,'moves',s['mv'],'cards',tot,ids==list(range(52)));pg.wait_for_timeout(250);pg.screenshot(path='/tmp/g_%s2.png'%id)
        for i in range(400):
            if pg.evaluate("()=>{let b=JSON.stringify(JSON.parse(localStorage.getItem('play')))[0];document.querySelector('#ku').click();return 0}"):pass
        pg.click('#px');pg.wait_for_timeout(100);assert pg.locator('#pv').is_hidden()
    # the button Finish once clashed with the kalaha board and covered half the screen
    pg.evaluate("()=>{let p=[...Array(13)].map(()=>[]);for(let s=0;s<4;s++)for(let r=0;r<13;r++)p[r<12?9+s:s].push(s*13+r);localStorage.setItem('play',JSON.stringify({klondike:{p,mv:3,o:{d:1},h:[],e:0}}))}");pg.reload();pg.click('.sv [data-play=klondike]');pg.wait_for_timeout(200);print('finish button',pg.locator('#kfin').bounding_box()['height']<60);pg.click('#kfin');pg.wait_for_timeout(1500);print('finished',pg.locator('.pc h3').inner_text());pg.click('#pno');pg.click('#px')
    # drag test
    pg.click('.sv [data-play=klondike]');pg.wait_for_timeout(200)
    # yatzy 2 players, whole game
    pg.click('#px');pg.wait_for_timeout(80);pg.click('.sv [data-play=yatzy]');pg.wait_for_timeout(100);pg.screenshot(path='/tmp/g_yset.png');pg.fill('[data-n="0"]','Anna');pg.click('#pgo');pg.evaluate("window.matchMedia=()=>({matches:true});0")
    for t in range(30):
        pg.click('#yr');pg.wait_for_timeout(60)
        if t==9:
            pg.click('.yd .die >> nth=0');pg.click('.yd .die >> nth=2');h=pg.evaluate("[...document.querySelectorAll('.yd .die')].map(e=>e.getAttribute('aria-label'))");pg.screenshot(path='/tmp/g_yatzy.png');fits('yatzy');pg.click('#yr');pg.wait_for_timeout(60);h2=pg.evaluate("[...document.querySelectorAll('.yd .die')].map(e=>e.getAttribute('aria-label'))");print('kept',h[0]==h2[0],h[2]==h2[2])
            bf=S('yatzy');pg.locator('tr.ok').first.click();pg.click('#yu');af=S('yatzy');print('undo',bf['D']==af['D'],bf['r']==af['r'],bf['S']==af['S'])
        if t==12:pg.click('#px');pg.wait_for_timeout(60);pg.click('.sv [data-play=yatzy]')
        best=pg.evaluate("()=>{let r=[...document.querySelectorAll('tr.ok')].sort((a,b)=>+b.querySelector('em').textContent-+a.querySelector('em').textContent)[0];return r.dataset.c}");pg.click('tr[data-c="%s"]'%best)
    pg.wait_for_timeout(60);print('yatzy end',pg.locator('.pc').inner_text().replace('\n',' '));pg.screenshot(path='/tmp/g_yend.png');pg.click('#pno');pg.click('#px');pg.wait_for_timeout(80);print('cleared',S('yatzy'))
    print('errors',err)

import os
from playwright.sync_api import sync_playwright
import re
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch()
    n=b.new_context(java_script_enabled=False).new_page();n.goto(U);print('noJS hidden:',n.locator('.w').first.is_visible()==False)
    c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE',has_touch=True);pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    pg.locator('.sv .top>summary').click();pg.wait_for_selector('#pk .go');pg.locator('.nm input').nth(0).fill('Anna');pg.locator('.nm input').nth(1).fill('<b>Eva</b>')
    pg.screenshot(path='/tmp/w0.png',full_page=False)
    # pointer must agree with result
    bad=0;res={}
    pg.evaluate("matchMedia=()=>({matches:true})")
    for i in range(200):
        pg.evaluate("document.querySelector('#spin').click()");pg.wait_for_function("document.querySelector('.res').textContent!==''")
        r=pg.evaluate("""()=>{let a=+document.querySelector('#rot').getAttribute('transform').match(/rotate\\(([\\d.]+)/)[1],n=document.querySelectorAll('.nm').length,i=Math.floor((((360-a%360)%360))/(360/n));let x=document.querySelectorAll('.nm input')[i];return [x.value||x.placeholder,document.querySelector('.res').textContent]}""")
        if r[0]+' börjar!'!=r[1]:bad+=1
        res[r[1]]=res.get(r[1],0)+1
    print('mismatch',bad,res)
    pg.click('#ord');print('order',pg.locator('.ord li').all_inner_texts())
    G=[x for x in pg.locator('.sv .g .t').all_inner_texts()]
    out=[]
    for i in range(len(G)):
        g=pg.locator('.sv .g').nth(i);g.locator('>summary').click()
        w=g.locator('.w')
        if w.count():
            w.locator('>summary').click();pg.wait_for_selector(f'.sv .g:nth-of-type(n) .w[open] #pk .go')
            out.append((G[i],[pg.locator('.sws button').nth(k).get_attribute('aria-label') for k in range(pg.locator('.sws button').count())],pg.locator('.nm input').count(),pg.locator('#pk .pn').all_inner_texts(),pg.evaluate('document.documentElement.scrollWidth'),pg.locator('#pk').count()))
            if G[i] in('Agricola','Robo Rally: 30th Anniversary'):g.screenshot(path='/tmp/'+('wa' if G[i]=='Agricola' else 'wr')+'.png')
        g.locator('>summary').click()
    for o in out:print(o)
    # fingers, via touch
    pg.locator('.sv .top>summary').click();pg.wait_for_selector('#pk .tabs');pg.locator('.tabs button').nth(1).click();bx=pg.locator('#pad').bounding_box();cd=c.new_cdp_session(pg)
    pg.locator('#pad').scroll_into_view_if_needed();bx=pg.locator('#pad').bounding_box()
    cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':bx['x']+70+k*70,'y':bx['y']+110+(k%2)*90,'id':k} for k in range(4)]});pg.wait_for_timeout(3300)
    print('fingers',pg.locator('.res').inner_text(),pg.locator('#pad i').all_inner_texts());pg.screenshot(path='/tmp/wf.png');cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    pg.locator('.tabs button').nth(2).click();print(pg.locator('.qc').inner_text());pg.click('#nq');print(pg.locator('.qc').inner_text())
    pg.locator('[for=en]').click();pg.wait_for_timeout(200);print('en',pg.locator('.en .top #pk').count(),pg.locator('.qc').inner_text())
    pg.reload();pg.locator('.en .top>summary').click();pg.wait_for_selector('.nm input');print('remembered',[pg.locator('.nm input').nth(k).input_value() for k in range(pg.locator('.nm input').count())])
    print('errors',err)

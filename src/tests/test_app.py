import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch()
    c=b.new_context(viewport={'width':390,'height':844},java_script_enabled=False);pg=c.new_page();pg.goto(U)
    print('noJS en',pg.locator('main.en').is_visible(),pg.locator('main.sv').is_visible())
    pg.locator('[for=sv]').click();print('noJS sv',pg.locator('main.en').is_visible(),pg.locator('main.sv').is_visible());pg.screenshot(path='/tmp/s0.png')
    for c in pg.locator('main.sv .rl .cat>summary').all():c.click()
    for i,(nm,x,secs) in enumerate([('Agricola','Farmers of the Moor',['Stora förbättringar','Poäng']),('Puerto Rico','Nya byggnader',['Violetta byggnader','Roller']),('Vändtia','7 är genomskinlig',['Din tur','Specialkort'])]):
        g=pg.locator('.sv .g',has=pg.locator('.t',has_text=nm)).first;g.locator('> summary').click();g.locator('.chip',has_text=x).first.click();g.locator('.x:visible > summary').first.click()
        for s in secs:g.locator('.s:not(.x) > summary').get_by_text(s,exact=True).first.click()
        g.screenshot(path=f'/tmp/s{i+1}.png');g.locator('> summary').click()
    c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE');pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    print('sv phone starts',pg.locator('main.sv').is_visible(),pg.title())
    pg.fill('.sv input[type=search]','sandmask');print('search',pg.locator('.g:visible .t').all_inner_texts());pg.fill('.sv input[type=search]','')
    print('all',pg.locator('.g:visible').count())
    g=pg.locator('.sv .g').first;g.locator('>summary').click();g.locator('.chip').first.click();pg.locator('[for=en]').click()
    print('after switch: open',pg.locator('.en .g[open] .t').all_inner_texts(),'ticked',pg.locator('.en .cb:checked').count(),pg.title())
    pg.reload();print('reload keeps en',pg.locator('main.en').is_visible(),pg.locator('.cb:checked').count())
    # old saved ticks still work
    pg.evaluate("localStorage.setItem('exp',JSON.stringify({'Prelude|Terraforming Mars':true}))");pg.reload();print('old tick',pg.locator('.cb:checked').count())
    for l in('en','sv'):
        pg.locator(f'[for={l}]').click()
        print(l,pg.evaluate("()=>{document.querySelectorAll('.cb').forEach(c=>c.checked=true);document.querySelectorAll('details').forEach(d=>d.open=true);return [document.documentElement.scrollWidth,[...document.querySelectorAll('.tw')].filter(t=>t.scrollWidth>t.clientWidth+1).map(t=>t.closest('.g').querySelector('.t').textContent+':'+t.closest('.s').querySelector('summary').textContent+' '+(t.scrollWidth-t.clientWidth))]}"))
    print('errors',err)

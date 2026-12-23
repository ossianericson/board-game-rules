import os
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE');pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.clock.install();pg.goto(U)
    T=lambda s:pg.clock.run_for(int(s*1000))
    S=lambda:(pg.locator('#tmn').inner_text(),pg.locator('#tmt').inner_text(),pg.locator('#tms').inner_text())
    B=lambda:pg.locator('#tbar').inner_text().replace('\n',' ') if pg.locator('#tbar').is_visible() else 'dold'
    pg.evaluate("window.beeps=0;window.AO=BaseAudioContext.prototype.createOscillator;BaseAudioContext.prototype.createOscillator=function(){window.beeps++;return window.AO.call(this)};0")
    g=pg.locator('.sv .g[data-n="Wingspan"]');g.locator('>summary').click();g.locator('.w>summary').click();T(.3)
    pg.locator('.nm input').nth(0).fill('Anna');pg.locator('.nm input').nth(1).fill('Eva');pg.click('#ord');o=pg.locator('.ord li span:not(.dot)').all_inner_texts();print('order',o);pg.click('#tt');T(.3)
    print('timer order same',pg.locator('.mv li span:not(.dot)').all_inner_texts()==o,pg.locator('.big output').inner_text());g.screenshot(path='/tmp/t0.png')
    pg.click('.mv button >> nth=0');print('moved',pg.locator('.mv li span:not(.dot)').all_inner_texts()[:2]);pg.click('.mv button >> nth=0')
    pg.click('#tr');print('longer',pg.locator('.big output').inner_text());pg.click('#tl')
    pg.click('#tg');T(1);print('start',S(),B());pg.screenshot(path='/tmp/t1.png')
    T(30);print('31s',S());pg.screenshot(path='/tmp/t2.png');T(28);print('59s',S(),pg.evaluate('beeps'));T(4);print('63s',S(),'beeps',pg.evaluate('beeps'));pg.screenshot(path='/tmp/t3.png')
    T(20);print('no more beeps',pg.evaluate('beeps'));pg.click('#tmb');T(.3);print('next',S(),S()[0]==o[1]);T(10);pg.click('#tmb');T(5);print('third',S());pg.click('#tu');T(.3);print('undo',S(),'expect 45 left');print([x.replace('\n',' ') for x in pg.locator('#tpl button').all_inner_texts()])
    pg.click('#tp');T(100);print('paused',S());g.locator('.s:not(.x)>summary').nth(4).click();pg.mouse.wheel(0,1400);T(.5);print('bar',B());pg.click('#bp');T(5);print('bar runs',B());pg.click('#bk');T(1);print('bar next',B());pg.screenshot(path='/tmp/t4.png')
    g.locator('>summary').click();T(1);print('game closed',B());pg.locator('[for=en]').click();T(.5);print('english',B())
    pg.reload();T(1);print('after reload',B());pg.clock.run_for(4*3600*1000);pg.reload();T(1);print('4 h later',B())
    # bank
    pg.locator('[for=sv]').click();g=pg.locator('.sv .g[data-n="Agricola"]');g.locator('>summary').click();g.locator('.w>summary').click();T(.3);pg.locator('.mt [data-v=timer]').click();pg.locator('#tm [data-v=bank]').click();print('bank',pg.locator('.big output').inner_text());pg.click('#tg');T(60);pg.click('#tmb');T(120);print(S(),[x.replace('\n',' ') for x in pg.locator('#tpl button').all_inner_texts()]);pg.locator('#tpl button').nth(3).click();T(1);print('jump',S());g.screenshot(path='/tmp/t5.png');pg.click('#te');T(.3);print('ended',pg.locator('#tg').count(),B())
    g.locator('>summary').click();g=pg.locator('.sv .g[data-n^="Robo"]');g.locator('>summary').click();g.locator('.w>summary').click();T(.3);pg.locator('.mt [data-v=timer]').click();print('robo',pg.locator('#tm [aria-pressed=true]').inner_text(),pg.locator('.big output').inner_text());pg.click('#tg');T(50);print(S());pg.click('#tmb');T(1);print('restart',S())
    print('beeps/errors',err)

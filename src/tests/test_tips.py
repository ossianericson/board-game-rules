# Tips in every game against the computer: offered on the person's turn only, says something, puts rings on the screen, plays nothing and fits on small phones. And the whole rules page inside every game
import json,re,sys
from pw import sync_playwright
from pathlib import Path
U='file://'+str(Path(__file__).resolve().parents[2]/'index.html');bad=[];errs=[]
def ok(n,v,x=''):
    print('ok' if v else 'FAIL',n,'' if v else x)
    if not v:bad.append(n)
# no opponent that thinks (chance only), a memory game, and the solitaires, which have a button of their own
NONE=set('baccarat craps roulette sicbo pairs klondike freecell spider canfield rovare golfpat idioten pyramid skorpion tripeaks yukon'.split())
# in these the tip marks dice or fills in the row, which is saved
MARKS={'yatzy','tiotusen','koden'}
ROLL=('#bs','#br','#yr','#fi-g','#tt-g','#tb-g','#sk-o')
SEE="""()=>{let p=document.querySelector('#pv').getBoundingClientRect(),r=[...document.querySelectorAll('#tpr i')].map(e=>e.getBoundingClientRect()),m=document.querySelector('#pm').getBoundingClientRect(),h=document.querySelector('#pv header').getBoundingClientRect(),b=document.querySelector('#pb'),f=document.querySelector('#pf').getBoundingClientRect();
return {n:r.length,out:r.filter(q=>q.left<p.left-6||q.right>p.right+6||q.top<h.bottom-2||q.bottom>p.bottom+6).length,wide:document.querySelector('#pm').scrollWidth>innerWidth+1,low:Math.round(f.bottom-innerHeight),t:document.querySelector('#pm').innerText.replace(/\\s+/g,' ').trim()}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(w=390,h=664,lang='sv'):
        pg=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion='reduce').new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.goto(U)
        if lang=='en':pg.locator('[for=en]').click()
        return pg
    def op(pg,g,l='sv'):pg.evaluate("a=>document.querySelector('.'+a[1]+' .pti[data-play='+a[0]+']').click()",[g,l])
    def start(pg,g):
        for k in range(1,6):
            if pg.locator('.pc [data-c=p%d]'%k).count():pg.locator('.pc [data-c=p%d] button'%k).nth(1).click()
        if g=='golf':pg.click('.pc [data-c=n] button')
        if pg.locator('#pgo').count():pg.click('#pgo')
    # plays on until a tip is offered
    def wait(pg,g,n=420):
        for i in range(n):
            if pg.locator('#pm .tipb').count():return True
            if g=='blackjack' and pg.locator('#pf .go').count():pg.locator('#pf .go').first.click()
            for q in ROLL:
                e=pg.locator(q)
                if e.count() and e.is_enabled() and not re.search('Hoppa|Skip',e.inner_text()):e.click();break
            if i%12==11 and not pg.locator('#pm .tipb').count():# nothing to choose between, or the game is over: do the only thing there is
                for q in('#pag:visible','#pgo:visible','#ko-f .go','#hqq-n:visible','#hqq-e:visible','#ko-h .gc:not(.ej):not([disabled])','#fi .do'):
                    e=pg.locator(q)
                    if e.count() and e.first.is_enabled():e.first.dispatch_event('click');break
            pg.wait_for_timeout(50)
        return False
    save=lambda pg,g:pg.evaluate("g=>JSON.stringify(JSON.parse(localStorage.getItem('play')||'{}')[g])",g)
    pg=page();G=pg.evaluate("()=>[...new Set([...document.querySelectorAll('.sv .pti')].map(b=>b.dataset.play))]");T=[g for g in G if g not in NONE];ok('48 games have tips',len(T)==48,len(T));pg.context.close()
    for w,h,lang in((390,664,'sv'),(375,553,'en'),(320,568,'sv')):
        pg=page(w,h,lang);head='Tips · ' if lang=='sv' else 'Hint · ';miss=[];say=[];ring=[];out=[];moved=[];fit=[]
        for g in T:
            op(pg,g,lang);start(pg,g)
            if not wait(pg,g):miss.append((g,pg.inner_text('#pm')[:60]));pg.click('#px');continue
            a=save(pg,g);pg.click('#pm')
            try:pg.wait_for_function("()=>{let t=document.querySelector('#pm').innerText;return document.querySelector('#tpr')&&!/ …$/.test(t.trim())}",timeout=9000)
            except Exception:say.append((g,pg.inner_text('#pm')[:80]));pg.click('#px');continue
            pg.wait_for_timeout(330);x=pg.evaluate(SEE)
            if not x['t'].startswith(head) or len(x['t'])<len(head)+3 or 'undefined' in x['t'] or 'NaN' in x['t']:say.append((g,x['t']))
            if not x['n']:ring.append((g,x['t']))
            if x['out']:out.append((g,x))
            if x['wide'] or x['low']>1:fit.append((g,x))
            if g not in MARKS and save(pg,g)!=a:moved.append(g)
            pg.click('#px')
            if pg.locator('#tpr').count():out.append((g,'ring left'))
        n='%d x %d %s: '%(w,h,lang);ok(n+'offered in every game',not miss,miss);ok(n+'says something',not say,say);ok(n+'a ring',not ring,ring);ok(n+'inside the screen',not out,out);ok(n+'fits',not fit,fit);ok(n+'nothing is played',not moved,moved);pg.context.close()
    # follow the tip by tapping the rings: the computer's move is allowed, so the game goes on
    pg=page()
    for g in('fyra','reversi','whist','gurka','kalaha'):
        op(pg,g);start(pg,g);wait(pg,g);a=save(pg,g);pg.click('#pm');pg.wait_for_selector('#tpr i');r=pg.evaluate("()=>{let q=document.querySelector('#tpr i').getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]}");pg.mouse.click(*r);pg.wait_for_timeout(60);ok('follow the tip in '+g,save(pg,g)!=a and not pg.locator('#tpr').count());pg.click('#px')
    # two people on the same phone get no tips, and neither do games of chance or memory
    op(pg,'fyra');pg.click('#pn');pg.click('.pc [data-c=m] button');pg.click('#pgo');ok('no tips between two people',not pg.locator('.tipb').count());pg.click('#px')
    for g in('roulette','pairs','baccarat'):op(pg,g);start(pg,g);pg.wait_for_timeout(80);ok('no tips in '+g,not pg.locator('.tipb').count());pg.click('#px')
    pg.context.close()
    # the whole rules page, from every game and in both languages
    for lang,X in(('sv',('Hela reglerna','Stäng reglerna','Fortsätt spela')),('en',('All the rules','Close the rules','Keep playing'))):
        pg=page(375,553,lang);miss=[]
        for g in G:
            op(pg,g,lang)
            if not pg.locator('#prl').count():pg.click('#pn')
            can=pg.locator('#pno').count();b0=pg.inner_text('#prl');pg.click('#prl');n=pg.locator('.pc .rlp .s').count();m=pg.locator('main.%s .g:has(.pbt[data-play=%s]) .in>.s'%(lang,g)).count();c=pg.inner_text('#pno')
            if b0!=X[0] or n!=m or n<3 or c!=X[2 if can else 1] or pg.locator('.pc [data-play],.pc .w,.pc .kx').count():miss.append((g,b0,n,m,c))
            pg.click('#pno')
            if can and not pg.locator('#pp').is_hidden() or not can and not pg.locator('#pgo').count():miss.append((g,'close'))
            pg.click('#px')
        ok(lang+': the whole rules in every game',not miss,miss[:4]);pg.context.close()
    print('tips problems',bad,'errors',errs[:3])
sys.exit(1 if bad or errs else 0)

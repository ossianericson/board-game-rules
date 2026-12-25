# Shake to roll in the dice tool: off from the start, asks an iPhone for permission after a tap, rattles while the hand shakes and rolls when it stops. Never in a game, on another tab, or while the dice roll.
# What counts as a shake is tested in test_shake.js
import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
# __ans is what the iPhone answers, __ask how many times it was asked. SHAKE(ms) shakes the phone, which otherwise lies still and says so (not if __dead). __snd = loudest of each sound that was played
MOCK="""window.__ask=0;window.__ans=window.__ans||'granted';if(typeof DeviceMotionEvent!=='undefined')DeviceMotionEvent.requestPermission=()=>{window.__ask++;return window.__ans==='tap'?Promise.reject(new Error('no tap')):Promise.resolve(window.__ans)};
window.__on=0;const ad=window.addEventListener,rm=window.removeEventListener;window.addEventListener=function(t,...a){if(t==='devicemotion')window.__on++;return ad.call(this,t,...a)};window.removeEventListener=function(t,...a){if(t==='devicemotion')window.__on--;return rm.call(this,t,...a)};
window.SHAKE=(ms,A=24,k='acceleration')=>new Promise(r=>{window.__dead=true;let t0=performance.now(),i=setInterval(()=>{let t=performance.now()-t0,x=t<ms?A*Math.sin(t*.0283):0;window.dispatchEvent(new DeviceMotionEvent('devicemotion',{[k]:{x:x,y:.3*x,z:k==='acceleration'?0:9.8},interval:16}));if(t>ms+600){clearInterval(i);window.__dead=false;r()}},16)});
window.__still=setInterval(()=>{if(!window.__dead)window.dispatchEvent(new DeviceMotionEvent('devicemotion',{acceleration:{x:.02,y:.01,z:0},interval:16}))},200);
window.__snd=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.__snd.push(this.buffer.duration);return o.apply(this,a)};"""
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def ctx(w=390,h=664,l='sv',touch=True,m='no-preference',pre=''):
        c=b.new_context(viewport={'width':w,'height':h},locale={'sv':'sv-SE','en':'en-GB'}[l],has_touch=touch,reduced_motion=m);c.add_init_script(pre+MOCK);pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);return pg
    def tool(pg,l='sv',g='Uno'):
        x=pg.locator('.%s .g[data-n="%s"]'%(l,g))
        if x.get_attribute('open') is None:x.locator('>summary').click();x.locator('.w>summary').click();pg.wait_for_timeout(120)
        pg.locator('.mt [data-v=dice]').click();pg.wait_for_timeout(40)
    get=lambda pg,x:pg.evaluate('()=>('+x+')')
    res=lambda pg:pg.locator('#pk .res').inner_text()
    say=lambda pg:pg.locator('#dk').inner_text()
    hist=lambda pg:get(pg,"(JSON.parse(localStorage.dice||'{}').Uno||{std:{h:[]}}).std.h.length")
    pg=ctx();tool(pg);s=pg.locator('#pk .shk');ok('off from the start',s.get_attribute('aria-pressed')=='false' and s.get_attribute('aria-label')=='Skaka för att slå' and get(pg,'[__ask,__on]')==[0,0]);pg.evaluate("()=>SHAKE(900)");ok('nothing happens then',hist(pg)==0)
    s.click();pg.wait_for_timeout(60);ok('asks after a tap, and says what to do',get(pg,'[__ask,__on]')==[1,1] and s.get_attribute('aria-pressed')=='true' and say(pg)=='Skaka telefonen. Tärningarna slås när du slutar.' and 'Skaka telefonen eller' in pg.locator('#dg').inner_text(),say(pg));pg.screenshot(path='/tmp/shk_on.png')
    pg.evaluate("()=>SHAKE(900)");ok('a shake rolls once',pg.locator('#dg .die').count()==2);pg.wait_for_function("()=>/^Summa/.test(document.querySelector('#pk .res').textContent)",timeout=4000);ok('one roll in the list',hist(pg)==1,res(pg))
    pg.evaluate("()=>SHAKE(900,8)");pg.wait_for_timeout(200);ok('a weak movement does not',hist(pg)==1)
    pg.evaluate("()=>SHAKE(900,24,'accelerationIncludingGravity')");pg.wait_for_timeout(1700);ok('a phone that only knows the value with gravity',hist(pg)==2)
    pg.evaluate("()=>{SHAKE(2600)}");pg.wait_for_timeout(300);pg.click('#dr');pg.wait_for_timeout(500);j=get(pg,"document.querySelector('#dw .d3').style.transform");ok('not disturbed while the dice roll',j=='',j);pg.wait_for_timeout(1300);j=get(pg,"document.querySelector('#dw .d3').style.transform");ok('the dice jog while the hand shakes','translate' in j,j);pg.wait_for_timeout(3000);ok('and end up straight, one more roll',get(pg,"document.querySelector('#dw .d3').style.transform")=='' and hist(pg)==4,hist(pg))
    pg.click('#pk .snd');pg.wait_for_timeout(700);pg.evaluate("()=>{window.__snd=[]}");pg.evaluate("()=>SHAKE(1000)");q=get(pg,'__snd');ok('it rattles for each turn of the hand, then the roll',len(q)>=5 and max(q[:-1])<.25 and q[-1]>.7,[round(x,2) for x in q]);pg.wait_for_timeout(1300);pg.click('#pk .snd')
    n=hist(pg);pg.click('.mt [data-v=timer]');pg.evaluate("()=>SHAKE(900)");ok('not on another tab, and the sensor is let go',hist(pg)==n and get(pg,'__on')==0);pg.click('.mt [data-v=dice]');pg.wait_for_timeout(50);ok('listens again when the dice are back',get(pg,'[__on,__ask]')==[1,2])
    pg.evaluate("()=>document.querySelector('.sv .pti[data-play=yatzy]').click()");pg.wait_for_timeout(80);pg.click('#pgo');pg.evaluate("()=>SHAKE(900)");ok('never in a game',hist(pg)==n and get(pg,"JSON.parse(localStorage.play).yatzy.r")==0);pg.click('#px');pg.wait_for_timeout(80);pg.evaluate("()=>SHAKE(900)");pg.wait_for_timeout(1500);ok('but after it',hist(pg)==n+1)
    pg.reload();tool(pg);pg.wait_for_timeout(60);ok('remembered, and asked for again on a new visit',get(pg,'[__ask,__on]')==[1,1] and pg.locator('#pk .shk').get_attribute('aria-pressed')=='true');pg.evaluate("()=>SHAKE(900)");pg.wait_for_timeout(1500);ok('works after a reload',hist(pg)==n+2)
    pg.locator('#pk .shk').click();pg.evaluate("()=>SHAKE(900)");ok('off again',hist(pg)==n+2 and say(pg)=='' and get(pg,"[localStorage.skaka,__on]")==['0',0]);pg.context.close()
    # marked dice are rolled alone (Conan), and an equal opening roll in backgammon is rolled as one
    pg=ctx();tool(pg,g='Conan');pg.click('#pk .shk');pg.click('#dr');pg.wait_for_selector('#dg button');D="JSON.parse(localStorage.dice).Conan.conan.r.map(x=>x.f)";pg.locator('#dg button').first.click();a=get(pg,D);seen=[a[0]]
    for i in range(6):
        if not pg.locator('#dg [aria-pressed=true]').count():pg.locator('#dg button').first.click()
        pg.evaluate("()=>SHAKE(800)");pg.wait_for_timeout(1300);x=get(pg,D);seen.append(x[0])
        if x[1:]!=a[1:]:ok('marked dice only',False,a,x)
    ok('marked dice only',len(a)>1 and len(set(seen))>1,a,seen);pg.context.close()
    # the iPhone says no
    pg=ctx(pre="window.__ans='denied';");tool(pg);pg.click('#pk .shk');pg.wait_for_timeout(60);ok('no: off, and says how to be asked again',pg.locator('#pk .shk').get_attribute('aria-pressed')=='false' and 'Stäng Safari helt' in say(pg) and get(pg,"[localStorage.skaka,__on]")==['0',0],say(pg));pg.context.close()
    # a device that has the event but no sensor
    pg=ctx(pre='window.__dead=true;');tool(pg);pg.click('#pk .shk');pg.wait_for_timeout(1700);ok('no sensor: off, and says so',pg.locator('#pk .shk').get_attribute('aria-pressed')=='false' and 'inte av rörelser' in say(pg),say(pg));pg.click('#dr');pg.wait_for_function("()=>/^Summa/.test(document.querySelector('#pk .res').textContent)",timeout=4000);pg.context.close()
    # reduced motion: rolls at once, and nothing jogs
    pg=ctx(m='reduce');tool(pg);pg.click('#pk .shk');pg.evaluate("()=>SHAKE(900)");ok('reduced motion',hist(pg)==1 and get(pg,"document.querySelector('#dw .d3').style.transform")=='');pg.context.close()
    # a computer without a touch screen has no button
    pg=ctx(touch=False);tool(pg);ok('no button on a computer',pg.locator('#pk .shk').count()==0 and pg.locator('#pk .snd').count()==1);pg.context.close()
    for w in(320,375,390):
        for l in('sv','en'):
            pg=ctx(w,664,l);pg.click('[for=%s]'%l)
            for g in('Uno','Wingspan','Conan'):
                tool(pg,l,g);r=pg.evaluate("()=>[...document.querySelectorAll('.drr>*')].map(e=>{let r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),Math.round(r.height),e.scrollWidth>e.clientWidth+1]})")
                if len(r)!=3 or any(x[3] or x[2]<44 for x in r) or r[2][1]>w or any(r[i][1]>r[i+1][0] for i in(0,1)) or r[1][1]-r[1][0]<44:ok('room %d %s %s'%(w,l,g),False,r)
                if w==320 or g=='Uno' and w==390:pg.locator('.drr').screenshot(path='/tmp/drr_%d_%s_%s.png'%(w,l,g))
                pg.locator('.%s .g[data-n="%s"]>summary'%(l,g)).click();pg.wait_for_timeout(60)
            pg.context.close()
    ok('room for three buttons',True)
print('shake problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

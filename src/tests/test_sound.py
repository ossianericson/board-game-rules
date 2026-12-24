# Dice sounds: off from the start, the choice is remembered, knocks when the dice land in Yatzy, backgammon and the dice tool, silence after leaving, and room for the button
import os,math
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
# counts contexts, knocks with their time, and stops
SPY="""window.__c=0;window.__s=[];window.__x=0;const A=window.AudioContext;window.AudioContext=class extends A{constructor(...a){super(...a);window.__c++;window.__k=this}};
const o=AudioBufferSourceNode.prototype.start,q=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.start=function(t){window.__s.push(+(t-this.context.currentTime).toFixed(3));window.__b=this.buffer;return o.call(this,t)};AudioBufferSourceNode.prototype.stop=function(...a){window.__x++;return q.apply(this,a)};"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=user-gesture-required']);err=[]
    def ctx(w=390,h=664,m='no-preference'):
        c=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m);c.add_init_script(SPY);pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);return pg
    new=lambda pg:pg.evaluate("()=>{let s=window.__s;window.__s=[];return s}")
    pg=ctx();pg.click('.sv [data-play=yatzy]');pg.click('#pgo');bt=pg.locator('#pv .snd');ok('off from the start',bt.get_attribute('aria-pressed')=='false' and bt.get_attribute('aria-label')=='Tärningsljud');pg.click('#yr');pg.wait_for_timeout(300);ok('silent, and nothing created',pg.evaluate('[__c,__s.length]')==[0,0]);pg.wait_for_selector('tr.ok')
    bt.click();ok('on, with a knock to hear it',bt.get_attribute('aria-pressed')=='true' and len(new(pg))==3 and pg.evaluate("__c===1&&localStorage.getItem('snd')==='1'"));pg.wait_for_timeout(200);ok('running after the tap',pg.evaluate("__k.state")=='running');pg.screenshot(path='/tmp/s_yatzy.png')
    pg.click('#yr');s=new(pg);ok('yatzy: knocks during the throw',5<=len(s)<=60 and 0<=min(s) and .3<max(s)<2.7 and s==sorted(s),len(s),s[:4],s[-1:]);pg.wait_for_timeout(200);x=pg.evaluate('__x');pg.click('#px');ok('silent after leaving',pg.evaluate('__x')>x);pg.wait_for_timeout(100)
    a=pg.evaluate("()=>{let a=__b.getChannelData(0),m=0,e=0,l=0;a.forEach((v,i)=>{m=Math.max(m,Math.abs(v));e+=v*v;if(i>a.length*.9)l=Math.max(l,Math.abs(v))});return[m,Math.sqrt(e/a.length),l,__b.duration]}");ok('a short knock that dies away',.85<a[0]<=.91 and a[1]>.01 and a[2]<.06 and a[3]<.12,[round(v,3) for v in a])
    pg.reload();pg.click('.sv [data-play=backgammon]');pg.click('[data-c=m] [data-i="0"]');pg.click('#pgo');ok('remembered after a reload',pg.locator('#pv .snd').get_attribute('aria-pressed')=='true');pg.click('#bs')
    pg.evaluate("s=>0",0);pg.click('#px');pg.wait_for_timeout(60);pg.evaluate("()=>{let a=JSON.parse(localStorage.play);a.backgammon.f='r';a.backgammon.d=null;a.backgammon.q=[];localStorage.play=JSON.stringify(a)}");pg.reload();pg.click('.sv [data-play=backgammon]');new(pg);pg.click('#br');s=new(pg);ok('backgammon: three knocks a die',len(s)in(5,6) and max(s)<1.5,s);pg.wait_for_selector('#bk_');pg.click('#px');pg.wait_for_timeout(60)
    def tool(pg,l='sv'):
        g=pg.locator('.%s .g[data-n="Uno"]'%l);g.locator('>summary').click();g.locator('.w>summary').click();pg.wait_for_timeout(150);pg.locator('.mt [data-v=dice]').click()
    tool(pg);ok('dice tool: same choice',pg.locator('#pk .snd').get_attribute('aria-pressed')=='true')
    for u in(4,6,20):pg.click('#dt [data-v="%d"]'%u);new(pg);pg.click('#dr');s=new(pg);ok('dice tool T%d'%u,len(s)in(5,6),s);pg.wait_for_timeout(1500)
    new(pg);pg.click('#dr');pg.wait_for_timeout(150);x=pg.evaluate('__x');pg.locator('.mt button').first.click();pg.wait_for_timeout(100);ok('silent after changing tab',pg.evaluate('__x')>x);pg.locator('.mt [data-v=dice]').click()
    pg.click('#pk .snd');new(pg);pg.click('#dr');pg.wait_for_timeout(100);ok('off again',new(pg)==[] and pg.evaluate("localStorage.getItem('snd')")=='0');pg.screenshot(path='/tmp/s_tool.png');pg.reload();pg.click('.sv [data-play=yatzy]');ok('off is remembered too',pg.locator('#pv .snd').get_attribute('aria-pressed')=='false');pg.context.close()
    # reduced motion: no roll to follow, one short knock
    pg=ctx(m='reduce');pg.click('.sv [data-play=yatzy]');pg.click('#pgo');pg.click('#pv .snd');new(pg);pg.click('#yr');ok('reduced motion',len(new(pg))==3);pg.context.close()
    # no sound in the browser at all: everything still works
    c=b.new_context(viewport={'width':390,'height':664},locale='sv-SE');c.add_init_script("delete window.AudioContext;delete window.webkitAudioContext;window.AudioContext=undefined");pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);pg.click('.sv [data-play=yatzy]');pg.click('#pgo');pg.click('#pv .snd');pg.click('#yr');pg.wait_for_selector('tr.ok',timeout=4000);ok('works without audio',True);c.close()
    # room in the header
    for w in(320,375,390):
        for l in('sv','en'):
            pg=ctx(w,568,'reduce');pg.click('[for=%s]'%l)
            for g in('backgammon','yatzy','chess'):
                pg.click('.%s [data-play=%s]'%(l,g));pg.wait_for_timeout(50);r=pg.evaluate("()=>{let h=document.querySelector('#pv header'),o=[],p=-1;[...h.children].forEach(e=>{let r=e.getBoundingClientRect();if(r.left<p-.5||r.right>innerWidth||e.scrollWidth>e.clientWidth+1&&e.tagName!=='B'||e.tagName==='BUTTON'&&(r.width<43||r.height<43))o.push(e.id||e.className||e.tagName);p=r.right});return [o,h.getBoundingClientRect().height]}")
                if r[0] or r[1]>60 or (g=='chess')!=(pg.locator('#pv .snd').count()==0):ok('header %d %s %s'%(w,l,g),False,r)
                if w==320 and g=='backgammon':pg.screenshot(path='/tmp/s_320.png')
                pg.click('#px');pg.wait_for_timeout(50)
            pg.context.close()
    ok('headers looked at',True)
print('sound problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

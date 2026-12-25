# Sounds of dice, cards, chips and pieces: off from the start, the choice is remembered, one piece of sound for each roll in every dice game and the dice tool, silence after leaving.
# And what Safari needs: heard in silent mode, only while dice are in sight, a new engine when the old one is dead. How the rolls sound is in test_sound.js
import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
# __c engines made, __q closed, __s what was played: [seconds, where it began, loudest], __x stops. An iPhone's audioSession, and engines that can be made sick: __st a false state, __stop a clock that stands still, __slow ms before it runs
SPY="""window.__c=0;window.__q=0;window.__s=[];window.__x=0;window.__st=null;window.__stop=null;window.__slow=0;window.__ty=[];Object.defineProperty(navigator,'audioSession',{value:{t:'auto',get type(){return this.t},set type(v){this.t=v;window.__ty.push(v)}},configurable:true});
const A=window.AudioContext;window.AudioContext=class extends A{constructor(...a){super(...a);window.__c++;this.n=window.__c;this.b=performance.now();window.__k=this}
get state(){return window.__st&&this.n<=window.__st[0]?window.__st[1]:performance.now()-this.b<window.__slow?'suspended':super.state}get currentTime(){return window.__stop&&this.n<=window.__stop?7:super.currentTime}resume(){return window.__st&&this.n<=window.__st[0]?new Promise(()=>{}):super.resume()}close(){window.__q++;return super.close()}};
const o=AudioBufferSourceNode.prototype.start,q=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.start=function(t,f){let m=0;this.buffer.getChannelData(0).forEach(v=>m=Math.max(m,Math.abs(v)));window.__s.push([+this.buffer.duration.toFixed(3),+(f||0).toFixed(3),+m.toFixed(2)]);return o.call(this,t,f||0)};AudioBufferSourceNode.prototype.stop=function(...a){window.__x++;return q.apply(this,a)};"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=user-gesture-required']);err=[]
    def ctx(w=390,h=664,m='no-preference',l='sv-SE'):
        c=b.new_context(viewport={'width':w,'height':h},locale=l,has_touch=True,reduced_motion=m);c.add_init_script(SPY);pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);return pg
    new=lambda pg:pg.evaluate("()=>{let s=window.__s;window.__s=[];return s}")
    get=lambda pg,x:pg.evaluate('()=>('+x+')')
    ty=lambda pg:get(pg,'navigator.audioSession.type')
    def rolled(pg,n,lo,hi):
        pg.wait_for_timeout(120);s=new(pg);ok(n,len(s)==1 and lo<s[0][0]<hi and .4<s[0][2]<=.95 and s[0][1]<.1,s)
    pg=ctx();pg.click('.sv [data-play=yatzy]');pg.click('#pgo');bt=pg.locator('#pv .snd');ok('off from the start',bt.get_attribute('aria-pressed')=='false' and bt.get_attribute('aria-label')=='Ljud');pg.click('#yr');pg.wait_for_timeout(300);ok('silent, and nothing created',get(pg,'[__c,__s.length,navigator.audioSession.type]')==[0,0,'auto']);pg.wait_for_selector('tr.ok')
    bt.click();rolled(pg,'on, with a roll to hear it',.4,1);ok('remembered, and heard in silent mode',bt.get_attribute('aria-pressed')=='true' and get(pg,"[__c,localStorage.getItem('snd'),__k.state]")==[1,'1','running'] and ty(pg)=='playback');pg.screenshot(path='/tmp/s_yatzy.png')
    pg.click('#yr');rolled(pg,'yatzy',.7,2.8);x=get(pg,'__x');pg.click('#px');ok('silent after leaving, and the loudspeaker is let go',get(pg,'__x')>x and get(pg,'[__c,__q]')==[1,1] and ty(pg)=='auto');pg.wait_for_timeout(100)
    pg.click('.sv [data-play=skepp]');pg.click('#pgo');pg.wait_for_timeout(150);pg.click('#px');pg.wait_for_timeout(120);ok('nothing created in a game without sounds',get(pg,'__c')==1 and ty(pg)=='auto')
    pg.reload();pg.click('.sv [data-play=backgammon]');pg.click('[data-c=m] [data-i="0"]');pg.click('#pgo');ok('remembered after a reload',pg.locator('#pv .snd').get_attribute('aria-pressed')=='true');pg.click('#bs')
    pg.click('#px');pg.wait_for_timeout(60);pg.evaluate("()=>{let a=JSON.parse(localStorage.play);a.backgammon.f='r';a.backgammon.d=null;a.backgammon.q=[];localStorage.play=JSON.stringify(a)}");pg.reload();pg.click('.sv [data-play=backgammon]');new(pg);pg.click('#br');rolled(pg,'backgammon',.9,1.6);pg.wait_for_selector('#bk_');pg.click('#px');pg.wait_for_timeout(60)
    # engines that die. Each time the next tap has to give a new one that is heard
    pg.click('.sv [data-play=gris]');pg.click('[data-c=n] [data-i="0"]');pg.click('#pgo');pg.wait_for_timeout(500)
    def throw(n,new_):
        c=get(pg,'__c');new(pg);pg.wait_for_function("()=>!document.querySelector('#tb-g').disabled&&!/Hoppa/.test(document.querySelector('#tb-g').textContent)",timeout=9000);pg.wait_for_timeout(350);pg.click('#tb-g');pg.wait_for_timeout(250);s=new(pg);ok(n,get(pg,'__c')==c+new_ and len(s)==1 and get(pg,'__k.state')=='running' and ty(pg)=='playback',get(pg,'__c')-c,s)
    throw('a healthy engine is kept',0)
    c=get(pg,'__c');pg.evaluate("c=>{window.__st=[c,'interrupted']}",c);throw('after a call: "interrupted"',1)
    c=get(pg,'__c');pg.evaluate("c=>{window.__st=[c,'suspended']}",c);throw('does not wake up again',1)
    c=get(pg,'__c');pg.evaluate("c=>{window.__st=null;window.__stop=c}",c);pg.wait_for_timeout(400);pg.click('#pm',force=True);throw('says "running" but the clock stands still',0 if get(pg,'__c')>c else 1);pg.evaluate("()=>{window.__stop=null}")
    q=get(pg,'__q');pg.evaluate("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}");ok('let go when the page is hidden',get(pg,'__q')==q+1 and ty(pg)=='auto');pg.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}");ok('not started again without a tap',get(pg,'__q')==get(pg,'__c'))
    pg.evaluate("()=>{window.__slow=300}");c=get(pg,'__c');new(pg);pg.wait_for_function("()=>!document.querySelector('#tb-g').disabled&&!/Hoppa/.test(document.querySelector('#tb-g').textContent)",timeout=9000);pg.click('#tb-g');pg.wait_for_timeout(600);s=new(pg);ok('a slow start joins the roll where it is',get(pg,'__c')==c+1 and len(s)==1 and .28<s[0][1]<.5,s);pg.evaluate("()=>{window.__slow=0}");pg.click('#px');pg.wait_for_timeout(100)
    # the two games with a cup
    pg.click('.sv [data-play=meyer]');pg.click('#pgo');pg.wait_for_timeout(300);new(pg);seen=[]
    for i in range(60):
        r=pg.locator('#ko-f [data-b=r]')
        if r.count():new(pg);r.click();pg.wait_for_timeout(120);seen=new(pg);break
        t=pg.locator('#ko-f [data-b=l],#ko-f [data-b=nx],#ko-f [data-b=a]')
        if t.count():t.first.click()
        else:pg.locator('#ko-m').click()
        pg.wait_for_timeout(120)
    ok('meyer: the cup is shaken',len(seen)==1 and .7<seen[0][0]<1 and seen[0][2]>.4,seen);pg.click('#px');pg.wait_for_timeout(80)
    pg.click('.sv [data-play=liar]');new(pg);pg.click('#pgo');rolled(pg,"liar's dice: a new round",.7,1);pg.click('#px');pg.wait_for_timeout(80)
    for g in('fia','tiotusen','box','skc','mexico','threes','pokert','balut','craps','sicbo'):
        pg.click('.sv [data-play=%s]'%g);n=pg.locator('#pv .snd').count();pg.click('#px');pg.wait_for_timeout(50)
        if n!=1:ok('the button in '+g,False,n)
    ok('the button is in all dice games',True)
    def tool(pg,l='sv'):
        g=pg.locator('.%s .g[data-n="Uno"]'%l);g.locator('>summary').click();g.locator('.w>summary').click();pg.wait_for_timeout(150);pg.locator('.mt [data-v=dice]').click()
    tool(pg);ok('dice tool: same choice',pg.locator('#pk .snd').get_attribute('aria-pressed')=='true')
    for u in(4,6,20):pg.click('#dt [data-v="%d"]'%u);new(pg);pg.click('#dr');rolled(pg,'dice tool T%d'%u,.8,1.7);pg.wait_for_timeout(1500)
    new(pg);pg.click('#dr');pg.wait_for_timeout(150);x=get(pg,'__x');pg.locator('.mt button').first.click();pg.wait_for_timeout(200);ok('silent after changing tab, and let go',get(pg,'__x')>x and get(pg,'__c')==get(pg,'__q') and ty(pg)=='auto');pg.locator('.mt [data-v=dice]').click()
    pg.click('#pk .snd');new(pg);pg.click('#dr');pg.wait_for_timeout(150);ok('off again',new(pg)==[] and get(pg,"[localStorage.getItem('snd'),__c-__q,navigator.audioSession.type]")==['0',0,'auto']);pg.screenshot(path='/tmp/s_tool.png');pg.reload();pg.click('.sv [data-play=yatzy]');ok('off is remembered too',pg.locator('#pv .snd').get_attribute('aria-pressed')=='false');pg.context.close()
    # cards, chips and pieces. Lengths: card and slide .085-.12, sweep .185, chip .06, the pack .49, a piece .08
    pg=ctx();pg.evaluate("()=>{localStorage.snd='1'}");pg.reload();L=lambda pg:sorted(x[0] for x in new(pg))
    def play(g,*k):
        pg.click('.sv .pti[data-play=%s]'%g);[pg.click('.pc '+x) for x in k];new(pg)
        if pg.locator('#pgo').count():pg.click('#pgo')
    play('whist');pg.wait_for_timeout(1300);s=L(pg);ok('whist: the pack is shuffled and dealt',s[-1]>.45 and sum(x<.13 for x in s)>=7,s);pg.wait_for_function("()=>/Din tur/.test(document.querySelector('#pm').innerText)",timeout=9000);pg.wait_for_timeout(100);new(pg);pg.locator('.ko-h .gc:not(.ej)').first.click();pg.wait_for_timeout(120);s=L(pg);ok('whist: one card',len(s)==1 and .08<s[0]<.13,s);pg.click('#px')
    play('klondike');pg.wait_for_timeout(1300);new(pg);pg.click('#kt',position={'x':350,'y':30});pg.wait_for_timeout(120);s=L(pg);ok('klondike: a card from the stock',len(s)==1 and .08<s[0]<.13,s);pg.click('#px')
    play('roulette');pg.wait_for_timeout(200);pg.locator('.rou-n button').nth(5).click();pg.wait_for_timeout(120);s=L(pg);ok('roulette: a chip',s==[.06],s);pg.click('#px')
    play('chess','[data-c=m] button');pg.wait_for_timeout(200);new(pg);pg.click('#cb [data-i="52"]');pg.click('#cb [data-i="36"]');pg.wait_for_timeout(90);a=L(pg);pg.wait_for_timeout(350);s=L(pg);ok('chess: heard when the piece has arrived',a==[] and s==[.08],(a,s))
    pg.click('#pv .snd');new(pg);pg.click('#cb [data-i="12"]');pg.click('#cb [data-i="28"]');pg.wait_for_timeout(400);ok('chess: silent when it is off',L(pg)==[]);pg.click('#pv .snd');pg.wait_for_timeout(300);pg.click('#px');pg.wait_for_timeout(100);ok('let go after a card game too',ty(pg)=='auto' and get(pg,'__c')==get(pg,'__q'));pg.context.close()
    # the timer: silent and without "playback" while it runs, heard when the time is up, then the loudspeaker is let go and the next tap opens it again
    c=b.new_context(viewport={'width':390,'height':664},locale='sv-SE',has_touch=True);c.add_init_script(SPY);pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.clock.install();pg.goto(U);pg.evaluate("()=>{window.__o=0;let o=BaseAudioContext.prototype.createOscillator;BaseAudioContext.prototype.createOscillator=function(){window.__o++;return o.call(this)}}")
    g=pg.locator('.sv .g[data-n="Uno"]');g.locator('>summary').click();g.locator('.w>summary').click();pg.clock.run_for(300);pg.locator('.mt [data-v=timer]').click();pg.click('#tg');pg.clock.run_for(5000);ok('timer: waits in silence',get(pg,'[__c,__q,__o,navigator.audioSession.type,__ty.length]')==[1,0,0,'auto',0])
    pg.clock.run_for(700000);ok('timer: two pips in silent mode, then let go',get(pg,'[__c,__q,__o,__ty.join(),navigator.audioSession.type]')==[1,1,2,'playback,auto','auto'],get(pg,'[__c,__q,__o,__ty.join()]'))
    pg.click('#tmb');pg.clock.run_for(200);ok('timer: a tap opens it again',get(pg,'[__c,__q,__k.state]')==[2,1,'running']);pg.clock.run_for(700000);ok('timer: and it is heard again',get(pg,'[__q,__o]')==[2,4]);c.close()
    # reduced motion: no roll to follow, the dice land at once
    pg=ctx(m='reduce');pg.click('.sv [data-play=yatzy]');pg.click('#pgo');pg.click('#pv .snd');pg.wait_for_timeout(120);new(pg);pg.click('#yr');rolled(pg,'reduced motion',.2,.6);pg.context.close()
    # no sound in the browser at all, or one that refuses: everything still works
    for n,s in(('without audio',"delete window.AudioContext;delete window.webkitAudioContext;window.AudioContext=undefined"),('with an engine that refuses',"window.AudioContext=class{constructor(){throw new Error('no')}}")):
        c=b.new_context(viewport={'width':390,'height':664},locale='sv-SE');c.add_init_script(s);pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);pg.click('.sv [data-play=yatzy]');pg.click('#pgo');pg.click('#pv .snd');pg.click('#yr');pg.wait_for_selector('tr.ok',timeout=4000);ok('works '+n,True);c.close()
    # room in the header
    for w in(320,375,390):
        for l in('sv','en'):
            pg=ctx(w,568,'reduce');pg.click('[for=%s]'%l)
            for g in(['backgammon','yatzy','chess','liar','meyer','skc','skepp'] if w<375 else pg.evaluate("l=>[...new Set([...document.querySelectorAll('.'+l+' .pti')].map(b=>b.dataset.play))]",l)):
                pg.click('.%s [data-play=%s]'%(l,g));pg.wait_for_timeout(50);r=pg.evaluate("()=>{let h=document.querySelector('#pv header'),o=[],p=-1;[...h.children].forEach(e=>{let r=e.getBoundingClientRect();if(r.left<p-.5||r.right>innerWidth||e.scrollWidth>e.clientWidth+1&&e.tagName!=='B'||e.tagName==='BUTTON'&&(r.width<43||r.height<43))o.push(e.id||e.className||e.tagName);p=r.right});return [o,h.getBoundingClientRect().height]}")
                if r[0] or r[1]>60 or (g in('skepp','koden'))!=(pg.locator('#pv .snd').count()==0):ok('header %d %s %s'%(w,l,g),False,r)
                if w==320 and g in('backgammon','liar'):pg.screenshot(path='/tmp/s_320_%s_%s.png'%(g,l))
                pg.click('#px');pg.wait_for_timeout(50)
            pg.context.close()
    ok('headers looked at',True)
print('sound problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

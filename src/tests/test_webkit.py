# The dice in WebKit, the engine of Safari: Chrome shows things that Safari does not. Needs, on Ubuntu:
#   apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb
# Without them the test says SKIPPED. Pictures go to /tmp/w_*.png
import os,sys,json,subprocess,shutil
if len(sys.argv)<2:
    e=dict(os.environ,WEBKIT_DISABLE_COMPOSITING_MODE='1',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',LIBGL_ALWAYS_SOFTWARE='1')
    for py in('/usr/bin/python3.%d'%i for i in range(14,9,-1)):
        if os.path.exists(py) and shutil.which('xvfb-run') and not subprocess.run([py,'-c',"import gi;gi.require_foreign('cairo');gi.require_version('WebKit2','4.1');from gi.repository import WebKit2"],capture_output=True).returncode:
            raise SystemExit(subprocess.run(['xvfb-run','-a',py,os.path.abspath(__file__),'go'],env=e,stderr=subprocess.DEVNULL).returncode)
    print('SKIPPED: WebKit is not installed, so nothing is known about Safari');raise SystemExit(0)
import gi
gi.require_version('Gtk','3.0');gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
def run(w,h,steps):
    """steps: (javascript with an answer, ms to wait first, name of picture)"""
    win=Gtk.OffscreenWindow();win.set_default_size(w,h);v=WebKit2.WebView();v.set_size_request(w,h);win.add(v);win.show_all();out=[];loop=GLib.MainLoop()
    v.get_settings().set_property('allow-file-access-from-file-urls',True)
    def step(i):
        if i>=len(steps):loop.quit();return False
        js,ms,shot=steps[i]
        def got(o,r):
            try:out.append(json.loads(v.evaluate_javascript_finish(r).to_string()))
            except Exception as x:out.append('ERROR '+str(x)[-160:])
            if not shot:return step(i+1)
            def snap(o,r):v.get_snapshot_finish(r).write_to_png('/tmp/w_%s.png'%shot);step(i+1)
            v.get_snapshot(WebKit2.SnapshotRegion.VISIBLE,WebKit2.SnapshotOptions.NONE,None,snap)
        GLib.timeout_add(ms,lambda:v.evaluate_javascript('JSON.stringify((()=>{'+js+'})())',-1,None,None,None,got) or False);return False
    v.connect('load-changed',lambda o,e:e==WebKit2.LoadEvent.FINISHED and GLib.timeout_add(400,step,0) and None)
    v.load_uri(U);GLib.timeout_add(60000,loop.quit);loop.run();win.destroy();return out
# 1 for every die element with a die drawn in its middle, .3 if faded
AT="""let c=document.querySelector('%s .d3'),r=c.getBoundingClientRect(),g=c.getContext('2d'),k=c.width/r.width;return [...document.querySelectorAll('%s .die.c3 .bx')].map(e=>{let b=e.getBoundingClientRect(),n=0,m=0;if(!b.width)return 0;for(let x=.25;x<.8;x+=.1)for(let y=.25;y<.8;y+=.1){let a=g.getImageData((b.left+b.width*x-r.left)*k,(b.top+b.height*y-r.top)*k,1,1).data[3];n+=a>250;m+=a>60&&a<100}return n>20?1:m>20?.3:0})"""
pv,pk=AT%('#pv','#pv'),AT%('#pk','#pk');Q="document.querySelector('%s')";OPEN="localStorage.clear();document.querySelector('[for=sv]').click();document.querySelectorAll('.cat').forEach(c=>c.open=true);"
FLY="let c=document.querySelector('%s .d3'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>250;return n>2000"
bad=[]
DU=('fyra','kvarn','dam','luffar')
def ok(n,v,x):
    print('ok' if v else 'FAIL',n,x)
    if not v:bad.append(n)
one=lambda n:lambda a:a==[1]*n
for w,h in((390,664),(320,568)):
    r=run(w,h,[(OPEN+"document.querySelector('.sv [data-play=yatzy]').click();return 1",0,None),("document.querySelector('#pgo').click();return 1",300,None),(pv,300,'y0'),
     ("document.querySelector('#yr').click();return 1",0,None),(FLY%'#pv',450,'y1'),(pv,3200,None),("document.querySelectorAll('.yd .die')[1].click();return 1",0,None),(pv,100,'y%d'%w),
     ("document.querySelector('#px').click();return 1",0,None),("document.querySelector('.sv [data-play=backgammon]').click();return 1",400,None),("document.querySelector('#pgo').click();return 1",400,None),(pv,300,'b%d'%w)])
    ok('yatzy %d: before, thrown, landed, one kept'%w,[r[2],r[4],r[5],r[7]]==[[1]*5,True,[1]*5,[1]*5],[r[2],r[4],r[5],r[7]]);ok('backgammon %d'%w,r[11]==[1,1],r[11])
# yatzy against two computers: they throw by themselves, and the person can skip ahead
r=run(390,664,[(OPEN+"document.querySelector('.sv [data-play=yatzy]').click();if(!document.querySelector('#pgo'))document.querySelector('#pn').click();document.querySelector('#pp [data-c=n] [data-i=\"2\"]').click();for(let i of[0,1])document.querySelector('#pp [data-c=p'+i+'] [data-i=\"2\"]').click();return document.querySelectorAll('#pp [data-c=p2] button').length",0,None),("document.querySelector('#pp [data-c=p2] [data-i=\"0\"]').click();return 1",150,'ys'),("document.querySelector('#pgo').click();return 1",150,None),
 ("let b=document.querySelector('#yf');if(b)b.click();return !document.querySelector('#yf')&&!document.querySelector('#yr').disabled",2300,'yc'),(pv,200,None),("document.querySelector('#yr').click();return 1",0,None),("document.querySelector('tr.ok').click();return !!document.querySelector('#yf')",3300,None),(FLY%'#pv',2150,'yd'),("document.querySelector('#yf').click();return document.querySelector('#yr')&&!document.querySelector('#yr').disabled",50,None),(pv,200,'ye')])
ok('yatzy against computers',r==[3,1,1,True,[1]*5,1,True,True,True,[1]*5],r)
# the sound button: seen, on, and dice still roll with it on. The engine runs, plays one piece of sound for each roll, and is let go when the game is left
r=run(390,664,[(OPEN+"window.__s=[];window.__c=[];const o=AudioBufferSourceNode.prototype.start,A=window.AudioContext;AudioBufferSourceNode.prototype.start=function(t,f){let m=0;this.buffer.getChannelData(0).forEach(v=>m=Math.max(m,Math.abs(v)));__s.push(m>.4&&m<=.95&&this.buffer.duration>.4);return o.call(this,t,f||0)};window.AudioContext=class extends A{constructor(){super();__c.push(this)}};document.querySelector('.sv [data-play=yatzy]').click();if(document.querySelector('#pgo'))document.querySelector('#pgo').click();return 1",0,None),("let b=document.querySelector('#pv .snd'),q=b.querySelector('svg').getBoundingClientRect();b.click();return [q.width,b.getAttribute('aria-pressed'),localStorage.snd]",200,None),("let f=document.querySelector('#yf');if(f)f.click();document.querySelector('#yr').click();return 1",600,'ys1'),(pv,3300,None),("return [__s,__c.map(c=>c.state),__c[0].currentTime>1]",0,None),("document.querySelector('#px').click();return 1",0,None),("return __c.map(c=>c.state)",500,None),("document.querySelector('.sv [data-play=yatzy]').click();document.querySelector('#pv .snd').click();document.querySelector('#px').click();return localStorage.snd",0,None)])
ok('sound button',r[1:4]==[[24,'true','1'],1,[1]*5] and r[-1]=='0',r);ok('sound is played',r[4:7]==[[[True,True],['running'],True],1,['closed']],r[4:7])
# shake to roll in the dice tool: the button has a size, and a shake rolls the dice. This engine has no sensor, so the shake is made here
r=run(390,664,[(OPEN+"window.DeviceMotionEvent=window.DeviceMotionEvent||function(){};window.ontouchstart=null;let g=document.querySelector('.sv .g[data-n=Uno]');g.open=true;g.querySelector('.w').open=true;return 1",0,None),("document.querySelector('.mt [data-v=dice]').click();let q=[...document.querySelectorAll('.drr button')].map(e=>e.getBoundingClientRect()),i=document.querySelector('.shk svg').getBoundingClientRect();document.querySelector('.shk').click();return [q.length,q.every(r=>r.width>43&&r.height>43),q[2].right<390,i.width,document.querySelector('#dk').textContent.length>9]",400,None),("let t0=performance.now(),k=setInterval(()=>{let t=performance.now()-t0,e=new Event('devicemotion');e.acceleration={x:t<900?24*Math.sin(t*.0283):0,y:0,z:0};window.dispatchEvent(e);if(t>1500)clearInterval(k)},16);return 1",100,'shk'),(pk,3300,None),("return [/^Summa/.test(document.querySelector('.res').textContent),document.querySelectorAll('#dg .die').length,localStorage.skaka]",0,None)])
ok('shake to roll',r[1:]==[[3,True,True,24,True],1,[1,1],[True,2,'1']],r)
# backgammon with the cube against Hard: the person doubles, the computer answers, the person rolls
run(390,664,[(OPEN+"document.querySelector('.sv [data-play=backgammon]').click();if(!document.querySelector('#pgo'))document.querySelector('#pn').click();for(let q of['c=g] [data-i=\"2\"]','c=d] [data-i=\"1\"]','c=l] [data-i=\"2\"]'])document.querySelector('#pp [data-'+q).click();document.querySelector('#pgo').click();document.querySelector('#px').click();let a=JSON.parse(localStorage.play);Object.assign(a.backgammon,{t:0,f:'r',d:null,P:[{n:'Anna',c:'white'},{n:'',c:'black',cpu:1}]});localStorage.play=JSON.stringify(a);return 1",0,None)])
r=run(390,664,[("document.querySelector('.sv [data-play=backgammon]').click();let b=document.querySelector('.bcu rect').getBoundingClientRect();document.querySelector('#bd_').click();return b.width>15",0,'bd'),("let b=document.querySelector('#br');if(b)b.click();return !!b&&JSON.parse(localStorage.play).backgammon.cu.v",3000,'be'),(pv,1900,'bf')])
ok('backgammon with the cube',r[:2]==[True,2] and set(r[2])=={1},r)
for n,tap in(('Conan',1),('Wingspan',1),('The Quacks of Quedlinburg',0),('Carcassonne',0),('Backgammon',0),('Uno',0)):
    r=run(390,844,[(OPEN+"let g=document.querySelector('.sv .g[data-n=\"%s\"]');g.open=true;g.querySelector('.w').open=true;return 1"%n,0,None),("document.querySelector('.mt [data-v=dice]').click();document.querySelector('#dr').click();document.querySelector('#dw').scrollIntoView({block:'center'});return 1",300,None),
     (FLY%'#pk',400,'t_%s1'%n[:3]),(pk,1500,None),("let b=document.querySelector('#dg button');if(b)b.click();return !!b",0,None),(pk,150,'t_'+n[:3])])
    e=[.3 if n=='Wingspan' else 1]+[1]*(len(r[3])-1);ok('dice tool '+n,r[2]==True and len(r[3])>0 and set(r[3])=={1} and r[5]==e,r[2:])
for u in(4,8,10,12,20):
    r=run(390,844,[(OPEN+"let g=document.querySelector('.sv .g[data-n=\"Uno\"]');g.open=true;g.querySelector('.w').open=true;return 1",0,None),("document.querySelector('.mt [data-v=dice]').click();document.querySelector('#dt [data-v=\"%d\"]').click();document.querySelector('#dr').click();document.querySelector('#dw').scrollIntoView({block:'center'});return 1"%u,300,None),(FLY%'#pk',400,None),(pk,1600,'t_D%d'%u),("return document.querySelector('#pk .res').textContent",0,None)])
    ok('D%d'%u,r[2]==True and r[3]==[1,1] and r[4].startswith('Summa '),r[2:])
# craps with the 3D dice, and baccarat
r=run(390,664,[(OPEN+"document.querySelector('.sv [data-play=craps]').click();if(document.querySelector('#pgo'))document.querySelector('#pgo').click();return 1",0,None),(pv,300,None),("document.querySelector('#cas [data-k=pass]').click();document.querySelector('#rg').click();return 1",0,None),(FLY%'#pv',450,'cr1'),(pv,2700,'cr2'),("document.querySelector('#px').click();return 1",0,None),("document.querySelector('.sv [data-play=baccarat]').click();return 1",250,None),("if(document.querySelector('#pgo'))document.querySelector('#pgo').click();return 1",250,None),("document.querySelector('#cas [data-k=p]').click();document.querySelector('#rg').click();document.querySelector('#rk').click();let g=[...document.querySelectorAll('.bac-h .gc')].map(e=>e.getBoundingClientRect());return [g.length>3,g.every(r=>r.width>30&&r.height>45)]",300,None),("return 1",100,'ba')])
ok('craps and baccarat',[r[1],r[3],r[4],r[8]]==[[1,1],True,[1,1],[True,True]],r)
# card lookup: a number with an old and a new card
for w,h in((390,664),(320,568)):
    r=run(w,h,[(OPEN+"let g=document.querySelector('.sv .g[data-n=\"Ark Nova\"]');g.open=true;let i=g.querySelector('.kx input');i.value='009';i.dispatchEvent(new Event('input'));i.scrollIntoView();return 1",0,None),("let k=document.querySelector('.sv .g[data-n=\"Ark Nova\"] .kx');return [k.querySelectorAll('.kx-c').length,[...k.querySelectorAll('.kx-q')].map(e=>e.textContent),[...k.querySelectorAll('.kx-c *')].filter(e=>e.getBoundingClientRect().right>innerWidth).length]",300,'k%d'%w)])
    ok('card lookup %d'%w,r[1]==[2,['Byts ut mot ett nytt kort i Marine Worlds','Ersätter kortet i grundspelet'],0],r)
# the new card games: they open, the cards have a size, and the big deck and the dark one are drawn
for id in('krypkasino','mulle','gurka','femhundra','president','cribbage','spider','pyramid','tripeaks','yukon','golfpat','skorpion','rovare','canfield','idioten'):
    r=run(390,664,[(OPEN+"localStorage.kort='{\"d\":%d,\"b\":%d}';location.reload();return 1"%(len(id)%5,len(id)%4),0,None)])
    r=run(390,664,[("document.querySelector('[for=sv]').click();document.querySelector('.sv .pti[data-play=%s]').click();document.querySelector('#pgo').click();return document.querySelector('#pv').dataset.kd"%id,0,None),("let e=[...document.querySelectorAll('#ko-h .gc,#kt .kc')].map(e=>e.getBoundingClientRect());return [e.length>3,e.every(r=>r.width>26&&r.height>34&&r.right<392),document.querySelector('#pf').getBoundingClientRect().bottom<666]",900,'c_'+id)])
    ok('card game '+id,r==[str(len(id)%5),[True,True,True]],r)
# the board games for two: the board has a size, nothing is outside, and a move can be made
for id in DU:
    r=run(390,664,[(OPEN+"document.querySelector('.sv .pti[data-play=%s]').click();document.querySelector('[data-c=m] [data-i=\"0\"]').click();document.querySelector('#pgo').click();return 1"%id,0,None),("let b=document.querySelector('#db>*').getBoundingClientRect(),e=[...document.querySelectorAll('#db [data-i]')].map(e=>e.getBoundingClientRect());let q=document.querySelectorAll('#db .do'),m=q[3]||q[0];m.dispatchEvent(new MouseEvent('click',{bubbles:true}));return [b.width>280,b.right<391,b.bottom<610,e.every(r=>r.width>15&&r.height>15)]",500,None),("return document.querySelectorAll('#db .do').length>0",900,'d_'+id)])
    ok('board game '+id,r[1:]==[[True]*4,True],r)
# Ludo: the die has a size and lands, and a man can be brought out
r=run(390,664,[(OPEN+"localStorage.play=JSON.stringify({fia:{ver:1,P:[{n:'A',c:'red'},{n:'B',c:'blue'}],x:{},g:{n:2,b:[[-1,-1,-1,-1],[3,-1,-1,-1]],t:0,d:6,o:1,w:0},v:6,w:0,e:0}});location.reload();return 1",0,None)])
r=run(390,664,[("document.querySelector('[for=sv]').click();document.querySelector('.sv .pti[data-play=fia]').click();return 1",0,None),("let b=document.querySelector('#fi>*').getBoundingClientRect(),q=document.querySelector('#fi-d .bx').getBoundingClientRect();return [b.width>280,b.right<391,q.width>40,q.height>40,document.querySelector('#pf').getBoundingClientRect().bottom<666]",400,'fia'),("document.querySelector('#fi .do').dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1",0,None),("document.querySelector('#fi-g').click();return document.querySelectorAll('#fi .fi-r').length",900,None),(pv,2500,'fia2')])
ok('ludo',r[1]==[True]*5 and r[4]==[1],r)
# Sea battle: both seas have a size, a shot is seen
r=run(390,664,[(OPEN+"document.querySelector('.sv .pti[data-play=skepp]').click();document.querySelector('#pgo').click();return document.querySelectorAll('.sk-s').length",0,None),("let r=document.querySelector('.sk-b').getBoundingClientRect();document.querySelector('#sk-o').click();return r.width>280&&r.bottom<600",300,'sk1'),("document.querySelector('#sk .do').dispatchEvent(new MouseEvent('click',{bubbles:true}));let q=[...document.querySelectorAll('.sk-b')].map(e=>e.getBoundingClientRect());return [q.length,q[0].width>250,q[1].width>100,q[0].bottom<=q[1].top,q[1].bottom<665]",2300,'sk2')])
ok('sea battle',r==[5,True,[2,True,True,True,True]],r)
# Code breaker: symbols have a size, a guess gets an answer
r=run(390,664,[(OPEN+"document.querySelector('.sv .pti[data-play=koden]').click();document.querySelector('#pgo').click();for(let i of[0,1,2,3])document.querySelector('.kn-k [data-y=\"'+i+'\"]').click();document.querySelector('#kn-g').click();return 1",0,None),("let q=[...document.querySelectorAll('.kn-k svg')].map(e=>e.getBoundingClientRect()),z=[...document.querySelectorAll('.kn-r')].map(e=>e.getBoundingClientRect());return [q.every(r=>r.width>40&&r.height>40),z.length,z[0].top>70,z[9].bottom<=q[0].top,document.querySelectorAll('.kn-r .kn-p b').length]",400,'kn')])
ok('code breaker',r==[1,[True,10,True,True,1]],r)
# Dominoes: tiles in the hand and in the line have a size. When the person begins, the middle is an empty frame 100 px high
r=run(390,664,[(OPEN+"document.querySelector('.sv .pti[data-play=domino]').click();document.querySelector('#pgo').click();return 1",0,None),("let q=[...document.querySelectorAll('.do-h .gc,.do-h svg')].map(e=>e.getBoundingClientRect()),m=document.querySelector('.do-m').getBoundingClientRect(),b=document.querySelector('.do-h .gc:not(.ej)');if(b)b.click();return [q.length,q.every(r=>r.width>28&&r.height>56&&r.right<391),m.height>95,document.querySelector('#pf').getBoundingClientRect().bottom<666]",1300,None),("let q=[...document.querySelectorAll('svg.do-m rect')].map(e=>e.getBoundingClientRect());return q.length>0&&q.every(r=>r.width>15&&r.height>15)",3000,'dom')])
ok('dominoes',r==[1,[14,True,True,True],True],r)
# Ten thousand: six dice are thrown and land where they should
r=run(390,664,[(OPEN+"document.querySelector('.sv .pti[data-play=tiotusen]').click();document.querySelector('#pgo').click();return 1",0,None),(pv,300,None),("document.querySelector('#tt-g').click();return 1",0,None),(FLY%'#pv',450,'tt1'),(pv,2900,'tt2')])
ok('ten thousand',r[1]==[1]*6 and r[3]==True and set(r[4])<={1,.3} and len(r[4])==6,r)
# chess: the computer answers a move
r=run(390,664,[(OPEN+"let b='rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'.split('');localStorage.play=JSON.stringify({chess:{g:{b:b,w:true,c:'KQkq',e:-1,h:0},P:[{n:'A',c:'white'},{n:'',c:'black',cpu:1}],v:'s',lv:2,h:[],l:null,seen:[],e:0}});location.reload();return 1",0,None)])
r=run(390,664,[("document.querySelector('[for=sv]').click();document.querySelector('.sv .pti[data-play=chess]').click();let q=[...document.querySelectorAll('#cb button svg')].map(e=>e.getBoundingClientRect());return q.length===32&&q.every(r=>r.width>30&&r.height>30)",0,None),("document.querySelector('#cb [data-i=\"52\"]').click();document.querySelector('#cb [data-i=\"36\"]').click();return document.querySelector('#cd_').disabled",100,None),("let z=JSON.parse(localStorage.play).chess;return [z.h.length,z.g.w,document.querySelector('#cd_').disabled]",6000,'che')])
ok('chess computer',r==[True,True,[2,True,False]],r)
# the ten dice games: (id, things that need a size, least width). They are started and looked at
for id,sel,mw in(('liar','.ld-h .ld,.ld-f button',30),('meyer','.my-cup',40),('box','.bx-t button,.tt-d .bx',30),('gris','.tt-d .bx,.gr-p b',40),('balut','.tt-d .bx',40),('skc','.tt-d .bx,.skc>div',40),('mexico','.tt-d .bx',50),('threes','.tt-d .bx',40),('pokert','.tt-d .bx',40),('sicbo','.sib-f .bx,.sib button:not([data-v])',38),):
    r=run(390,664,[(OPEN+"document.querySelector('.sv .pti[data-play=%s]').click();if(!document.querySelector('#pgo'))document.querySelector('#pn').click();document.querySelector('#pgo').click();return 1"%id,0,None),("let q=[...document.querySelectorAll('%s')].map(e=>e.getBoundingClientRect());return [q.length>0,q.every(r=>r.width>=%d&&r.height>=%d&&r.right<391&&r.left>=0),document.querySelector('#pf').getBoundingClientRect().bottom<666]"%(sel,mw,mw),2600,id)])
    ok('dice game '+id,r==[1,[True]*3],r)
print('webkit problems',bad);raise SystemExit(1 if bad else 0)

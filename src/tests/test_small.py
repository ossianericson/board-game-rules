# Every card game on small phones: games by random taps, nothing may stick out, overlap or need scrolling. Run with game ids to test only those: test_small.py uno,plump
import sys,collections
from cardlib import *
G=dict(meyer=("Mia",[dict(n=4),dict(n=1)]),liar=("Liar's dice",[dict(n=4),dict(n=1)]),vandatta=('Vändåtta',[dict(n=3,r=0)]),uno=('Uno',[dict(n=4,g=0,v=0),dict(n=2,g=0,v=1),dict(n=3,g=0,v=3)]),vandtia=('Vändtia',[dict(n=2)]),sjon=('Finns i sjön',[dict(n=3)]),whist=('Whist',[dict(g=0)]),hearts=('Hearts',[dict(n=1,g=0),dict(n=0,g=0)]),plump=('Plump',[dict(n=2,m=2,t=1)]),fyrman=('Fyrmanswhist',[dict(g=1)]),bismarck=('Bismarck',[dict(d=1)]),chicago=('Chicago',[dict(n=2)]),kasino=('Kasino',[dict(n=2,g=0),dict(n=2,g=0,b=1)]),gin=('Gin rummy',[dict(g=0),dict(g=0,k=1)]),skitgubbe=('Skitgubbe',[dict(n=2)]),canasta=('Canasta',[dict(n=0,g=0),dict(n=1,g=0)]),bridge=('Bridge',[dict(g=1)]),domino=('Dominoes',[dict(n=0,g=1),dict(n=2,g=1)]),cribbage=('Cribbage',[dict(g=1),dict(g=0)]),president=('President',[dict(n=1,g=0),dict(n=3,g=1),dict(n=0,g=1)]),femhundra=('Femhundra',[dict(n=1,g=0),dict(n=2,g=0)],'500 rummy'),gurka=('Gurka',[dict(n=0,g=1),dict(n=3,g=1)]),mulle=('Mulle',[dict(n=0,g=0),dict(n=1,g=1)]),krypkasino=('Krypkasino',[dict(n=2,g=0),dict(n=4,g=1)]))
want=sys.argv[1].split(',') if len(sys.argv)>1 else list(G)
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for id in want:
        name,sets,*key=G[id];T=Test(id,name,**(dict(key=key[0]) if key else {}))
        for w,h in((320,568),(375,553),(390,664),(390,760)):
            pg=T.pg=T.ctx(b,w,h,reduced_motion='reduce');pg.add_init_script("{let f=window.setTimeout;window.setTimeout=(g,m,...a)=>f(g,(m||0)/60,...a)};("+DRIVE+")()");pg.goto(U);c=collections.Counter();n=0
            for k in sets*(2 if len(want)<4 else 1):
                pg.evaluate("()=>{for(let i=0;i<2e5;i++)clearTimeout(i);localStorage.removeItem('play')}");pg.reload();T.open();T.start(**k)
                for _ in range(260):
                    r=pg.evaluate("()=>{let r='',i=0;while(i++<2&&r!=='end')r=TAP();return r}")
                    if r=='end':break
                    pg.wait_for_timeout(4);f=pg.evaluate("()=>document.querySelector('.pc')?[]:("+FIT+")()");n+=1
                    if f:
                        c[f[-1][:46]]+=1
                        if sum(c.values())==1:T.shot('bad%dx%d'%(w,h))
            bad+=sum(c.values());print('FAIL' if c else 'ok',id,w,h,'looks',n,'bad',sum(c.values()),c.most_common(3));pg.context.close()
        if T.err:bad+=1;print('FAIL page errors',T.err[:3])
print('small problems',bad);raise SystemExit(1 if bad else 0)

from cardlib import Test,U
from pw import pmt
def C(t):
    r=[]
    for x in t.split():
        if x[0]=='J' and x[1] in '1234':r.append([52,53,106,107][int(x[1])-1]);continue
        r.append((54 if x[-1]=="'" else 0)+'shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]))
    return r
T=Test('canasta','Canasta',open=1,sets=[dict(n=0,g=0,l=1),dict(n=1,g=0,l=0)],mid=40,big=[dict(n=0,g=2,l=1),dict(n=1,g=2,l=1)])
def md(*a):
    m=[[] for _ in range(13)]
    for x in a:
        c=C(x);k=[y%54%13 for y in c if y%54<52 and y%54%13!=1][0];m[k]=c
    return m
def st(h,**k):
    H=[C(x) for x in h];n=len(H);z=[0]*13;s=dict(ver=1,n=n,lv=1,gl=5000,gv=1,D=n-1,to=[0,0],h=H,md=[md(),md()],r3=[[],[]],op=[0,0],cm=[0]*n,ad=0,la=[None]*n,out=-1,sc=None,gp=None,ph='spel',dc=C('9s'),fz=0,t=0,sg='d',hid=0,was=[z,z],nw=[],o=dict(n=n,g=5000,l=1))
    s.update(k);u=sum(s['h'],[])+s['dc']+sum(s['r3'],[])+sum(s['md'][0]+s['md'][1],[]);s['st']=[c for c in range(108) if c not in u and c%54 not in(15,28)];return s
F='4s 5d 6h'
def extra(t):
    pg=t.pg;card=lambda *a:[pg.click('.ko-h [data-k="%d"]'%C(c)[0]) for c in a];foot=lambda:[x.replace('\ufe0e','') for x in pg.locator('#ko-f button').all_inner_texts()];pm=lambda:pmt(pg)
    s=t.S();t.eq('no card of the others',pg.locator('#ko-o .gc').count(),0)
    t.put(st(['Ks Kh Kd 4s 4h 4d 9h 9d 2s J1 7c',F,F,F],dc=C('Qd 5s 9s')));t.eq('may take',foot(),['Dra 1 kort','Ta högen (3)']);t.shot('draw');card('Ks');t.eq('draw first',pm(),'Dra först, eller ta högen');pg.click('[data-b=d]');t.eq('drew',(t.S()['sg'],len(t.S()['h'][0])),('m',12));card('4s','4h','4d');pg.click('[data-b=m]');t.eq('too little',pm(),'15 poäng. Det behövs 50');card('Ks','Kh','Kd','2s');t.eq('sum',pg.locator('#ko-y').inner_text().split('\n')[-1],'Första gången: 65 av 50');t.shot('mark');t.fits('mark');pg.click('[data-b=m]');s=t.S();t.eq('laid out, wild card to a group',(s['op'][0],sum(len(x) for x in s['md'][0])),(1,7));t.shot('laid')
    card('J1');pg.click('[data-b=g12]');t.eq('added to the group',len(t.S()['md'][0][12])+len(t.S()['md'][0][3]),8);card('7c');t.eq('throw',foot(),['Släng 7♣']);pg.click('[data-b=s]');t.eq('next',(t.S()['t'],t.S()['dc'][-1]),(1,C('7c')[0]))
    t.put(st(['Ks Kh Kd 9h 9d 2s 7c',F,F,F],dc=C('Qd 5s 9s')));pg.click('[data-b=t]');s=t.S();t.eq('pile taken with enough points',(s['op'][0],len(s['md'][0][8]),s['dc']),(1,3,[]));t.shot('pile')
    t.put(st(['Ks Kh Kd 4s 4h 4d 9h 9d 2s 7c',F,F,F],sg='m',la=[dict(d=1,m=[])]+[None]*3));t.eq('no button before cards are marked',foot(),[]);pg.click('#pm');pg.wait_for_selector('#tpr i');pg.click('[data-b=m]');t.eq('the tip works',t.S()['op'][0],1)
    big=md("Ks Kh Kd Kc Ks' Kh' Kd'","7s 7h 7d 7c 2s 2h J1","As Ah Ad","Qs Qh Qd","Js Jh Jd","Ts Th Td","9h 9d 9c","8s 8h 8d","6s 6h 6d","5s 5h 5d","4s 4h 4d");b2=md("Ac Ac' As'","Qc Qc' Qs'","Jc Jc' Js'","Tc Tc' Ts'","8c 8c' 8s'","7c' 7s' 7h'","6c 6c' 6s'","5c 5c' 5s'","4c 4c' 4s'")
    for w,h in((390,760),(375,553)):
        pg.set_viewport_size(dict(width=w,height=h));t.put(st(["Ad' Qh' Qd' Jh' Jd' Th' Td' 9s 9h' 9d' 8h' 8d' 6d' 5h' 4h'"]+["Kc' 9c'"]*1+['4d']*0+["7d'","2d"],md=[big,b2],r3=[C("3h 3d"),C("3h'")],op=[1,1],sg='m',la=[dict(d=1,m=[]),None,None,None],dc=C("9s'"),to=[1500,-200]));t.shot('full%d'%w)
        if h>600:t.fits('everything on the table %d'%w)
    pg.set_viewport_size(dict(width=390,height=760))
    t.put(st(['8h','Ks 4s','As','4d'],sg='m',op=[1,0],cm=[1,0,0,0],la=[dict(d=1,m=[]),None,None,None],md=[md("Kc Kh Kd Kc' Ks' Kh' Kd'"),md()],r3=[C('3h 3d'),C("3h'")]));card('8h');pg.click('[data-b=s]');s=t.S();t.eq('out',(s['ph'],s['out'],s['to'][0]),('klar',0,500+70+100+200-20));t.shot('over');t.fits('over');pg.click('#px')
def tight(t):
    extra(t);old=t.pg;t.pg=pg=t.ctx(t.b,375,553,reduced_motion='reduce');pg.goto(U);t.open();t.start(n=1,g=0,l=1);x=t.S();h=x['h'][0];x['t']=0;x['sg']='m'
    while len(h)<42:h.append(x['st'].pop())
    t.put(x);t.eq('42 cards',pg.locator('.ko-h .gc').count(),42);t.fits('42 cards at 375');t.shot('42');pg.context.close();t.pg=old
T.run(tight)

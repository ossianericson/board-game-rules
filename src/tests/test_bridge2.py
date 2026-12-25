from cardlib import Test,C
from pw import pmt
T=Test('bridge','Bridge',same=['trick'],open=1,sets=[dict(g=0,l=1),dict(g=1,l=0)],mid=40)
B=lambda t:{'p':0,'x':-1,'xx':-2}.get(t) if t in('p','x','xx') else (int(t[0])-1)*5+'cdhsn'.index(t[1])+1
FULL=['As Ks Qs 7s 5s 8h 4h Kd Qd 6d Ac 8c 3c','Kh Qh 5h 2h Ts 8s 4d 3d 2d Qc Jc 5c 2c','Js 9s 6s 2s 9h 7h 3h Ad Jd 5d Kc 6c 4c','Ah Jh Th 6h 4s 3s Td 9d 8d 7d Tc 9c 7c']
def st(h=FULL,**k):
    H=[C(x) for x in h];s=dict(ver=1,n=4,lv=1,N=4,f0=0,g=[],to=[0,0],gv=1,D=0,zo=0,h=H,au=[],sg='b',ct=None,dm=-1,ex=0,pb=[[],[],[],[]],la=[None]*4,rs=None,gp=None,tr=[],ld=0,t=0,pl=0,tp=-1,tn=[0]*4,pd=[],vd=[0]*4,lt=None,ph='spel',o=dict(g=4,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);b=lambda k:pg.click('[data-b=%s]'%k);pm=lambda:pmt(pg).replace('\ufe0e','')
    t.put(st());t.eq('points told',pg.locator('#ko-y').inner_text().split('\n')[-1],'Du har 18 poäng');t.shot('bid');t.fits('bid');b('l1');b('t3');t.eq('what it promises',pm(),'1 ♠ lovar 12–21 poäng, minst 4 spader');t.shot('chosen');t.fits('chosen');card('As');t.eq('bid first',pm(),'Bjud först');b('go');t.eq('called',(t.S()['au'],t.S()['t']),([[0,B('1s')]],1))
    A=[[0,B('1s')],[1,0],[2,B('2s')],[3,0]];t.put(st(au=A));t.eq('partner',pg.locator('.bd-s').inner_text(),'Bo: 5–9 poäng, minst 4 spader');t.eq('lower levels off',[pg.locator('[data-b=l%d]'%i).is_disabled() for i in(1,2,4)],[True,False,False]);b('l4');b('t3');b('go');t.eq('4 spades',t.S()['au'][-1],[0,B('4s')])
    t.put(st(au=A+[[0,B('4s')],[1,0],[2,0]],t=3,pl=3));pg.click('#ko-m');s=t.S();t.eq('left of declarer leads',(s['sg'],s['ct'],s['t']),('s',dict(n=4,s='s',w=0,x=1),1));t.eq('dummy hidden',pg.locator('.bd-d').count(),0);t.shot('lead');pg.click('#ko-m');t.eq('dummy up, 13 cards, my turn',(pg.locator('.bd-d .gc').count(),t.S()['pl'],t.S()['t']),(13,2,0));t.shot('dummy');t.fits('dummy');card('Ac');t.eq('from dummy now',pm(),'Nu spelar du från träkarlen');pg.click('.bd-d .gc:not(.ej)');t.eq('dummy played',len(t.S()['h'][2]),12)
    t.put(st(au=[[0,0],[1,0],[2,B('1n')],[3,0],[0,0],[1,0]],t=1,pl=1,sg='s',ct=dict(n=1,s='n',w=2,x=1),dm=0,ld=3,**{}) | dict(t=3,pl=3));t.eq('I am dummy: may skip',pg.locator('#ko-f button').all_inner_texts(),['Hoppa till givens slut']);b('f');pg.wait_for_selector('[data-b=ny]',timeout=20000);s=t.S();t.eq('counted',(s['ph'],sum(s['tn']),len(s['g'])),('klar',13,1));t.shot('over');t.fits('over')
    t.put(st(h=['As','2h','3s','4h'],au=A+[[0,B('4s')],[1,0],[2,0],[3,0]],sg='s',ct=dict(n=4,s='s',w=0,x=1),dm=2,ex=1,tp=0,tn=[9,2,0,1],pd=[c for c in range(52) if c not in C('As 2h 3s 4h')]));card('As');[pg.click('#ko-m') for _ in range(2)]
    while t.S()['ph']=='spel':
        if t.S()['t']==0:pg.click('.bd-d .gc')
        pg.click('#ko-m')
    t.eq('420',(t.S()['to'],t.S()['g'][0]['t']),([420,0],10));t.shot('made');b('ny');t.eq('next deal: pair of the dealer vulnerable',(t.S()['D'],t.S()['zo'],pg.locator('.bd-v').count()),(1,1,2));pg.click('#px')
T.run(extra)

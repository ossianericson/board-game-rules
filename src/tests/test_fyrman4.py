from cardlib import Test,C
T=Test('fyrman','Fyrmanswhist',open=1,sets=[dict(g=1,l=1),dict(g=0,l=0)],mid=30)
def st(h,tr='',ld=0,t=0,**k):
    H=[C(x) for x in h];x=C(tr);a=sum(H,[])+x;s=dict(ver=1,n=4,lv=1,r4=0,gv=1,D=3,to=[0,0],h=H,la=[None]*4,sv=[-1]*4,k=0,rw=0,gp=None,tr=x,ld=ld,t=t,tp=-1,tn=[3]*4,pd=[c for c in range(52) if c not in a],vd=[0]*4,lt=None,ph='spel',o=dict(g=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);pm=lambda:pg.locator('#pm').inner_text()
    F=['As Kh 5d 3c','Ah 5h 6h 9s','2s 3s 4s 9h','5s 6s 7s Th'];t.put(st(F,k=-1,rw=-1,pd=[],tn=[0]*4));b=pg.locator('#ko-f button');t.eq('choose first',b.is_disabled(),True);card('3c');t.eq('nolo',b.inner_text(),'Visa: nolo');card('5d');t.eq('play',b.inner_text(),'Visa: spel');t.shot('show');t.fits('show');b.click();s=t.S();t.eq('red decides, right of me leads',(s['k'],s['rw'],s['t'],s['sv'][0]),(0,0,3,C('5d')[0]));t.shot('red');t.eq('card is back in the hand',len(s['h'][0]),4)
    t.put(st(['5h','3h','6h','8h'],tn=[4,2,2,4],k=1,rw=-1));card('5h');[pg.click('#ko-m') for _ in range(4)];s=t.S();t.eq('nolo counted',(s['ph'],s['gp']),('klar',[1,0]));t.shot('over');t.fits('over');pg.click('#px')
T.run(extra)

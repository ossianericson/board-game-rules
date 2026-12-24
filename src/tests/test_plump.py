from cardlib import Test,C
T=Test('plump','Plump',sets=[dict(n=1,m=0,t=0,l=1),dict(n=0,m=0,t=1,l=0),dict(n=2,m=1,t=0,l=1)],mid=40,big=[dict(n=2,m=2,t=1,l=1),dict(n=0,m=2,t=0,l=1)])
def st(h,tr='',ld=0,t=0,**k):
    H=[C(x) for x in h];x=C(tr);n=len(h);a=sum(H,[])+x;r=[c for c in range(52) if c not in a];s=dict(ver=1,n=n,lv=1,mx=10,tf=0,gv=9,nk=len(H[0]),D=2,to=[20,13,5],h=H,up=-1,st=r,la=[None]*n,bd=[-1]*n,bt=0,gp=None,tr=x,ld=ld,t=t,tp=-1,tn=[0]*n,pd=[],vd=[0]*n,lt=None,ph='spel',o=dict(n=n-1,m=10,t=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0])
    t.put(st(['As 3h','5s 6h','7s 8h'],bt=1,bd=[-1,1,0],D=0));t.eq('dealer may not say 1',[b.is_disabled() for b in pg.locator('.ko-nb').all()],[False,True,False]);t.shot('last');t.fits('last bid');card('As');t.eq('bid first',pg.locator('#pm').inner_text(),'Bjud först');pg.click('[data-b=n2]');t.eq('highest bidder leads',(t.S()['bd'],t.S()['t']),([2,1,0],0));card('As');[pg.click('#ko-m') for _ in range(3)];t.eq('one trick',t.S()['tn'],[1,0,0]);t.shot('play');card('3h');[pg.click('#ko-m') for _ in range(3)];s=t.S();t.eq('round over',(s['ph'],s['tn'],s['gp']),('klar',[1,0,1],[0,0,0]));t.shot('over');t.fits('over');pg.click('[data-b=ny]');t.eq('next',(t.S()['gv'],t.S()['nk']),(10,1));pg.click('#px')
T.run(extra)

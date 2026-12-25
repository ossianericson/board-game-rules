from cardlib import Test,C
T=Test('hearts','Hearts',sets=[dict(n=1,g=0,l=1),dict(n=0,g=0,l=0)],mid=40,big=[dict(n=1,g=0,l=1),dict(n=0,g=0,l=1)])
def st(h,tr='',ld=0,t=0,**k):
    H=[C(x) for x in h];x=C(tr);a=sum(H,[])+x;n=len(H);s=dict(ver=1,n=n,lv=1,gl=50,gv=1,D=0,to=[0]*n,h=H,la=[None]*n,sl=[[]]*n,rc=[],gp=None,mo=-1,br=False,pp=[0]*n,ut=[],ps=1,bt=0,tr=x,ld=ld,t=t,tp=-1,tn=[3]*n,pd=[c for c in range(52) if c not in a],vd=[0]*n,lt=None,ph='spel',o=dict(n=n-1,g=50,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);pm=lambda:pg.locator('#pm').inner_text()
    s=t.S();b=pg.locator('#ko-f button');t.eq('cannot pass yet',(b.inner_text(),b.is_disabled()),('Skicka till Ada (0/3)',True));x=s['h'][0][:3]
    for c in x:pg.click('.ko-h [data-k="%d"]'%c)
    pg.click('.ko-h .gc:not(.va)');t.eq('not four',pm(),'Det räcker med tre kort');t.shot('pass');t.fits('pass');pg.click('[data-b=b]');pg.wait_for_timeout(900);z=t.S();t.eq('passed on',(z['bt'],len(z['h'][0])+(1 if z['ld']==0 and z['tr'] else 0),any(c in z['h'][0] for c in x)),(0,13,False));t.eq('new cards are marked',pg.locator('.ko-h .sj-n').count(),3);t.shot('passed')
    t.put(st(['3h 5c','Qs 3d','4c 2h','5d 6h']));card('3h');t.eq('not open',pm(),'Hjärter är inte öppnad än');t.put(st(['3h 5c','Qs 3d','4c 2h','5d 6h'],tr='2c Ts 7c'.replace('Ts','Td'),ld=1));card('3h');t.eq('follow',pm(),'Du måste bekänna färg: klöver')
    t.put(st(['3s','Qs','4h','5h'],to=[40,10,10,10],pp=[0,11,0,0]));card('3s');[pg.click('#ko-m') for _ in range(4)];t.eq('moon',(t.S()['to'],t.S()['ph']) if t.S() else None,None);pg.wait_for_selector('.pc');t.shot('moon');t.eq('winner',pg.locator('.pc h3').inner_text(),'Ada vinner!');pg.click('#pno');t.shot('moontable');pg.click('#px')
T.run(extra)

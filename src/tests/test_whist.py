from cardlib import Test,C
T=Test('whist','Whist',sets=[dict(g=0,l=1),dict(g=1,l=0)],mid=40)
def st(h,tr='',tp=0,ld=0,t=0,**k):
    H=[C(x) for x in h];x=C(tr);a=sum(H,[])+x;s=dict(ver=1,n=4,lv=1,gl=5,gv=1,D=3,to=[0,0],h=H,up=C('2s')[0],gp=None,la=[None]*4,tr=x,ld=ld,t=t,tp=tp,tn=[3,3,3,3],pd=[c for c in range(52) if c not in a],vd=[0]*4,lt=None,ph='spel',o=dict(g=5,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0])
    s=st(['5h Kh 9s','3h 4h','6h 7h','8h 9h'],'2h',ld=3);t.put(s);t.eq('follow suit',pg.locator('.ko-h .gc:not(.ej)').count(),2);card('9s');t.eq('why',pg.locator('#pm').inner_text(),'Du måste bekänna färg: hjärter');t.shot('turn')
    card('Kh');t.eq('played',(t.S()['t'],len(t.S()['tr'])),(1,2));pg.click('#ko-m');pg.click('#ko-m');t.eq('full trick stays',(t.S()['t'],len(t.S()['tr'])),(-1,4));t.shot('full');t.eq('who',pg.locator('#pm').inner_text(),'Du tar sticket');pg.click('#ko-m');t.eq('taken',(t.S()['tn'],t.S()['t']),([4,3,3,3],0))
    t.put(st(['5h','3h','6h','8h'],tn=[4,2,4,2]));card('5h');[pg.click('#ko-m') for _ in range(4)];t.eq('deal over',(t.S()['ph'],t.S()['gp']),('klar',[2,0]));t.shot('dealover');t.fits('deal over');pg.click('[data-b=ny]');t.eq('next dealer',(t.S()['D'],len(t.S()['h'][0])),(0,13));pg.click('#px')
T.run(extra)

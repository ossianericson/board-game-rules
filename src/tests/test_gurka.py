from cardlib import Test,C
T=Test('gurka','Gurka',sets=[dict(n=1,g=0,l=1),dict(n=3,g=1,r=1,a=1,l=0),dict(n=0,g=0,e=1,l=1)],big=[dict(n=1,g=1,l=1),dict(n=3,g=1,l=1)],mid=30)
def st(h,**k):
    H=[C(x) for x in h];a=sum(H,[]);n=len(H);tr=k.get('tr',[]);r=[c for c in range(52) if c not in a and c not in [q[1] for q in tr]];s=dict(ver=1,n=n,lv=1,gl=30,pv=0,ac=0,fo=0,gv=1,D=n-1,to=[0]*n,pl=[0]*n,h=H,st=r[:52-6*n],tr=tr,sq=6-len(H[0]),pd=[],lo=[2]*n,gp=None,wc=0,la=[None]*n,ld=0,nr=3,t=0,ph='spel',o=dict(n=n-1,g=30,r=0,a=0,e=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);pm=lambda:pg.locator('#pm').inner_text()
    t.put(st(['9s 4c Kd 7h','Ts 3c 9d','Kc 2s 5d'],tr=[[1,C('8d')[0]],[2,C('Th')[0]]],ld=1));t.eq('what to do',pm(),'Din tur · minst 10, eller ditt lägsta');t.eq('dark cards',pg.locator('.ko-h .ej').count(),2);t.shot('follow');card('9s');t.eq('not allowed',pm(),'Minst 10, eller ditt lägsta kort');card('4c');t.eq('lowest is fine',(pm(),t.S()['t']),('Bo tar sticket',-1));t.shot('trick')
    t.put(st(['As','Kd','Kc','Qh'],to=[20,16,17,3]));card('As');pg.wait_for_timeout(6200);t.eq('deal over',(t.S()['ph'],t.S()['pl']),('klar',[4,0,0,0]));t.fits('deal over');t.shot('klar');pg.click('[data-b=ny]');t.eq('skip button',pg.locator('[data-b=f]').count(),1);t.shot('out');pg.click('[data-b=f]');pg.wait_for_selector('.pc',timeout=60000);t.eq('skipped to the end',t.S(),None);t.shot('over');pg.click('#pno');pg.click('#px')
T.run(extra)

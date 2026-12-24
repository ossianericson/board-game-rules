from cardlib import Test,C
T=Test('kasino','Kasino',sets=[dict(n=1,g=0,h=0,l=1),dict(n=0,g=0,h=1,l=0),dict(n=2,g=1,h=0,l=1)],mid=40)
def st(h,t,**k):
    H=[C(x) for x in h];tb=C(t);a=sum(H,[])+tb;n=len(H);r=[c for c in range(52) if c not in a];r=r[:len(r)//(4*n)*(4*n)];s=dict(ver=1,n=n,lv=1,gl=16,hv=0,gv=1,D=n-1,to=[0]*n,h=H,st=r,tbl=tb,cp=[[] for _ in H],tb=[0]*n,lt=-1,la=[None]*n,gp=None,it=None,nr=3,t=0,ph='spel',o=dict(n=n-1,g=16,h=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);tb=lambda c:pg.click('[data-b=t%d]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pg.locator('#pm').inner_text()
    t.put(st(['9s Kc','3c 4c','8s 8h'],'9h 3h 6d Kd'));card('9s');t.eq('choices',foot(),['Lägg på bordet','Visa vad jag kan ta']);tb('3h');t.eq('not yet',(pm(),pg.locator('[data-b=k]').is_disabled()),('Det stämmer inte än',True));tb('6d');t.eq('now',(pm(),foot()),('Det går',['Rensa','Ta 2 kort']));t.shot('take');t.fits('take');pg.click('[data-b=u]');pg.click('[data-b=v]');t.eq('shows the biggest',foot(),['Rensa','Ta 3 kort']);pg.click('[data-b=k]');t.eq('took',(len(t.S()['cp'][0]),t.S()['t'],len(t.S()['tbl'])),(4,1,1));t.shot('took')
    t.put(st(['9s Kc','3c 4c','8s 8h'],'9h 3h 6d Kd'));tb('9h');card('9s');pg.click('[data-b=k]');t.eq('table card first works too',len(t.S()['cp'][0]),2)
    t.put(st(['9s Kc','3c 4c','8s 8h'],' '.join(a+b for b in 'cd' for a in 'A2456789')+' Td Jd'));t.fits('18 on the table');t.shot('many')
    t.put(st(['Kc','3c'],'Kd',st=[],cp=[C('As 2s 5s'),C('Ah Ac Td')],lt=1));card('Kc');tb('Kd');pg.click('[data-b=k]');pg.click('#ko-m');s=t.S();t.eq('counted',(s['ph'],s['gp'],s['tb']),('klar',[2+1+1+1+1+1,2+2],[1,0]));t.shot('over');t.fits('over');pg.click('#px')
T.run(extra)

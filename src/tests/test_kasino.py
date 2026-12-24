from cardlib import Test,C
T=Test('kasino','Kasino',sets=[dict(n=1,g=0,h=0,l=1),dict(n=0,g=0,h=1,l=0),dict(n=2,g=1,h=0,l=1),dict(n=2,g=0,h=0,b=1,l=1),dict(n=0,g=0,h=1,b=1,l=1)],big=[dict(n=2,g=1,h=0,l=1),dict(n=2,g=0,b=1,l=1)],mid=40)
def st(h,t,**k):
    H=[C(x) for x in h];tb=C(t);a=sum(H,[])+tb;n=len(H);r=[c for c in range(52) if c not in a];r=r[:len(r)//(4*n)*(4*n)];s=dict(ver=1,n=n,lv=1,gl=16,hv=0,gv=1,D=n-1,to=[0]*n,h=H,st=r,tbl=tb,cp=[[] for _ in H],tb=[0]*n,lt=-1,la=[None]*n,gp=None,it=None,nr=3,t=0,ph='spel',o=dict(n=n-1,g=16,h=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);tb=lambda c:pg.click('[data-b=t%d]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pg.locator('#pm').inner_text()
    t.put(st(['9s Kc','3c 4c','8s 8h'],'9h 3h 6d Kd'));card('9s');t.eq('choices',foot(),['Lägg på bordet','Visa vad jag kan ta']);tb('3h');t.eq('not yet',(pm(),pg.locator('[data-b=k]').is_disabled()),('Det stämmer inte än',True));tb('6d');t.eq('now',(pm(),foot()),('Det går',['Rensa','Ta 2 kort']));t.shot('take');t.fits('take');pg.click('[data-b=u]');pg.click('[data-b=v]');t.eq('shows the biggest',foot(),['Rensa','Ta 3 kort']);pg.click('[data-b=k]');t.eq('took',(len(t.S()['cp'][0]),t.S()['t'],len(t.S()['tbl'])),(4,1,1));t.shot('took')
    t.put(st(['9s Kc','3c 4c','8s 8h'],'9h 3h 6d Kd'));tb('9h');card('9s');pg.click('[data-b=k]');t.eq('table card first works too',len(t.S()['cp'][0]),2)
    t.put(st(['9s Kc','3c 4c','8s 8h'],' '.join(a+b for b in 'cd' for a in 'A2456789')+' Td Jd'));t.fits('18 on the table');t.shot('many')
    B=lambda v,c,o,m=0:dict(v=v,c=C(c),m=m,o=o);bl=lambda *a,**k:st(*a,bld=1,**{'bd':[],**k});bd=lambda:[[b['v'],len(b['c']),b['m'],b['o']] for b in t.S()['bd']]
    t.put(bl(['3s 8c 2d','9c 4c','7s Qh'],'5h Kd'));card('3s');tb('5h');t.eq('may build',(pm(),foot()),('Du kan bygga',['Rensa','Bygg 8']));t.shot('build');pg.click('[data-b=b8]');t.eq('built',(bd(),t.S()['t']),([[8,2,0,0]],1));t.shot('built');t.fits('built')
    t.put(bl(['2d Qs','9c 4c','7s Qh'],'5h Kd'));card('2d');tb('5h');t.eq('lacks the card',(pm(),foot()),('Du har inget annat kort som tar ett bygge på 7',['Rensa','Ta 1 kort']))
    t.put(bl(['5s 5c Tc','9c 4c'],'5h Kd'));card('5s');tb('5h');t.eq('three ways',foot(),['Rensa','Ta 1 kort','Bygg 5','Bygg T'.replace('T','10')]);t.fits('three ways')
    t.put(bl(['8c As 9d','9c 4c','7s Qh'],'Kd',bd=[B(8,'5h 3s',1)]));card('As');pg.click('[data-b=B8]');t.eq('raise',foot(),['Rensa','Bygg 9']);t.shot('raise');card('8c');t.eq('or take',foot(),['Rensa','Ta 2 kort']);pg.click('[data-b=k]');t.eq('took the build',(bd(),len(t.S()['cp'][0]),t.S()['tb'][0]),([],3,0))
    t.put(bl(['8c As 9d','9c 4c','7s Qh'],'8d',bd=[B(8,'5h 3s',0)]));card('As');t.eq('owner may not leave a card',(pm(),pg.locator('[data-b=l]').is_disabled()),('Du äger ett bygge: ta eller bygg',True));card('8c');pg.click('[data-b=v]');t.eq('shows build and card',foot(),['Rensa','Ta 3 kort']);pg.click('[data-b=u]');tb('8d');t.eq('must keep the card',pm(),'Du behöver det kortet till ditt eget bygge')
    t.put(bl(['8c As 9d 2h','9c 4c','7s Qh','6s 6d'],'Kd Kc Qd 4d 2s',bd=[B(8,'5h 3s 7d Ac 8d 6c 2c',1,1),B(9,'5c 4s 9s',2,1),B(14,'Ks Ah',3)]));t.fits('three builds');t.shot('builds')
    t.put(st(['Kc','3c'],'Kd',st=[],cp=[C('As 2s 5s'),C('Ah Ac Td')],lt=1));card('Kc');tb('Kd');pg.click('[data-b=k]');pg.click('#ko-m');s=t.S();t.eq('counted',(s['ph'],s['gp'],s['tb']),('klar',[2+1+1+1+1+1,2+2],[1,0]));t.shot('over');t.fits('over');pg.click('#px')
T.run(extra)

from cardlib import Test,C
T=Test('vandtia','Vändtia',sets=[dict(n=1,s=0,c=0,l=1),dict(n=0,s=1,c=0,l=0),dict(n=2,s=0,c=1,l=1)],mid=60)
def st(h,u,d,pile,stock='',**k):
    H,U,D=[[C(x) for x in z] for z in(h,u,d)];dc=C(pile);s0=C(stock);a=sum(H+U+D,[])+dc+s0;s=dict(ver=1,n=len(h),lv=1,sj=0,ch=0,h=H,u=U,d=D,D=len(h)-1,st=s0,dc=dc,ut=[c for c in range(52) if c not in a],sw=0,t=0,la=[None]*len(h),pl=[0]*len(h),lp=[],tv=0,nr=5,ph='spel',o=dict(n=len(h)-1,s=0,c=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:[x.strip() for x in pg.locator('#ko-f button').all_inner_texts()]
    s=t.S();t.eq('swapping first',(s['sw'],foot()),(4,['Klar, börja']));t.shot('swap');a,b=s['h'][0][0],s['u'][0][1];pg.click('.ko-h [data-k="%d"]'%a);pg.click('[data-b=u%d]'%b);z=t.S();t.eq('swapped',(a in z['u'][0],b in z['h'][0]),(True,True));pg.click('[data-b=u%d]'%a);pg.click('.ko-h [data-k="%d"]'%b);z=t.S();t.eq('and back, table card first',(a in z['h'][0],b in z['u'][0]),(True,True));pg.click('[data-b=k]');t.eq('others swap',t.S()['sw']<4,True)
    O=['3c 4c 6d','8c 9c'];t.put(st(['5s 5h 9h 3h']+O,['Ks Kd','Qs Jd Tc','4d 4h'],['2s 7d 8h','2h 6c 7c','3s 3d'],'4s 5d',stock='8s 8d Ah'));t.shot('turn');t.eq('face-down cards not in the page',[c for c in('2 i','7 i') if any(c in x for x in t.labels())],[]);t.eq('lit',pg.locator('.ko-h .gc:not(.ej)').count(),3);card('3h');t.eq('why',pg.locator('#pm').inner_text(),'För lågt. Det måste vara lika eller högre');card('5s');card('5h');t.eq('two',foot(),['Lägg 2 kort']);pg.click('[data-b=p]');t.eq('played',(t.S()['t'],len(t.S()['dc'])),(1,4))
    t.put(st(['Ts Ah 9h']+O,['Ks Kd','Qs Jd Tc','4d 4h'],['2s 7d 8h','2h 6c 7c','3s 3d'],'4s 5d',stock='8s 8d'));card('Ts');t.eq('turned, my turn',(t.S()['t'],t.S()['dc'],foot()),(0,[],[]));t.shot('turned')
    t.put(st(['3h']+O,['Ks Kd','Qs Jd Tc','4d 4h'],['2s 7d 8h','2h 6c 7c','3s 3d'],'4s 5d'));t.eq('take',foot(),['Ta upp 2']);pg.click('[data-b=t]');t.eq('took',len(t.S()['h'][0]),3)
    t.put(st(['']+O,['Ks Kd','Qs Jd Tc','4d 4h'],['2s 7d 8h','2h 6c 7c','3s 3d'],'4s 5d'));t.shot('table');card('Ks');card('Kd');pg.click('[data-b=p]');t.eq('from the table',t.S()['u'][0],[])
    t.put(st(['']+O,['','Qs Jd Tc','4d 4h'],['2s 7d 8h','2h 6c 7c','3s 3d'],'4s Kh'));t.shot('blind');t.fits('blind');pg.click('[data-b=d1]');t.eq('blind card failed',(len(t.S()['h'][0]),len(t.S()['d'][0])),(3,2));t.shot('failed')
    t.put(st(['3h']+O,['Ks Kd','Qs Jd Tc','4d 4h'],['2s 7d 8h','2h 6c 7c','3s 3d'],'4s Kh',stock='9s 5c',ch=1));t.eq('try',foot(),['Chansa','Ta upp 2']);pg.click('[data-b=c]');t.eq('tried',(len(t.S()['h'][0]),len(t.S()['st'])),(4,1))
    many=' '.join(r+x for r in '3456789JQ' for x in 'shd')+' Ac';t.put(st([many,'3c 4c'],['Ks Kd As','Qc Jc Tc'],['2s 7c 8c','2h 6c 9c'],'Kh'));t.fits('28 cards');t.shot('many')
    t.put(st(['Ah','3c 4c'],['','Qc Jc Tc'],['','2h 6c 9c'],'Kh'));card('Ah');t.eq('out',t.S(),None);pg.wait_for_selector('.pc');t.eq('title',pg.locator('.pc h3').inner_text(),'Du blev klar först!');pg.click('#px')
T.run(extra)

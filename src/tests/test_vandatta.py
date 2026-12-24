from cardlib import Test,C,U
T=Test('vandatta','Vändåtta',sets=[dict(n=2,r=0,l=1),dict(n=0,r=1,l=0),dict(n=3,r=1,l=1)])
def st(h,top,**k):
    H=[C(x) for x in h];dc=C(top);u=sum(H,[])+dc;s=dict(ver=1,n=len(h),lv=1,R=1,gv=1,D=len(h)-1,to=[0]*len(h),h=H,dc=dc,st=[c for c in range(52) if c not in u],su=dc[-1]//13,la=[None]*len(h),kv=[0]*len(h),dr=0,pa=0,ag=0,w=-1,gp=None,lft=None,t=0,ph='spel',o=dict(n=len(h)-1,r=1,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:[x for x in pg.locator('#ko-f button').all_inner_texts()]
    t.put(st(['5s 9h 9s 2d 8c Ac','3c 4c 7d Kd'],'5h'));t.eq('lit cards',pg.locator('.ko-h .gc:not(.ej)').count(),3);t.shot('turn')
    card('2d');t.eq('says why',pg.locator('#pm').inner_text(),'Måste vara samma färg eller valör');card('9h');t.eq('choose more',foot(),['Lägg 1 kort']);card('9s');t.shot('several');t.eq('two',foot(),['Lägg 2 kort']);pg.click('[data-b=lay]');t.eq('last suit',(t.S()['su'],t.S()['t']),(0,1))
    t.put(st(['5s 9h 8c Ac','3c 4c 7d Kd'],'5h'));card('8c');t.shot('suit');t.eq('four suits',len(foot()),4);pg.click('[data-b=s3]');t.eq('suit chosen',t.S()['su'],3);t.shot('eight')
    t.put(st(['5h Kc','3c 4c 7d Kd'],'2h'));t.eq('lappen shown',foot()[0],'Lappen!');pg.click('[data-b=lap]');card('5h');t.eq('said it',len(t.S()['h'][0]),1)
    t.put(st(['5h Kc','3c 4c 7d Kd'],'2h'));card('5h');t.eq('forgot it',len(t.S()['h'][0]),4)
    t.put(st(['5s Kc','3c 4c 7d Kd'],'2h'));[pg.click('[data-b=d]') for _ in range(2)];t.eq('drew two',(len(t.S()['h'][0]),t.S()['dr']),(4,2));t.shot('draw')
    t.put(st(['5h 5c','3c 4c 8d Kd'],'2h',R=2,o=dict(n=1,r=2,l=1)));card('5h');card('5c');pg.click('[data-b=lay]');t.eq('deal over',(t.S()['ph'],t.S()['to']),('klar',[0,13]));t.shot('dealover');t.fits('deal over');pg.click('[data-b=ny]');t.eq('next deal',(t.S()['gv'],t.S()['ph']),(2,'spel'));pg.click('#px')
def tight(t):
    extra(t);old=t.pg;t.pg=pg=t.ctx(t.b,320,568,reduced_motion='reduce');pg.goto(U);hands=['5s 9h 8c Ac Kd Qh','3c 4c 7d Kh 2s 3s','6s 6h 6d 6c 7s','Ts Th Td Tc Js Jh']
    x=st(hands+['8h'],'5h');x.update(ph='klar',t=-1,w=4,gp=[14,6,5,6,0],to=[14,6,5,6,0],lft=x['h'][:4]+[[]],R=3);x['o']=dict(n=4,r=1,l=1);t.put(x);t.fits('result for five at 320');t.shot('over320');pg.context.close();t.pg=old
T.run(tight)

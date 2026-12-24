from cardlib import Test,C
T=Test('gin','Gin rummy',sets=[dict(g=0,l=1),dict(g=1,l=0),dict(g=0,k=1,l=1)],mid=20)
def st(h,top,**k):
    H=[C(x) for x in h];dc=C(top);a=sum(H,[])+dc;s=dict(ver=1,n=2,lv=1,gl=100,gv=1,D=1,to=[0,0],hw=[0,0],sum=None,h=H,dc=dc,st=[c for c in range(52) if c not in a],pu=[[],[]],dn=-1,tk=-1,sg='d',of=0,rv=None,gp=None,la=[None,None],t=0,ph='spel',o=dict(g=100,l=1));s.update(k);return s
A='As 2s 3s 5h 5d 5c 9s 9h 9d 4h';B='Ks Kh Kd 4s 6h Qs Js 2c 7d 8d'
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pg.locator('#pm').inner_text()
    t.put(st([A,B],'Tc 4c',sg='u'));t.eq('offer',foot(),['Nej tack','Ta kortet']);t.eq('loose cards',pg.locator('#ko-y').inner_text().split('\n')[-1],'Lösa kort: 4');t.eq('groups marked',[pg.locator('.gi-%d'%i).count() for i in range(3)],[3,3,3]);t.shot('offer');pg.click('[data-b=n]');t.eq('dealer next',t.S()['t'],1)
    t.put(st([A,B],'Tc 4c'));card('4h');t.eq('first take',pm(),'Ta först ett kort från talongen eller högen');pg.click('[data-b=t]');t.eq('took it',(t.S()['tk'],len(t.S()['h'][0])),(C('4c')[0],11));card('4c');t.eq('not that one',pm(),'Du får inte slänga kortet du just tog');card('4h');t.eq('knock or throw',foot(),['Släng','Knacka med 4']);t.shot('knock');t.fits('knock');pg.click('[data-b=k]');s=t.S();t.eq('knocked',(s['ph'],s['rv']['r'],s['to'][0]>0),('klar','k',True));t.shot('over');t.fits('over')
    t.put(st(['As 2s 3s 5h 5d 5c 9s 9h 9d Kh',B.replace('Kh','Kc')],'Tc 9c'));pg.click('[data-b=t]');card('Kh');t.eq('gin',foot(),['Släng','Gin!']);pg.click('[data-b=k]');t.eq('counted',t.S()['rv']['r'],'g');t.shot('gin');pg.click('#px')
    t.put(st([A,B],'3c 4c',ok=1,kl=3));t.eq('limit shown',pg.locator('#ko-y').inner_text().split('\n')[-1],'Lösa kort: 4 · knackgräns 3');pg.click('[data-b=t]');card('4h');t.eq('4 is too much',foot(),['Släng']);t.shot('oklahoma');t.fits('oklahoma');pg.click('#px')
T.run(extra)

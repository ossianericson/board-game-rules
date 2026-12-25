from cardlib import Test,C
from pw import pmt
T=Test('president','President',sets=[dict(n=1,g=0,l=1),dict(n=3,g=0,e=1,l=0),dict(n=0,g=1,x=0,l=1)],big=[dict(n=1,g=1,l=1),dict(n=0,g=1,l=1),dict(n=3,g=1,l=1)],mid=30)
def st(h,**k):
    H=[C(x) for x in h];a=sum(H,[]);n=len(H);s=dict(ver=1,n=n,lv=1,gl=5,eq=0,xc=2,gv=1,D=n-1,to=[0]*n,pl=[0]*n,tl=None,h=H,pd=[c for c in range(52) if c not in a],tr=[],ps=0,la=[None]*n,gp=None,nr=9,ex=[],sg='p',t=0,ph='spel',o=dict(n=n-1,g=5,x=2,e=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pmt(pg)
    t.put(st(['7s 7h 7d 4c Ks','3c 4d 9d','5s 6s 8c','Th Jh']));t.eq('lead',(pm(),foot()),('Din tur · börja med vad du vill',['Välj kort']));card('7h');t.eq('all three',foot(),['Lägg 3 7:or']);card('7h');t.eq('keep one',foot(),['Lägg 2 7:or']);t.shot('lead');pg.click('[data-b=p]');t.eq('played',(len(t.S()['h'][0]),t.S()['t']),(3,1));t.shot('played')
    t.put(st(['7s 7h 7d 4c Ks','3c 4d 9d','5s 6s 8c'],tr=[[2,C('5h 5d')]]));t.eq('two higher than 5',pm(),'Din tur · 2 lika, högre än 5');t.eq('dark',pg.locator('.ko-h .ej').count(),2);card('Ks');t.eq('needs two',pm(),'Det behövs 2 av samma');card('7d');t.eq('two marked',foot(),['Passa','Lägg 2 7:or']);t.shot('follow');pg.click('[data-b=x]');t.eq('passed',t.S()['la'][0],['x'])
    t.put(st(['2s As 7d 4c Ks 2h Ad','3c 4d 9d 6h 6d','5s 6s 8c Tc Td','3h 3d 3s'],sg='x',t=0,tl=[1,2,3,4],gv=2,ex=[dict(a=3,b=0,c=C('2h Ad'),d=[]),dict(a=2,b=1,c=C('6d'),d=[])],nr=0));t.eq('president chooses',(pm(),foot(),pg.locator('[data-b=g]').is_disabled()),('Välj vad Cleo får tillbaka',['Ge tillbaka 2 kort'],True));card('4c');card('7d');t.shot('swap');t.fits('swap');pg.click('[data-b=g]');t.eq('given',(len(t.S()['h'][0]),len(t.S()['h'][3])),(5,5))
    t.put(st(['4c','Kc 4d','5s 6s'],tl=[2,3,1]));card('4c');pg.click('[data-b=p]');t.eq('out first',t.S()['pl'],[1,0,0]);t.eq('skip',foot(),['Hoppa till givens slut']);t.shot('out');pg.click('[data-b=f]');pg.wait_for_selector('.ko-e',timeout=20000);t.fits('over');t.shot('over');pg.click('[data-b=ny]');pg.wait_for_timeout(80);t.eq('exchange',t.S()['sg'],'x');pg.click('#px')
T.run(extra)

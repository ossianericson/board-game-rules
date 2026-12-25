from cardlib import Test,C
from pw import pmt
T=Test('femhundra','Femhundra','500 rummy',key='500 rummy',sets=[dict(n=1,g=0,l=1),dict(n=0,g=0,l=0),dict(n=2,g=0,l=1)],big=[dict(n=1,g=2,l=1),dict(n=2,g=2,l=1),dict(n=0,g=2,l=1)],mid=30)
def grp(t,k,o=1):
    c=C(t);p=sorted(x%13+1 for x in c);return dict(k=k,z=c[0]//13 if k=='r' else c[0]%13,lo=p[0] if k=='r' else 0,hi=p[-1] if k=='r' else 0,c=c,o=[o]*len(c))
def st(h,dc,**k):
    H=[C(x) for x in h];d=C(dc);n=len(H);a=sum(H,[])+d+sum([g['c'] for g in k.get('md',[])],[]);s=dict(ver=1,n=n,lv=1,gl=500,gv=1,D=n-1,to=[0]*n,h=H,dc=d,st=[c for c in range(52) if c not in a],md=[],tp=[0]*n,kn=[[] for _ in H],rq=-1,tk=-1,gp=None,out=-1,la=[None]*n,nr=3,sg='d',t=0,ph='spel',o=dict(n=n-1,g=500,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pmt(pg)
    t.put(st(['7s 7h 2c Kd','3c 4c 9d','5s 6s'],'7d 5h Js'));t.eq('two may be taken',pg.locator('.fh-d.ok').count(),2);pg.click('[data-b=p1]');t.eq('not the 5',pm(),'5♥︎ går inte att lägga ut direkt');pg.click('[data-b=p0]');t.eq('three cards',(pm(),foot()),('Då måste du lägga ut 7♦︎',['Dra från talongen','Ta 3 kort']));t.shot('pile');t.fits('pile');pg.click('[data-b=t]');t.eq('must use it',pm(),'Lägg först ut 7♦︎');pg.click('#pm');pg.wait_for_selector('#tpr i');t.eq('the tip marks the group',(pm()[:16],foot()),('Tips · lägg ut 7',['Lägg ut · 21 p']));t.shot('group');pg.click('[data-b=m]');t.eq('points',t.S()['tp'],[21,0,0]);card('Kd');pg.click('[data-b=s]');t.eq('thrown',(t.S()['dc'],t.S()['t']),(C('Kd'),1));t.shot('thrown')
    t.put(st(['7s 2c Kd','3c 4c 9d','5s 6s'],'5h Js',sg='m',tk=C('Kd')[0],la=[['t',C('Kd'),0,-1],None,None],md=[grp('4s 5s 6s','r'),grp('2s 2h 2d','s',2)]));card('Kd');t.eq('may not throw it',pm(),'Du får inte slänga kortet du just tog');card('Kd');card('7s');t.eq('add or throw',foot(),['Lägg till 4–6♠︎ · 7 p','Släng']);t.shot('add');pg.click('[data-b=g1]');t.eq('not there',pm(),'Passar inte där');pg.click('[data-b=g0]');t.eq('added',(t.S()['tp'],t.S()['md'][0]['hi']),([7,0,0],7));card('2c');t.eq('a card must be left',foot(),['Släng'])
    m=[grp('4s 5s 6s 7s','r'),grp('2s 2h 2d','s'),grp('9s 9h 9d 9c','s'),grp('Js Qs Ks','r'),grp('3h 4h 5h 6h','r'),grp('Td Jd Qd','r')];t.put(st(['As Ac Kh Qh Th 8c 7c 6c 5c 4c 3c 2c Kc Qc Jc','3s 4d','5d 6d'],'8d 8h Ad 3d Jh Ts',md=m));t.fits('long hand');t.shot('many')
    t.put(st(['2c 3d','3c 4c Ad'],'5h',st=[],tp=[40,10]));t.eq('stock empty',foot(),['Avsluta given']);pg.click('[data-b=x]');t.eq('over',(t.S()['ph'],t.S()['gp']),('klar',[35,-12]));t.fits('over');t.shot('over');pg.click('#px')
T.run(extra)

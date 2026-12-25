from cardlib import Test
T=Test('domino','Domino','Dominoes',key='Dominoes',sets=[dict(n=1,g=0,d=0,l=1),dict(n=2,g=1,d=0,l=0),dict(n=0,g=0,d=1,l=1)],big=[dict(n=0,g=1,d=0,l=1),dict(n=2,g=1,d=0,l=1)],mid=12)
A=[(a,b) for a in range(7) for b in range(a,7)];I=lambda t:A.index(tuple(sorted(map(int,t))));Cs=lambda t:[I(x) for x in t.split()]
def st(h,ln='',**k):
    H=[Cs(x) for x in h];L=[[I(x),int(x[0]),int(x[1])] for x in ln.split()];u=sum(H,[])+[q[0] for q in L];n=len(h)
    s=dict(ver=1,n=n,lv=1,dw=1,gl=61,gv=1,fs=0,to=[0]*n,h=H,st=[c for c in range(28) if c not in u],ln=L,first=L[0][0] if L else None,ls=n-1,ps=0,nr=len(L),no=[[] for _ in H],gp=None,pp=None,cu='',la=[None]*n,t=0,ph='spel',o=dict(n=n-1,g=61,d=1,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;tap=lambda x:pg.click('.do-h [data-k="%d"]'%I(x));pm=lambda:pg.locator('#pm').inner_text()
    t.put(st(['63 55 21 34','00 11'],'36 64'));t.eq('ends',pm(),'Din tur · ändarna är 3 och 4');t.eq('dark tiles',pg.locator('.do-h .ej').count(),2);tap('55');t.eq('why not',pm(),'Det ska vara en 3 eller en 4');tap('34');t.eq('which end',(pm(),pg.locator('#ko-f button').all_inner_texts()),('Din tur · vilken ände?',['Lägg mot 3','Lägg mot 4']));t.shot('choose');pg.click('[data-b=s0]');t.eq('laid to the left',t.S()['ln'][0],[I('34'),4,3])
    t.put(st(['55 11','00 22'],'36 64'));t.eq('must draw',pm(),'Din tur · inget passar, dra');n=len(t.S()['h'][0]);pg.click('[data-b=d]');t.eq('drew one',len(t.S()['h'][0]),n+1)
    t.put(st(['55 11','00 22'],'36 64',st=[I('05'),I('02')]));pg.click('[data-b=x]');t.eq('passed',t.S()['la'][0][0],'x')
    t.put(st(['34','00 11'],'36 64'));tap('34');pg.click('[data-b=s1]');pg.wait_for_timeout(50);t.eq('out',(t.S()['ph'],t.S()['to']),('klar',[2,0]));t.fits('deal over');t.shot('klar');t.eq('hands are shown','0–0' in pg.locator('.ko-e').inner_text(),True)
    # a long line: nothing overlaps and neighbours touch
    long='66 65 54 44 43 32 22 21 11 10 00 06 63 33 31 14 46 62 20 05 55 53 30 04 42 25 51 16'.split();good=[]
    for x in long:
        if good and good[-1][1]!=x[0]:x=x[::-1]
        if good and good[-1][1]!=x[0]:continue
        good.append(x)
    for f in(0,len(good)//2,len(good)-1):
        L=[[I(x),int(x[0]),int(x[1])] for x in good];rest=[c for c in range(28) if c not in [q[0] for q in L]] or [0];z=st(['00','00'],st=[],first=L[f][0],nr=9);z['h']=[rest[:3],rest[-1:]];z['ln']=L;t.put(z);q=pg.evaluate("[...document.querySelectorAll('svg.do-m rect')].map(e=>[+e.getAttribute('x'),+e.getAttribute('y'),+e.getAttribute('width'),+e.getAttribute('height')])");t.eq('%d tiles drawn'%len(L),len(q),len(L))
        over=[(i,j) for i in range(len(q)) for j in range(i) if q[i][0]<q[j][0]+q[j][2] and q[j][0]<q[i][0]+q[i][2] and q[i][1]<q[j][1]+q[j][3] and q[j][1]<q[i][1]+q[i][3]];t.eq('no tile on another, first %d'%f,over,[]);far=[i for i in range(1,len(q)) if max(q[i][0]-q[i-1][0]-q[i-1][2],q[i-1][0]-q[i][0]-q[i][2],q[i][1]-q[i-1][1]-q[i-1][3],q[i-1][1]-q[i][1]-q[i][3])>.1];t.eq('all touch',far,[]);t.shot('long%d'%f)
T.run(extra)

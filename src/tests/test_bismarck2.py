from cardlib import Test,C
T=Test('bismarck','Bismarck',open=1,sets=[dict(d=1,l=0),dict(d=0,l=1)],mid=30,big=[dict(d=0,l=1)])
def st(h,tr='',ld=0,t=0,**k):
    H=[C(x) for x in h];x=C(tr);a=sum(H,[])+x;q=[c for c in range(52) if c not in a];s=dict(ver=1,n=3,lv=1,vs=dict(k=['s','f','n','p'],f=0),f0=2,g=[],to=[0,0,0],gv=1,D=2,F=0,tb=C('As Ks Qs Js'),h=H,ut=q[:4],kd='n',gp=None,la=[None]*3,sg='s',tr=x,ld=ld,t=t,tp=-1,tn=[6,5,4],pd=q[4:],vd=[0]*3,lt=None,ph='spel',o=dict(d=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;L='2s 3s 4s 5s 6s 7s 8s 9s Ts 2h 3h 4h 5h 6h 7h 8h'.split();r=[a+b for b in 'shdc' for a in 'A23456789TJQK'];r=[c for c in r if c not in L and c not in('As','Ks','Qs','Js')]
    t.put(st([' '.join(L),' '.join(r[:16]),' '.join(r[16:])],sg='v',kd='',ut=[],pd=[],tn=[0,0,0]));t.eq('own hand not shown before the choice',pg.locator('.ko-h .gc:not(.dn)').count(),0);t.eq('four games',pg.locator('#ko-f button').all_inner_texts(),['Spader','Trumf','Sang','Pass']);t.shot('choose');t.fits('choose');pg.click('[data-b=kf]');t.shot('suit');pg.click('[data-b=z1]');s=t.S();t.eq('chosen',(s['kd'],s['tp'],len(s['h'][0])),('f',1,20));t.eq('new cards marked',pg.locator('.ko-h .sj-n').count(),4);t.fits('20 cards')
    for c in '2s 3s 4s 5s'.split():pg.click('.ko-h [data-k="%d"]'%C(c)[0])
    t.shot('aside');pg.click('[data-b=b]');t.eq('my lead',(t.S()['sg'],len(t.S()['h'][0]),t.S()['t']),('s',16,0));t.shot('play');t.fits('play')
    t.put(st(['5h','3h','6d']));pg.click('.ko-h .gc');[pg.click('#ko-m') for _ in range(3)];s=t.S();t.eq('counted',(s['ph'],s['tn'],s['gp']),('klar',[7,5,4],[-1,1,0]));t.shot('over');t.fits('over');pg.click('#px')
T.run(extra)

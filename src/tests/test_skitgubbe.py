from cardlib import Test,C
T=Test('skitgubbe','Skitgubbe',sets=[dict(n=1,l=1),dict(n=0,l=0),dict(n=2,l=0)],mid=30)
def st(h,**k):
    H=[C(x) for x in h];n=len(H);s=dict(ver=1,n=n,lv=1,D=n-1,f=1,h=H,w=[[] for _ in H],kn=[[] for _ in H],tb=[],ut=[],st=[],tc=-1,tw=-1,tp=-1,sz=n,pl=[0]*n,la=[None]*n,nr=5,a=0,b=1,t=0,last=None,ph='spel',o=dict(n=n-1,l=1))
    s.update(k);a=sum(s['h']+s['w'],[])+s['st']+[x[1] for x in s['tb']]+([s['tc']] if s['f']==1 and s['tc']>=0 else []);s['ut']=[c for c in range(52) if c not in a] if s['f']==2 else [];return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:[x.replace('\ufe0e','') for x in pg.locator('#ko-f button').all_inner_texts()];pm=lambda:pg.locator('#pm').inner_text()
    t.put(st(['5s 9h 2d','7c 3d Kh','4c 6c 8c'],st=C('Td Jd Qd 2s')));t.eq('may turn up',foot(),['Vänd från talongen']);t.shot('part1');card('9h');pg.click('#ko-m');t.eq('two cards',(t.S()['t'],len(t.S()['tb'])),(-1,2));t.shot('duel');t.fits('duel')
    t.put(st(['5s','3d','4c'],w=[C('As'),C('2s'),[]],tc=C('Td')[0],tw=0));t.eq('own last card shown',pg.locator('#ko-y').inner_text().replace('\ufe0e','').split('\n')[-1],'1 vunna · Sista kortet, trumf: 10♦')
    t.put(st(['5s 9h 2d Kc','7c 3d Ks','4c 6s 8c'],f=2,tp=1,tb=[[2,C('6c')[0]]]));t.eq('lit',pg.locator('.ko-h .gc:not(.ej)').count(),2);card('5s');t.eq('why',pm(),'Måste vara högre i samma färg, eller trumf');t.eq('pick up',foot(),['Ta upp 6♣']);t.shot('part2');t.fits('part 2');pg.click('[data-b=t]');t.eq('picked up',(len(t.S()['h'][0]),t.S()['tb'],t.S()['t']),(5,[],1))
    t.put(st(['Kc 2d','7c 3d','4s 6s'],f=2,tp=1,tb=[[1,C('6c')[0]],[2,C('8c')[0]]]));card('Kc');t.eq('pile full, I lead',(t.S()['tb'],t.S()['t'],len(t.S()['last'])),([],0,3));t.shot('full')
    many=' '.join(r+x for r in '345678JQ' for x in 'shd')+' Ac';t.put(st([many,'3c 4c'],f=2,tp=1));t.fits('25 cards');t.shot('many')
    t.put(st(['Kc','7c 3d'],f=2,tp=1,tb=[[1,C('6c')[0]]]));card('Kc');pg.wait_for_selector('.pc');t.eq('first out',pg.locator('.pc h3').inner_text(),'Du blev klar först!');pg.click('#px')
T.run(extra)

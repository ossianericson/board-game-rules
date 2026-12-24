from cardlib import Test,C
T=Test('sjon','Finns i sjön',open=1,sets=[dict(n=2,l=1),dict(n=0,l=0),dict(n=3,l=1)])
def st(h,lake,**k):
    H=[C(x) for x in h];n=len(H);s=dict(ver=1,n=n,lv=1,h=H,st=C(lake),bk=[[] for _ in H],mi=[[0]*13 for _ in H],no=[[-1]*13 for _ in H],la=[None]*n,lq=None,dr=-1,gt=[],nr=0,D=0,t=0,ph='spel',o=dict(n=n-1,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;s=t.S();t.eq('no hidden card in the page',pg.locator('#ko-o .gc,#ko-m .gc:not(.dn):not(.em_)').count(),0)
    t.put(st(['7s 2h 7c','7h 7d Ks','3c 4c'],'9s 8s 5d'));pg.click('.ko-h [data-k="%d"]'%C('7s')[0]);t.eq('both sevens',pg.locator('.ko-h .va').count(),2);t.eq('question',pg.locator('#pm').inner_text(),'Vem frågar du efter sjuor?');t.shot('ask');t.fits('ask');pg.click('[data-b=p1]');z=t.S();t.eq('four',(z['bk'][0],z['t']),([6],0));t.shot('four')
    pg.click('.ko-h .gc');pg.click('[data-b=p2]');t.eq('lake',(t.S()['t'],len(t.S()['h'][0])),(1,2));t.eq('told',pg.locator('.sj-q').inner_text().split('\n')[-1].replace('\ufe0e',''),'Finns i sjön! Du drog 5♦');t.shot('lake')
    t.put(st(['7s 7c','7h 7d Ks','Kh Kc Kd'],'',bk=[[0,1,2,3,4,5,7,8,9,10],[11],[]]));t.shot('late');t.fits('many fours');pg.click('.ko-h .gc');pg.click('[data-b=p1]');t.eq('no cards left, others play',t.S()['t'],1);pg.click('#ko-m');t.eq('done',t.S(),None);pg.wait_for_selector('.pc');t.eq('won',pg.locator('.pc h3').inner_text(),'Du vinner!');pg.click('#px')
T.run(extra)

from cardlib import Test
T=Test('liar',"Liar’s Dice","Liar’s dice",key="Liar's dice",sets=[dict(n=0,d=0,w=0,p=0,l=1),dict(n=2,d=1,w=0,p=0,l=0),dict(n=4,d=0,w=1,p=1,l=1)],big=[dict(n=4,d=1,w=0,p=0,l=1),dict(n=2,d=1,w=0,p=0,l=1)],mid=10)
T.cname=lambda c:'tärning %d ej'%c
def st(h,bd=None,**k):
    H=[[int(x) for x in y] for y in h];n=len(H);s=dict(ver=1,n=n,lv=1,wl=1,pa=1,gv=1,fs=0,c=[len(x) for x in H],pl=[0]*n,was=[0]*n,pq=0,to=[0]*n,nr=5,h=H,bd=bd,hb=[bd] if bd else [],rs=None,la=[None]*n,t=0,ph='spel',sg='b',o=dict(n=n-1,d=5,w=1,p=1,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;pm=lambda:pg.locator('#pm').inner_text();bs=lambda:pg.locator('#ko-f button').all_inner_texts()
    t.put(st(['12446','33333','22222'],[4,3,2]));t.eq('my turn',(pm(),bs()),('Din tur · bjud högre eller syna',['Syna','Bjud 4 fyror']));t.eq('hidden dice',pg.locator('#ko-o .ld.hd').count(),10);t.eq('none of their numbers',pg.locator('#ko-o .ld-s .ld:not(.hd)').count(),0)
    t.eq('cannot go lower',pg.locator('[data-b=mi]').is_disabled(),True);pg.click('[data-b=pl]');t.eq('more',bs()[1],'Bjud 5 fyror');pg.click('[data-b=f1]');t.eq('ones keep the count when allowed',bs()[1],'Bjud 5 ettor');[pg.click('[data-b=mi]') for _ in range(3)];t.eq('half is enough',(bs()[1],pg.locator('[data-b=mi]').is_disabled()),('Bjud 2 ettor',True));t.shot('bid');pg.click('[data-b=f2]');t.eq('jumps to what is allowed',bs()[1],'Bjud 5 tvåor');pg.click('#ko-f .go');t.eq('bid made',t.S()['hb'][1],[5,2,0])
    t.put(st(['12446','33333','22222'],[7,3,2]));pg.click('[data-b=l]');pg.wait_for_timeout(60);z=t.S();t.eq('called',(z['rs'],z['c'],z['t']),(dict(by=0,of=2,n=6,lo=2,w=1),[5,5,4],-1));t.eq('all is shown',(pg.locator('.ld.hd').count(),pg.locator('.ld-s .hit').count()+pg.locator('.ld-h .hit').count()),(0,6));t.shot('call');t.fits('call');t.eq('who loses','Cleo' in pm() or 'Bo' in pm(),True);pg.click('[data-b=nx]');pg.wait_for_timeout(60);t.eq('next round',(t.S()['gv'],t.S()['rs']),(2,None))
    t.put(st(['4','33333','22222'],None,pq=1));t.eq('no wild ones','Ettor är inte jokrar nu' in pg.locator('.ld-i').inner_text(),True);pg.click('[data-b=f4]');pg.click('#ko-f .go');t.eq('palifico',t.S()['bd'],[1,4,0])
    t.put(st(['4','33'],[2,5,1]));pg.click('[data-b=l]');pg.wait_for_selector('.ko-me');t.eq('they lose one',t.S()['c'],[1,1])
    t.put(st(['4','3'],[2,3,1]));pg.click('[data-b=l]');pg.wait_for_timeout(80);t.eq('won',pg.locator('.ko-e h3').inner_text(),'Du vinner!');t.eq('nothing saved',t.S(),None);pg.click('#px')
    t.put(st(['','33','66'],None,c=[0,2,2],pl=[3,0,0],t=1));t.eq('can skip when out',bs(),['Hoppa till slutet']);pg.click('[data-b=sk]');pg.wait_for_selector('.pc');pg.click('#pno');pg.click('#px')
T.run(extra)

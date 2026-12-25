from cardlib import Test
T=Test('meyer','Meyer','Mia',key='Mia',sets=[dict(n=0,k=0,m=0,e=0,l=1),dict(n=2,k=0,m=1,e=0,l=0),dict(n=4,k=0,m=0,e=1,l=1)],big=[dict(n=4,k=1,m=1,e=0,l=1),dict(n=1,k=1,m=0,e=0,l=1)],mid=10)
T.cname=lambda c:'dold %d'%c
RK=['%d%d'%(a,b) for a in range(3,7) for b in range(1,a)]+['%d%d'%(a,a) for a in range(1,7)]+['21'];V=RK.index
def st(h,cl=None,by=1,q='v',**k):
    H=[[int(x) for x in y] for y in h];n=len(H);s=dict(ver=1,n=n,lv=1,lm=0,eq=0,mx=6,gv=1,fs=0,c=[6]*n,pl=[0]*n,to=[0]*n,nr=3,h=H,cl=V(cl) if cl else -1,by=by if cl else -1,hc=[[by,V(cl),-1]] if cl else [],rs=None,la=[None]*n,t=0,q=q,ph='spel',o=dict(n=n-1,k=6,m=0,e=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;pm=lambda:pg.locator('#pm').inner_text();bs=lambda:pg.locator('#ko-f button').all_inner_texts()
    t.put(st(['','53',''],'63'));t.eq('believe?',(pm(),bs()),('Din tur · tror du på 63?',['Lyft på bägaren','Tro på det, slå']));t.shot('believe');lab=t.labels();t.eq('nothing about the dice in the page',[x for x in lab if x in '123456'],[]);pg.click('[data-b=l]');pg.wait_for_timeout(50);t.eq('a lie',(t.S()['c'],'Det var bluff. Ada förlorar 1 liv' in pg.locator('.my-r').inner_text()),([6,5,6],True));t.shot('lifted');t.fits('lifted');pg.click('[data-b=nx]');pg.wait_for_timeout(50);t.eq('next round',t.S()['rs'],None)
    t.put(st(['42','',''],'63',q='s'));t.eq('too little',(pm(),bs()),('Du har 42 · för lite, du måste ljuga',['Säg 64']));t.eq('lower ones are closed',pg.locator('.my-k button:disabled').count(),V('63')+1);t.shot('lie');pg.click('[data-b=a%d]'%V('11'));t.eq('chosen',bs(),['Säg 11']);pg.click('#ko-f .go');t.eq('said',(t.S()['cl'],t.S()['by'],t.S()['h'][0]),(V('11'),0,[4,2]))
    t.put(st(['66','',''],'63',q='s'));t.eq('the truth is ready',(pm(),bs()),('Du har 66 · det räcker',['Säg 66']))
    t.put(st(['','21',''],'21'));t.eq('after Meyer',bs(),['Lyft på bägaren','Ge dig']);t.shot('meyer');pg.click('[data-b=g]');pg.wait_for_timeout(50);t.eq('one life, unseen',(t.S()['c'],[x for x in t.labels() if x in '123456']),([5,6,6],[]))
    t.put(st(['','53'],'21',c=[2,1]));pg.click('[data-b=l]');pg.wait_for_timeout(80);t.eq('won',pg.locator('.ko-e h3').inner_text(),'Du vinner!');pg.click('#px')
    t.put(st(['','',''],None,q='r',c=[0,2,2],pl=[3,0,0],t=1));t.eq('can skip when out',bs(),['Hoppa till slutet']);pg.click('[data-b=sk]');pg.wait_for_selector('.pc');pg.click('#pno');pg.click('#px')
T.run(extra)

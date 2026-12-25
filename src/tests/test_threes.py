from tblib import TB,base
T=TB('threes','Threes','Threes',key='Threes',games=[('h',dict(r=1)),('hh',dict(r=0)),('h01',dict(r=0))],big='hhhhhh')
def st(P=('Anna','Bo'),**k):
    r=base(P,rn=5,rd=0,f=0,D=[3,1,5,6,4],K=[0]*5,q=1,x=dict(r=5));r.update(k);return r
def extra(t):
    pg=t.pg;d=lambda i:pg.click('.tt-d [data-i="%d"]'%i);g=lambda:(pg.locator('#tb-g').inner_text(),pg.locator('#tb-g').is_disabled())
    t.put(st());t.eq('must keep one',g(),('Behåll minst en',True));d(0);d(1);t.eq('two marked',(g(),pg.locator('.gr-p b').inner_text()),(('Behåll och slå 3',False),'1'));t.shot('mark');pg.click('#tb-g');pg.wait_for_timeout(150);z=t.S();t.eq('the rest rolled',(z['K'],z['D'][:2]),([1,1,0,0,0],[3,1]));d(0);t.eq('kept dice cannot be tapped',g()[1],True);pg.click('#px')
    t.put(st(K=[1,1,1,0,0]));d(3);pg.click('#tb-g');pg.wait_for_timeout(200);t.eq('last die is marked by itself',g(),('Behåll',False));pg.click('#tb-g');t.eq('done',t.S()['w'],'e');pg.click('#px')
T.run(extra)

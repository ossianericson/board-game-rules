from duellib import Duel
T=Duel('kvarn','Kvarn','Nine men’s morris',key="Nine men\\'s morris",cols=['white','black'],mid=7,sets=[{},dict(f=1)],cap=1200)
def g(a,b,**k):
    s=[0]*24
    for i in a:s[i]=1
    for i in b:s[i]=2
    r=dict(b=s,t=0,h=[0,0],c=[len(a),len(b)],fly=1,q=0,ps=[]);r.update(k);return r
def extra(t):
    pg=t.pg;t.put(g([0,1,3,20],[8,9,16,22,5]));t.eq('men that can move',pg.locator('#db .do').count(),4);t.tap(22);t.eq('not mine',t.pm(),'Välj först en egen bricka');t.tap(3);t.eq('one step',pg.locator('#db .do').count(),3);t.shot('move');t.tap(2);t.eq('mill',t.pm(),'Anna har kvarn! Ta en bricka');t.shot('mill');t.tap(0);t.eq('one of theirs',t.pm(),'Ta en av de markerade brickorna');pg.click('#du_');t.eq('cancelled',(t.S()['g']['c'],t.pm()),([4,5],'Anna flyttar en bricka'));t.tap(3);t.tap(2);t.tap(22);t.eq('taken',(t.S()['g']['c'],t.S()['g']['t']),([4,4],1));pg.click('#px')
    t.put(g([0,1,3],[8,9,16],h=[0,0]));t.tap(3);t.eq('flies',pg.locator('#db .do').count(),18);t.tap(2);t.tap(8);pg.wait_for_timeout(500);t.eq('won',(pg.locator('.pc h3').inner_text(),pg.locator('.pc p').inner_text()),('Anna vinner!','Den andra har bara två brickor kvar.'));pg.click('#pno');pg.click('#px')
T.run(extra)

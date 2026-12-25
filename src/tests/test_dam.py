from duellib import Duel
T=Duel('dam','Damspel','Checkers',key='Checkers',cols=['black','white'],mid=9,sets=[{},dict(d=1)],cap=1500)
def g(o,**k):
    b=[0]*64
    for i,v in o.items():b[i]=v
    r=dict(b=b,t=0,fk=0,q=0,ps=[]);r.update(k);return r
def extra(t):
    pg=t.pg;t.put(g({44:1,35:2,17:2,46:1,1:2}));t.eq('must capture',(t.pm(),pg.locator('#db .do').count()),('Anna · du måste slå',1));t.tap(46);t.eq('says so',t.pm(),'Du måste slå. Välj en markerad bricka');t.tap(44);t.shot('jump');t.tap(26);t.eq('both at once when there is one way',(t.S()['g']['b'][8],sum(1 for v in t.S()['g']['b'] if v)),(1,3));pg.click('#px')
    t.put(g({44:1,35:2,17:2,19:2,1:2}));t.tap(44);t.tap(26);t.eq('a choice in the middle',(t.pm(),pg.locator('#db .do').count()),('Anna · fortsätt slå',2));t.shot('choice');pg.click('#du_');t.eq('cancelled',t.pm(),'Anna · du måste slå');pg.click('#px')
    t.put(g({17:1,35:3,1:2,60:4}));t.shot('kings');t.tap(17);t.tap(8);t.eq('moved',t.S()['g']['t'],1);pg.click('#px');t.put(g({10:1,3:0,1:2,17:3},t=0));t.tap(10);t.tap(3);t.eq('king',t.S()['g']['b'][3] if t.S() else 'over',3)
    if pg.locator('#px').count():pg.click('#px')
T.run(extra)

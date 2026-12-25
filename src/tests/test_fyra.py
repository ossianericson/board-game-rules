from duellib import Duel
T=Duel('fyra','Fyra i rad','Four in a row',key='Four in a row',cols=['orange','purple'],mid=6)
def extra(t):
    pg=t.pg;b=[0]*42
    for i,v in((0,1),(1,1),(2,1),(7,2),(8,2),(9,2)):b[i]=v
    t.put(dict(b=b,t=0,n=6,l=9));t.eq('whose turn',t.pm(),'Anna släpper en bricka');t.tap(3);pg.wait_for_timeout(100);t.eq('four marked',pg.locator('.fy-h .wi').count(),4);t.shot('win');pg.wait_for_timeout(500);t.eq('winner',pg.locator('.pc h3').inner_text(),'Anna vinner!');pg.click('#pag');t.eq('the other one starts',t.S()['P'][0]['n'],'Bo');pg.click('#px')
    b=[1,2]*3+[0]*36;b=[0]*42
    for r in range(6):b[7*r]=1+r%2
    t.put(dict(b=b,t=0,n=6,l=35));t.tap(0);t.eq('a full column',t.pm(),'Den kolumnen är full');pg.click('#px')
T.run(extra)

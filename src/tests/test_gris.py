from tblib import TB,base
T=TB('gris','Grisen','Pig',key='Pig',games=[('h',dict(d=0,g=0)),('hh',dict(d=1,g=0)),('h01h',dict(d=0,g=0))],big='hhhhhh')
def st(P=('Anna','Bo'),**k):
    r=base(P,gl=100,two=0,C=[0]*len(P),p=0,k=0,D=[4],x=dict(d=1,g=100));r.update(k);return r
def extra(t):
    pg=t.pg
    t.put(st(p=17,k=4));t.eq('dare',(t.pm(),pg.locator('#tb-s').inner_text()),('Anna · vågar du slå igen?','Stanna på 17'));t.shot('mid');pg.click('#tb-s');t.eq('kept',(t.S()['T'],t.S()['t'],pg.locator('#tb-s').is_disabled()),([17,0],1,True));pg.click('#px')
    t.put(st(p=17,k=4,D=[1],w='1',T=[30,0]));t.eq('a one',t.pm(),'En 1:a! Anna får inget');t.shot('one');pg.wait_for_timeout(700);t.eq('lost the turn only',(t.S()['T'],t.S()['t']),([30,0],1));pg.click('#px')
    t.put(st(p=9,k=2,two=1,D=[1,1],w='11',T=[30,0]));t.eq('two ones',t.pm(),'Två 1:or! Anna förlorar allt');pg.wait_for_timeout(700);t.eq('lost it all',t.S()['T'],[0,0]);pg.click('#px')
    t.put(st(p=20,k=4,T=[80,99]));pg.click('#tb-s');pg.wait_for_selector('.pc');t.eq('won',pg.locator('.pc h3').inner_text(),'Anna vinner!');pg.click('#pno');pg.click('#px')
T.run(extra)

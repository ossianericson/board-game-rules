from tblib import TB,base
T=TB('mexico','Mexico','Mexico',key='Mexico',least=2,games=[('hh',dict(k=0)),('h1',dict(k=1)),('h01h',dict(k=0))],big='hhhhhh')
def st(P=('Anna','Bo','Cia'),**k):
    n=len(P);r=base(P,mxl=5,T=[5]*n,pl=[0]*n,f=0,k=list(range(n)),v=[None]*n,mx=3,pay=1,p0=0,lo=-1,r=0,ld=1,D=[3,1],x=dict(k=5));r.update(k);return r
def extra(t):
    pg=t.pg
    t.put(st(r=1,D=[6,4]));t.eq('leader',(t.pm(),pg.locator('#tb-s').inner_text()),('Anna · du bestämmer hur många slag alla får','Stanna på 64'));t.shot('lead');pg.click('#tb-s');t.eq('one roll each',(t.S()['mx'],t.S()['t'],'Lägst hittills: 64 (Anna)' in pg.locator('.gr-p').inner_text()),(1,1,True));pg.click('#px')
    old=pg;t.pg=pg=t.ctx(m='no-preference');t.put(st(t=2,r=1,mx=1,ld=0,v=[64,31,None],D=[2,1],w='e',pay=1));t.eq('Mexico',t.pm(),'Mexico! Cia');pg.context.close();t.pg=pg=old
    t.put(st(t=2,r=1,mx=1,ld=0,v=[64,31,None],D=[2,1],w='e',pay=1));pg.wait_for_function("document.querySelector('#pm').textContent.includes('lägst')");t.eq('two lives',t.pm(),'Bo är lägst och förlorar två liv');t.shot('lost');pg.wait_for_timeout(700);t.eq('lives',(t.S()['T'],t.S()['t']),([5,3,5],1));pg.click('#px')
    t.put(st(('Anna','Bo'),T=[1,3],t=1,r=1,mx=1,ld=0,v=[31,None],D=[6,1],w='e'));pg.wait_for_selector('.pc');t.eq('won',pg.locator('.pc h3').inner_text(),'Bo vinner!');pg.click('#pno');pg.click('#px')
T.run(extra)

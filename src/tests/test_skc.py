from tblib import TB,base
T=TB('skc','Skepp, kapten, besättning','Ship, captain, crew',key='Ship, captain, crew',games=[('h',dict(r=1)),('hh',dict(r=0)),('h01',dict(r=0))],big='hhhhhh')
def st(P=('Anna','Bo'),**k):
    r=base(P,rn=5,rd=0,f=0,D=[6,5,4,3,2],K=[0]*5,r=0,x=dict(r=5));r.update(k);return r
def extra(t):
    pg=t.pg
    t.put(st(r=1,K=[1,0,0,0,0],D=[6,4,4,2,1]));t.eq('needs a captain',(t.pm(),pg.locator('#tb-g').inner_text(),pg.locator('#tb-s').is_disabled()),('Anna · du behöver en 5','Slå 4',True));t.shot('ship');pg.click('#px')
    t.put(st(r=2,K=[1,1,1,0,0],D=[6,5,4,2,6]));t.eq('cargo',(t.pm(),pg.locator('#tb-g').inner_text(),pg.locator('#tb-s').inner_text()),('Anna · behåll lasten eller försök igen?'.replace('behålla','behålla'),'Slå om lasten','Stanna på 8'));t.shot('cargo');pg.click('#tb-s');t.eq('said and kept',(t.pm(),t.S()['T']),('Anna stannar på 8',[8,0]));pg.click('#px')
    t.put(st(r=3,w='e',K=[1,1,0,0,0],D=[6,5,2,2,6]));t.eq('no crew',t.pm(),'Anna får inget, ingen besättning');pg.click('#px')
T.run(extra)

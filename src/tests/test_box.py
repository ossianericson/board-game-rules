from tblib import TB,base
T=TB('box','Shut the Box','Shut the box',key='Shut the box',games=[('h',dict(k=0,r=0)),('hh',dict(k=1,r=1)),('h01',dict(k=0,r=0,o=1))],big='hhhh')
def st(up='123456789',D=None,P=('Anna','Bo'),**k):
    r=base(P,N=9,one=1,rn=1,rd=0,f=0,up=[1 if str(i) in up else 0 for i in range(1,10)],D=D or [6,6],q=1 if D else 0,x=dict(k=9,r=1,o=1));r.update(k);return r
def extra(t):
    pg=t.pg;b=lambda n:pg.click('.bx-t [data-q="%d"]'%n);g=lambda:pg.locator('#tb-g').inner_text()
    t.put(st(D=[3,5]));t.eq('asks for the sum',(t.pm(),pg.locator('#tb-g').is_disabled()),('Anna ska få ihop till 8',True));t.eq('9 cannot be used',pg.locator('.bx-t .ej').all_inner_texts(),['9']);b(1);t.eq('4 does not fit with 1 now... 3 does',sorted(pg.locator('.bx-t .ej').all_inner_texts()),['6','8','9']);b(2);b(5);t.eq('sum is right',(g(),pg.locator('#tb-g').is_disabled()),('Fäll 1 + 2 + 5',False));t.shot('sel');b(8);t.eq('another way: starts over',g(),'Fäll 8');pg.click('#tb-g');t.eq('shut',(t.S()['up'],t.S()['q']),([1]*7+[0,1],0));pg.click('#px')
    t.put(st('126'));t.eq('one die',[pg.locator('#tb-'+x).inner_text() for x in 'gs'],['Slå två tärningar','Slå en']);t.shot('one');pg.click('#tb-s');pg.wait_for_timeout(120);t.eq('one die thrown',t.S()['D'][1] if t.S()['q'] else 0,0);pg.click('#px')
    t.put(st('9',D=[1,1],w='x'));t.eq('nothing fits',t.pm(),'2 går inte. Anna har 9 kvar');pg.wait_for_timeout(700);t.eq('next',(t.S()['T'],t.S()['t'],sum(t.S()['up'])),([9,0],1,9));pg.click('#px')
    t.put(st('12',D=[1,2],P=('Anna',)));b(1);b(2);pg.click('#tb-g');t.eq('all shut',t.pm(),'Anna har fällt alla!');pg.wait_for_selector('.pc');t.eq('alone',pg.locator('.pc h3').inner_text(),'Alla nere!');pg.click('#pno');pg.click('#px')
    t.pg=pg=t.ctx(m='no-preference');t.open();t.start('h');pg.click('#tb-g');pg.wait_for_timeout(250);a=t.S();t.eq('saved before they land',a['q'],1);t.shot('toss');pg.click('#px');t.open();t.eq('the same roll',t.S()['D'],a['D']);pg.context.close()
T.run(extra)

from tblib import TB,base
T=TB('pokert','Pokertärningar','Poker dice',key='Poker dice',least=2,games=[('hh',dict(g=0)),('h1',dict(g=0)),('h01h',dict(g=0))],big='hhhhhh')
def st(P=('Anna','Bo'),**k):
    n=len(P);r=base(P,gl=3,rd=0,f=0,D=[6,6,5,4,1],r=1,v=[None]*n,wn=[],x=dict(g=3));r.update(k);return r
def extra(t):
    pg=t.pg;d=lambda i:pg.click('.tt-d [data-i="%d"]'%i);g=lambda:pg.locator('#tb-g').inner_text()
    t.put(st());t.eq('a pair',(pg.locator('.pk b').inner_text(),g()),('par i ess','Slå alla'));d(0);d(1);t.eq('keep two',g(),'Slå 3');t.shot('keep');pg.click('#tb-g');pg.wait_for_timeout(200);t.eq('still marked after the roll',(t.S()['D'][:2],pg.locator('.tt-d [aria-pressed=true]').count()),([6,6],2));pg.click('#px')
    H=lambda v:pg.locator('.pk b').inner_text()
    for D,w in(([1,3,4,5,6],'inget, ess högst'),([2,3,4,5,6],'stege till ess'),([5,5,5,1,1],'kåk, kungar och nior'),([3,3,3,3,1],'fyrtal i knektar'),([4,4,2,2,1],'två par, damer och tior'),([1,1,1,1,1],'femtal i nior')):t.put(st(D=D));t.eq('hand',H(0),w);pg.click('#px')
    old=pg;t.pg=pg=t.ctx(m='no-preference');t.put(st(t=1,v=[3*16807+6*2401,None],D=[6,6,6,6,2],r=3,w='e'));t.eq('has',t.pm(),'Bo har fyrtal i ess');pg.context.close();t.pg=pg=old
    t.put(st(t=1,v=[3*16807+6*2401,None],D=[6,6,6,6,2],r=3,w='e'));pg.wait_for_function("document.querySelector('#pm').textContent.includes('vinner')");t.eq('round',t.pm(),'Bo vinner rundan');t.shot('round');pg.wait_for_timeout(700);t.eq('point, and next begins',(t.S()['T'],t.S()['t']),([0,1],1));pg.click('#px')
T.run(extra)

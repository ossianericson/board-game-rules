from tblib import TB,base
T=TB('balut','Balut','Balut',key='Balut',games=[('h',{}),('h1',{})],big='hhhh')
def st(P=('Anna','Bo'),**k):
    n=len(P);r=base(P,S=[[[] for _ in range(7)] for _ in range(n)],D=[6,6,6,2,2],r=1,h=0,x={});r.update(k);r['T']=[sum(map(sum,q)) for q in r['S']];return r
def extra(t):
    pg=t.pg;q=lambda i:pg.click('.bl [data-q="%d"]'%i);d=lambda i:pg.click('.tt-d [data-i="%d"]'%i);g=lambda:pg.locator('#tb-g').inner_text()
    t.put(st());t.eq('what each row would give',pg.locator('.bl em').all_inner_texts(),['0','0','18','0','22','22','0']);d(0);d(1);d(2);t.eq('roll the rest',g(),'Slå 2 (2 kvar)');t.shot('keep');q(4);t.eq('write',(g(),pg.locator('#tb-s').inner_text()),('Skriv 22 · Kåk','Slå 2 (2 kvar)'));t.shot('row');pg.click('#tb-g');t.eq('written',(t.S()['S'][0][4],t.S()['T'],t.S()['t']),([22],[22,0],1));pg.click('#px')
    full=[[16,12,12,12],[15]*4,[18]*4,[15,20,15,20],[22,9,18,20],[25,25,25,25],[0,0,40]]
    t.put(st(('Anna',),S=[full],r=3,h=27,D=[4,4,4,4,4]));t.eq('points so far',pg.locator('.bl .pt.y').all_inner_texts(),['+2','+4','+3','+2','+2']);t.shot('full');q(6);pg.click('#tb-g');pg.wait_for_selector('.pc');t.eq('points at the end',pg.locator('.pc h3').inner_text(),'18 poäng');pg.click('#pno');pg.click('#px')
T.run(extra)

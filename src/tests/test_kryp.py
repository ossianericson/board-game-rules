from cardlib import Test
def C(t):return [(54 if x[-1]=="'" else 0)+'shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
T=Test('krypkasino','Krypkasino',open=1,sets=[dict(n=1,g=0,l=1),dict(n=0,g=0,l=0),dict(n=4,g=0,l=1)],big=[dict(n=2,g=0,l=1),dict(n=4,g=1,l=1)],mid=40)
def st(h,t,**k):
    H=[C(x) for x in h];tb=C(t);a=sum(H,[])+tb;n=len(H);r=[c for c in list(range(52))+list(range(54,106)) if c not in a][:4*n*3];s=dict(ver=1,n=n,lv=1,gl=1,gn=1,gv=1,hd=2,D=n-1,to=[0]*n,h=H,st=r,tbl=tb,ps=[],cp=[[] for _ in H],pt=[0]*n,tb=[0]*n,lt=-1,la=[None]*n,gp=None,nr=3,t=0,ph='spel',o=dict(n=n-1,g=1,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);tb=lambda c:pg.click('[data-b=t%d]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pg.locator('#pm').inner_text()
    t.put(st(['9s 2c Kd','3c 4c','8s 8h'],'9h 3h 6d 8d'));card('2c');t.eq('creeps',(pm(),foot()),('Tar inget',['Kryp']));card('9s');t.eq('marks what it takes',(pm(),foot()),('Det här tar det',['Ta 3 kort · 1 p']));t.shot('take');t.fits('take');tb('9h');t.eq('must take all',(pm(),pg.locator('[data-b=k]').is_disabled()),('Det måste ta mer',True));tb('8d');t.eq('does not add up',pm(),'Det stämmer inte');tb('8d');tb('9h');pg.click('[data-b=k]');t.eq('took',(len(t.S()['cp'][0]),t.S()['pt'],t.S()['t'],len(t.S()['tbl'])),(4,[1,0,0],1,1));t.shot('took')
    t.put(st(['Tc 2c 7c','3c 4c'],'4d 6h 6s 9h'));card('Tc');t.eq('several ways, cheapest first',(pm(),foot()),('Det finns flera sätt',['Ta 2 kort']));tb('6h');tb('6s');t.eq('the other way',foot(),['Ta 2 kort · 1 p']);t.shot('ways')
    t.put(st(['9c 2c Td','3c 4c'],'3h 6d'));t.eq('must clear',pm(),'Din tur · du måste rensa bordet');card('2c');t.eq('says with what',pm(),'Du måste rensa bordet med 9♣︎');card('9c');t.eq('tabbe',(pm(),foot()),('Tabbe!',['Ta 2 kort']));pg.click('[data-b=k]');t.eq('five each',t.S()['pt'],[5,-5]);t.shot('tabbe')
    t.put(st(['9c 2c','3c 4c'],"9c'"));card('9c');t.eq('double',pm(),'Dubbeltabbe!')
    t.put(st(['Kc','3c'],'9d 5s',st=[],ps=C('Ks Qd'),lt=1));card('Kc');pg.click('[data-b=k]');pg.wait_for_timeout(3600);t.eq('over',t.S(),None);t.shot('over');t.eq('winner',pg.locator('.pc h3').inner_text(),'Du vinner!');pg.click('#pno');t.fits('over');pg.click('#px')
    t.put(st(['As 2s 3s 4s 5c 6c',"3c 4c 5s 6s 7s 8s","As' 2s' 3s' 4s' 5s' 6s'"],"Tc Td Th Tc' Td' Th' 9c 9d Ts Ts' 8c 8d",ps=C("Ks Kd Qs Qd Js"),gl=3));t.fits('12 on the table');t.shot('many')
T.run(extra)

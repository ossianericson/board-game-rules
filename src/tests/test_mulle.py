from cardlib import Test
def C(t):return [(54 if x[-1]=="'" else 0)+'shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
T=Test('mulle','Mulle',open=1,sets=[dict(n=0,g=0,l=1),dict(n=1,g=0,l=0)],big=[dict(n=0,g=0,l=1),dict(n=1,g=1,l=1)],mid=40)
def st(h,t,**k):
    H=[C(x) for x in h];tb=C(t);n=len(H);a=sum(H,[])+tb+sum([b['c'] for b in k.get('bd',[])],[]);r=[c for c in list(range(52))+list(range(54,106)) if c not in a][:16*n];s=dict(ver=1,n=n,lv=1,gl=1,gn=1,gv=1,hd=2,D=n-1,to=[0,0],h=H,st=r,tbl=tb,bd=[],cp=[[],[]],pt=[0,0],tb=[0,0],mu=[0,0],lt=-1,la=[None]*n,gp=None,nr=3,t=0,ph='spel',o=dict(n=n,g=1,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);tb=lambda c:pg.click('[data-b=t%d]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pg.locator('#pm').inner_text();B=lambda v,c,o,m=0:dict(v=v,c=C(c),m=m,o=o)
    t.put(st(['5s 9c Td','3c 4c'],"5s' 2d 3h 8c"));t.eq('twin marked',pg.locator('.mu-t').count(),1);card('5s');t.eq('choices',foot(),['Lägg på bordet','Visa vad jag kan ta']);pg.click('[data-b=v]');t.eq('shows the mulle',(pm(),foot()),('Mulle 5!',['Rensa','Ta 1 kort']));t.shot('mulle');tb('2d');tb('3h');t.eq('only the two',pm(),'En mulle tar bara de två korten');tb('2d');tb('3h');pg.click('[data-b=k]');t.eq('scored',(t.S()['pt'],t.S()['mu']),([7,0],[5,0]));t.shot('took')
    t.put(st(['Td 9c As','3c 4c'],"Td' 6c 8h"));card('Td');t.eq('tells the value',pm(),'10♦︎ är värt 16 på handen');tb("Td'");tb('6c');t.eq('storan',pm(),'Mulle 16!');pg.click('[data-b=k]');t.eq('16 + 4',t.S()['pt'],[20,0])
    t.put(st(['3s 8c 2d','9c 4c','7s Qh','5c 5d'],'5h Kd'));card('3s');tb('5h');t.eq('may build',(pm(),foot()),('Du kan bygga',['Rensa','Bygg 8']));pg.click('[data-b=b8]');t.eq('built',[[b['v'],b['o']] for b in t.S()['bd']],[[8,0]]);t.shot('built');t.fits('built')
    t.put(st(['3s 6c 2s','9c 4c'],'5h Kd'));card('3s');tb('5h');t.eq('lacks the card',pm(),'Du har inget annat kort som tar ett bygge på 8')
    t.put(st(['8c As 6d','9c 4c'],'8d',bd=[B(8,"5h 3s",0)]));card('6d');t.eq('owner may not leave a card',(pm(),pg.locator('[data-b=l]').is_disabled()),('Du äger ett bygge: ta eller bygg',True));card('8c');pg.click('[data-b=v]');t.eq('takes build and card',foot(),['Rensa','Ta 3 kort']);pg.click('[data-b=k]');t.eq('tabbe',t.S()['tb'],[1,0])
    t.put(st(['8c As 9d 2h 3h 4h 5s 6s','9c 4c','7s Qh','6s 6d'],"Kd Kc Qd 4d 2s Jd 7c",bd=[B(8,"5h 3s 7d Ac 8d",1,1),B(16,"Td 6c",2),B(14,'Ks Ah',3)]));t.fits('three builds');t.shot('builds')
    t.put(st(['Kc','3h'],'9d 5s',st=[],lt=1));card('Kc');pg.click('[data-b=l]');pg.wait_for_timeout(5000);t.eq('over',t.S(),None);t.eq('winner',pg.locator('.pc h3').inner_text(),'Ada vinner!');pg.click('#pno');t.fits('over');t.shot('over');pg.click('#px')
T.run(extra)

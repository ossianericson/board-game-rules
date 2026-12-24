from cardlib import Test,C
T=Test('chicago','Chicago',sets=[dict(n=1,l=1),dict(n=0,l=0)],mid=30,big=[dict(n=2,l=1)])
def st(h,**k):
    H=[C(x) for x in h];a=sum(H,[]);n=len(H);s=dict(ver=1,n=n,lv=1,gv=2,D=n-1,to=[0]*n,h=H,st=[c for c in range(52) if c not in a],sl=[[] for _ in H],pc=[[] for _ in H],la=[None]*n,ks=[0]*n,gp=[0]*n,rs=None,bw=-1,ch=-1,lw=-1,rd=1,sg='b',bt=n,tr=[],ld=0,t=0,tp=-1,tn=[0]*n,pd=[],vd=[0]*n,lt=None,ph='spel',o=dict(n=n-1,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts()
    t.put(st(['Ks Kh 9s 5d 2c','Qs Qh 3s 3d 4c','Ah Jh 8c 7c 6d']));t.eq('told what I have',pg.locator('#ko-y').inner_text().split('\n')[-1],'Du har ett par');t.eq('keep',foot(),['Behåll alla']);card('5d');card('2c');t.eq('swap two',foot(),['Byt 2 kort']);t.shot('swap');pg.click('[data-b=b]');t.eq('swapped',(len(t.S()['h'][0]),len(t.S()['sl'][0]),t.S()['t']),(5,2,1));pg.click('#ko-m');pg.click('#ko-m');t.eq('result',t.S()['sg'],'r');t.shot('result');t.fits('result');pg.click('#ko-m');t.eq('second swap',(t.S()['rd'],t.S()['sg']),(2,'b'))
    t.put(st(['As Ks Qs Ah Kh','2c 3c 4d 5d 7c'],sg='c',rd=3,bt=2,to=[20,3]));t.eq('Chicago?',foot(),['Nej','Säg Chicago']);t.shot('ask');pg.click('[data-b=c1]')
    for c in 'As Ks Qs Ah Kh'.split():
        card(c);[pg.click('#ko-m') for _ in range(2)]
    s=t.S();t.eq('made it',(s['ph'],s['to'][0]),('klar',42));t.shot('over');t.fits('over');pg.click('#px')
T.run(extra)

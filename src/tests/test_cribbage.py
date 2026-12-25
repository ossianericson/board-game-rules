from cardlib import Test,C
T=Test('cribbage','Cribbage',sets=[dict(g=0,l=1),dict(g=1,l=0)],big=[dict(g=1,l=1)],mid=30)
def st(a,b,**k):
    H=[C(a),C(b)];s=dict(ver=1,n=2,lv=1,gl=121,gv=2,D=1,to=[40,52],bk=[38,50],h=H,cb=[C('Ac Ad'),C('Kc Kd')],kp=[C(a),C(b)],up=C('2d')[0],rd=[],ct=0,pd=[],ev=[],gd=-1,sw=-1,sc=None,la=[None,None],nr=3,sg='p',t=0,ph='spel',o=dict(g=121,l=1));u=sum(H,[])+s['cb'][0]+s['cb'][1]+[s['up']];s['st']=[c for c in range(52) if c not in u];s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%C(c)[0]);foot=lambda:pg.locator('#ko-f button').all_inner_texts();pm=lambda:pg.locator('#pm').inner_text()
    t.put(st('5s 5h Jd 9c 2c 3c','Ts 9s 8s 7s 6s 4s',cb=[[],[]],kp=[[],[]],up=-1,sg='k'));t.eq('crib',(pm(),foot()),('Välj 2 kort att lägga åt sidan',['Lägg 2 i Adas kribba']));card('2c');card('9c');t.shot('crib');t.fits('crib');pg.click('[data-b=k]');t.eq('kept four',len(t.S()['h'][0]),4)
    t.put(st('Ts 9s As 3s','Th 7h 8h 9h',rd=[[1,C('8h')[0]],[0,C('7s')[0]]],ct=15,h=[C('Ts 9s As'),C('Th 7h 9h')],ev=[['15',2,0]],la=[[C('7s')[0],2],[C('8h')[0],0]]));t.shot('play');t.eq('explains points',pm(),'Du får 2: 15 ger 2 · din tur')
    t.put(st('Ts 9s As 3s','Th 7h 8h 9h',rd=[[1,C('8h')[0]],[0,C('Td')[0]],[1,C('9h')[0]]],ct=27,h=[C('Ts 9s As'),C('Th 7h')],la=[None,None]));t.eq('only the ace fits',pg.locator('.ko-h .ej').count(),2);card('9s');t.eq('says why',pm(),'Då blir det mer än 31');card('As');t.eq('last card',(t.S()['to'],t.S()['t']),([41,52],-1));t.eq('one point',pm(),'Du får 1: sista kortet ger 1')
    sc=dict(f=16,p=12,r=0,l=0,k=1,t=29);t.put(st('5s 5h 5d Jc','Ts 9s 8s 7s',up=C('5c')[0],sg='v',sw=0,sc=sc,h=[[],[]],pd=C('5s 5h 5d Jc Ts 9s 8s 7s')));t.eq('counted',(pm(),foot()),('Du får 29 p',['Vidare']));t.shot('count');t.fits('count');pg.click('[data-b=v]');t.eq('then the dealer',t.S()['sw'],1);pg.click('[data-b=v]');t.shot('kribba');t.eq('then the crib',foot(),['Nästa giv']);pg.click('[data-b=v]');t.eq('my deal',(t.S()['D'],t.S()['sg']),(0,'k'))
    t.put(st('5s','Th',to=[120,90],h=[C('5s'),[]],rd=[[1,C('Th')[0]]],ct=10,kp=[C('5s 4s 3s 2s'),C('Th 9h 8h 7h')]));card('5s');pg.wait_for_timeout(1700);t.eq('won in the middle',(pg.locator('.pc h3').inner_text(),t.S()),('Du vinner!',None));t.shot('over');pg.click('#pno');pg.click('#px')
T.run(extra)

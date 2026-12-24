from cardlib import Test
def K(t):
    r=[]
    for x in t.split():
        if x[0] in 'wf':r.append(100 if x[0]=='w' else 104);continue
        c='obgp'.index(x[0])*25;v=x[1];r.append(c+{'s':19,'r':21,'t':23}[v] if v in 'srt' else c+int(v))
    return r
T=Test('uno','Uno',open=1,sets=[dict(n=2,g=0,v=0,l=1),dict(n=0,g=0,v=1,l=0),dict(n=4,g=1,v=2,l=1),dict(n=2,g=0,v=3,l=1)])
def st(h,top,**k):
    H=[K(x) for x in h];dc=K(top);u=sum(H,[])+dc;s=dict(ver=1,n=len(h),lv=1,gl=0,stk=0,til=0,gv=1,D=len(h)-1,to=[0]*len(h),h=H,dc=dc,st=[c for c in range(108) if c not in u],co=dc[-1]//25,la=[None]*len(h),kv=[0]*len(h),di=1,dn=-1,w4=-1,pc=-1,hit=0,sh=None,pa=0,w=-1,gp=None,lft=None,t=0,ph='spel',o=dict(n=len(h)-1,g=0,v=0,l=1));s.update(k);return s
def extra(t):
    pg=t.pg;card=lambda c:pg.click('.ko-h [data-k="%d"]'%K(c)[0]);foot=lambda:[x.strip() for x in pg.locator('#ko-f button').all_inner_texts()]
    t.put(st(['o5 b9 bs gr pt w f','p1 p2 g4','p3 p4 b1'],'g3 o9'));t.eq('only own cards and the pile are open',pg.locator('#ko .gc:not(.dn)').count(),9);t.eq('lit',pg.locator('.ko-h .gc:not(.ej)').count(),4);t.shot('turn');card('bs');t.eq('why',pg.locator('#pm').inner_text(),'Måste vara samma färg, siffra eller symbol')
    card('w');t.eq('four colors',foot(),['orange','blå','grön','lila']);t.fits('colors');t.shot('color');card('w');t.eq('changed my mind',foot(),['Dra ett kort']);card('w');pg.click('[data-b=p2]');t.eq('green',(t.S()['co'],t.S()['t']),(2,1));t.shot('wild')
    t.put(st(['o5 b9','p1 p2 g4','p3 p4 b1'],'g3 f',co=3,pc=2,w4=2));t.eq('answer +4',foot(),['Dra 4','Syna']);t.shot('w4');pg.click('[data-b=c]');t.eq('allowed, took 6',(len(t.S()['h'][0]),t.S()['t']),(8,1));t.shot('challenge');t.fits('challenge')
    t.put(st(['o5 b9 b1 b2 p7 p8','p1 p2 g4','p3 g4 b1'],'g3 f',co=3,pc=2,w4=2));pg.click('[data-b=c]');t.eq('right, my turn',(len(t.S()['h'][0]),t.S()['t'],len(t.S()['h'][2])),(6,0,7));t.shot('right')
    t.put(st(['o5 b9','p1 p2 g4'],'g3 o9'));t.eq('uno button',foot()[0],'Uno!');pg.click('[data-b=uno]');card('o5');t.eq('said uno',len(t.S()['h'][0]),1);t.put(st(['o5 b9','p1 p2 g4'],'g3 o9'));card('o5');t.eq('forgot uno',len(t.S()['h'][0]),3)
    t.put(st(['pt b9 b1','p1 p2 g4'],'g3 ot',hit=2,stk=1));t.eq('stack',foot(),['Dra 2']);t.shot('stack');pg.click('[data-b=a]');t.eq('took 2',len(t.S()['h'][0]),5)
    t.put(st(['b9 b1','p1 p2 g4'],'g3 w',co=-1));t.eq('first card wild',len(foot()),4);pg.click('[data-b=f1]');t.eq('named',(t.S()['co'],t.S()['t']),(1,0))
    t.put(st(['o7 b9 b1','p1 p2 g4 g5','p3'],'g3 o9',sev=1));card('o7');t.eq('who',(foot(),pg.locator('#pm').inner_text()),(['Ada 4','Bo 1'],'Byt hand med vem?'));t.shot('swap');t.fits('swap');pg.click('[data-b=s2]');t.eq('swapped',(t.S()['h'][0],len(t.S()['h'][2]),t.S()['t']),(K('p3'),2,1));t.shot('swapped');t.fits('swapped');t.eq('told',pg.locator('.un-d').first.inner_text(),'Du bytte hand med Bo')
    t.put(st(['o7 b8','p1 p2 g4'],'g3 o9',sev=1));t.eq('uno only if it is needed',foot(),['Dra ett kort']);card('o7');t.eq('two players swap at once',t.S()['h'][0],K('p1 p2 g4'))
    t.put(st(['o0 b9 b1','p1 p2 g4 g5','p3'],'g3 o9',sev=1));card('o0');t.eq('all hands moved',(t.S()['h'][0],pg.locator('.un-d').first.inner_text()),(K('p3'),'Alla händer gick vidare'))
    big=' '.join(a+b for a in 'obgp' for b in '0123456');t.put(st([big,'p1 p2 g4'.replace('p1','p8').replace('p2','p9').replace('g4','g8')],'g3 o9'.replace('g3','g9')));t.fits('28 cards');t.shot('many')
    t.put(st(['o5','p1 p2 g4'],'g3 o9',gl=500,o=dict(n=1,g=500,v=0,l=1)));card('o5');t.eq('round over',(t.S()['ph'],t.S()['to']),('klar',[7,0]));t.shot('dealover');pg.click('#px')
T.run(extra)

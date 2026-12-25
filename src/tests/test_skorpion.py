from patlib import Pat
T=Pat('skorpion','Skorpionen','Scorpion','Scorpion',n=8,sets=[dict(w=0),dict(w=1)])
c=lambda t:['shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
def extra(t):
    pg=t.pg;o=c('8s 7s Kc 2d 8c 9h');t.put({0:c('8s'),1:[-4]+c('7s Kc 2d'),2:c('8c'),3:c('9h'),7:[-30,-31,-32]},6,dict(w=0));t.tap(c('7s')[0]);z=t.S();t.eq('the group goes to its own suit',(z['p'][0],z['p'][1]),(c('8s 7s Kc 2d'),[3]));t.slot(7);t.eq('three new cards',[len(a) for a in t.S()['p'][:3]]+[len(t.S()['p'][7])],[5,2,2,0]);pg.click('#ku');t.eq('undo',len(t.S()['p'][7]),3);pg.click('#px')
    r=lambda k:list(range(k*13+12,k*13-1,-1));t.put({0:r(0),1:r(1),2:r(2),3:r(3)[:12],4:[39]},6,dict(w=0));t.tap(39);pg.wait_for_timeout(700);t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
T.run(extra)

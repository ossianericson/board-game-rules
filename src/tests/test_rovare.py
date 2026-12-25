from patlib import Pat
T=Pat('rovare','Fyrtio rövare','Forty thieves','Forty thieves',n=20,all=104,sets=[dict(m=0,r=0),dict(m=1,r=1)])
c=lambda t:['shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
def extra(t):
    pg=t.pg;t.put({0:c('9s 8s 7s'),1:c('Ts'),2:c('8h'),3:c('2s'),4:c('3c'),5:c('4c'),6:c('5c'),7:c('6c'),8:c('7c'),9:c('8c'),10:c('As'),18:[59]},19,dict(m=0,r=0));t.tap(c('9s')[0]);t.eq('not a run',t.S()['mv'],0);t.tap(c('2s')[0]);t.eq('to the finished ones',t.S()['p'][10],c('As 2s'));t.drag(59,c('8h')[0]);t.eq('8 of spades on 8 of hearts',t.S()['mv'],1);n=len(t.S()['p'][19]);t.slot(19);t.eq('a new card',(len(t.S()['p'][19]),len(t.S()['p'][18])),(n-1,2));pg.click('#px')
    t.put({0:c('9s 8s 7s'),1:c('Ts')},19,dict(m=1,r=0));t.tap(c('9s')[0]);t.eq('a run as a choice',t.S()['p'][1],c('Ts 9s 8s 7s'));pg.click('#px')
    f={10+k:list(range(k*13,k*13+13)) for k in range(8)};f[10]=f[10][:-1];t.put({**f,4:[12]},19,dict(m=0,r=0));t.tap(12);pg.wait_for_timeout(700);t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
T.run(extra)

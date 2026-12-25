from patlib import Pat
T=Pat('canfield','Canfield','Canfield','Canfield',n=11,sets=[dict(d=0,m=0),dict(d=1,m=1)])
c=lambda t:['shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
def extra(t):
    pg=t.pg;o=dict(d=3,m=0);P={0:c('Ah'),1:c('5h 4s 3h'),2:c('6c'),3:c('2c'),4:[-21,-22]+c('Jd'),5:c('8d 9c'),7:c('9s Ts')};t.put(P,6,o);t.eq('says what it begins with',t.pm().split(' · ')[:2],['Börjar på 9','Reserv: 3']);t.tap(c('4s')[0]);t.eq('not the middle of a column',t.S()['mv'],0);t.tap(c('5h')[0]);z=t.S()['p'];t.eq('the column moves and the reserve fills in',(z[2],z[1],z[4]),(c('6c 5h 4s 3h'),c('Jd'),[-21,21]));t.eq('reserve',t.pm().split(' · ')[1],'Reserv: 2');t.tap(c('9c')[0]);t.eq('9 starts a new suit',t.S()['p'][8],c('9c'));n=len(t.S()['p'][5]);t.slot(6);t.eq('three cards',len(t.S()['p'][5]),n+3);t.shot('three');pg.click('#px')
    f={7+k:[k*13+(8+i)%13 for i in range(13)] for k in range(4)};x=f[7].pop();t.put({**f,0:[x]},6,o);t.tap(x);pg.wait_for_timeout(700);t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
T.run(extra)

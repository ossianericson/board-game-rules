from patlib import Pat
T=Pat('idioten','Idioten','Aces up','Aces up',n=6,sets=[dict(a=0),dict(a=1)])
c=lambda t:['shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
def extra(t):
    pg=t.pg;t.put({0:c('3h Ks'),1:c('As'),2:c('5h 9d')},5,dict(a=0));t.tap(c('As')[0]);t.eq('an ace alone stays',t.S()['mv'],0);t.tap(c('Ks')[0]);t.eq('thrown away',t.S()['p'][4],c('Ks'));t.tap(c('9d')[0]);t.eq('to the empty place',t.S()['p'][3],c('9d'));t.tap(c('3h')[0]);t.eq('3 under 5',t.S()['p'][4],c('Ks 3h'));n=len(t.S()['p'][5]);t.slot(5);t.eq('four new',len(t.S()['p'][5]),n-4);pg.click('#px')
    r=[x for x in range(52) if x%13];t.put({0:[0],1:[13],2:[26],3:[39,1],4:r[1:]},5,dict(a=0));t.tap(1);pg.wait_for_timeout(700);t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
T.run(extra)

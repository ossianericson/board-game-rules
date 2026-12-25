from patlib import Pat
T=Pat('tripeaks','TriPeaks','TriPeaks','TriPeaks',n=30)
def extra(t):
    pg=t.pg;t.put({9:[-6],18:[7],19:[9],20:[12],28:[8]},29,dict(w=1));t.tap(12);t.eq('a king does not fit a 9',t.S()['mv'],0);t.tap(7);t.tap(9);t.eq('9 to 8, but not to 10',(t.S()['p'][28],t.S()['p'][19]),([8,7],[9]));pg.click('#ku');t.tap(9);t.drag(7,9);t.eq('nor 10 to 8',t.S()['p'][28],[8,9]);t.eq('left',t.pm().split(' · ')[0],'Kvar: 3')
    n=len(t.S()['p'][29]);t.slot(29);t.eq('a new card',(len(t.S()['p'][29]),len(t.S()['p'][28])),(n-1,3));pg.click('#px')
    t.put({0:[4],28:[c for c in range(52) if c not in(4,5)]+[5]},29,dict(w=0));t.tap(4);pg.wait_for_timeout(700);t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
    t.put({0:[4],28:[c for c in range(52) if c not in(4,)]},29,dict(w=0));t.eq('stuck','Inga fler drag' in t.pm(),True);pg.click('#px')
T.run(extra)

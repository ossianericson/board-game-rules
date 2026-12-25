from patlib import Pat
T=Pat('golfpat','Golfpatiens','Golf solitaire','Golf solitaire',n=9,sets=[dict(w=0),dict(w=1)])
def extra(t):
    pg=t.pg;t.put({0:[20,4],1:[9,6],2:[7],7:[5]},8,dict(w=0));t.tap(20);t.eq('a covered card',t.S()['mv'],0);t.tap(6);t.tap(7);t.eq('up and up',(t.S()['p'][7],t.pm().split(' · ')[0]),([5,6,7],'Kvar: 3'));pg.click('#ku');pg.click('#ku');t.drag(4,5);t.eq('dragged',t.S()['p'][7],[5,4]);t.slot(8);t.eq('a new card',len(t.S()['p'][7]),3);pg.click('#px')
    t.put({3:[12],7:[c for c in range(52) if c not in(12,11)]+[11]},8,dict(w=0));t.tap(12);pg.wait_for_timeout(700);t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
    t.put({3:[11],7:[c for c in range(52) if c not in(12,11)]+[12]},8,dict(w=0));t.eq('nothing on a king','Inga fler drag' in t.pm(),True);pg.click('#px')
T.run(extra)

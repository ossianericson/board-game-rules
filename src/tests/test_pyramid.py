from patlib import Pat
T=Pat('pyramid','Pyramiden','Pyramid','Pyramid',n=32,two=1,sets=[dict(r=1),dict(r=2)])
def extra(t):
    pg=t.pg;t.put({15:[4],21:[7],22:[12],23:[8],24:[21],29:[0],30:[3,11],27:[17]},28,dict(r=1));t.eq('covered',pg.locator('.kc.cv').count(),1);t.tap(8);t.eq('partners are marked',sorted(pg.evaluate("[...document.querySelectorAll('.ht')].map(e=>+e.dataset.k)")),[]);t.tap(8)
    t.tap(17);t.eq('8 fits 5',pg.locator('.hi').count(),1);t.tap(8);t.eq('5 and 9 do not go together: the new one is marked',(t.S()['mv'],pg.evaluate("document.querySelector('.hi').dataset.k")),(0,'8'));t.shot('marked');t.tap(12);t.eq('a king goes at once',t.S()['p'][31],[12]);t.drag(0,11);t.eq('dragged together',t.S()['p'][31],[12,11,0]);t.tap(7);t.tap(17);t.eq('8 and 5',t.S()['p'][31][-2:],[17,7]) if t.S()['p'][31][-1]==7 else t.eq('8 and 5',sorted(t.S()['p'][31][-2:]),[7,17])
    n=len(t.S()['p'][28]);t.slot(28);t.eq('a new card',len(t.S()['p'][28]),n-1);pg.click('#ku');t.eq('undo',len(t.S()['p'][28]),n)
    t.put({0:[5],21:[12],22:[4]},30,dict(r=0));z=t.S();z['p'][30]=[-c-1 for c in z['p'][30]];pg.evaluate("z=>localStorage.setItem('play',JSON.stringify({pyramid:z}))",z);pg.reload();t.open();t.eq('nothing may be turned over',t.S()['o'],dict(r=0))
    t.put({0:[12],31:list(range(1,12))},28,dict(r=2));t.tap(12);pg.wait_for_timeout(700);t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
    t.put({0:[1],1:[2],2:[3],31:[c for c in range(52) if c not in(1,2,3)]},28,dict(r=0));t.eq('stuck','Inga fler drag' in t.pm(),True);t.shot('stuck');pg.click('#px')
T.run(extra)

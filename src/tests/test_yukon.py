from patlib import Pat
T=Pat('yukon','Yukon','Yukon','Yukon',n=11)
c=lambda t:['shdc'.index(x[1])*13+'A23456789TJQK'.index(x[0]) for x in t.split()]
def full(o):# the rest of the cards on the finished piles or under column 6
    return o
def extra(t):
    pg=t.pg;t.put({0:c('8s'),1:[-4]+c('7h Kc 2d'),2:c('9h')},6,{});t.tap(c('7h')[0]);z=t.S();t.eq('the group moves, and the card below is turned up',(z['p'][0],z['p'][1]),(c('8s 7h Kc 2d'),[3]));pg.click('#ku');t.drag(c('8s')[0],c('9h')[0]);t.eq('dragged',t.S()['p'][2],c('9h 8s'));t.shot('group')
    f={7+k:list(range(k*13,k*13+13)) for k in range(4)};f[7]=f[7][:-1];t.put({**f,0:[12]},6,{});t.eq('finish button',pg.locator('#kfin').is_visible(),True);pg.click('#kfin');pg.wait_for_selector('.pc');t.eq('won',(pg.locator('.pc h3').inner_text(),t.S()),('Du klarade den!',None));pg.click('#pno');pg.click('#px')
T.run(extra)

from duellib import Duel
T=Duel('luffar','Luffarschack','Five in a row',key='Five in a row',cols=['blue','red'],mid=4,sets=[dict(b=1),dict(b=0)],big=[dict(b=0),dict(b=1)],cap=700)
def extra(t):
    pg=t.pg;t.open();t.start(m=0,b=0)
    def at(i):b=pg.locator('#db svg').bounding_box();return b['x']+(i%15+.5)*b['width']/15,b['y']+(i//15+.5)*b['height']/15
    pg.mouse.move(*at(50));pg.mouse.down();pg.mouse.up();t.eq('must start in the middle',(t.pm(),t.S()['g']['c']),('Första krysset ska ligga i mitten',0))
    pg.mouse.move(*at(50));pg.mouse.down();pg.mouse.move(*at(111));pg.mouse.move(*at(112));pg.mouse.up();t.eq('slide and let go',(t.S()['g']['c'],t.S()['g']['b'][112]),(1,1))
    pg.mouse.move(*at(96));pg.mouse.down();t.eq('shown before',pg.locator('#lu-a rect').count(),1);t.shot('slide');pg.mouse.move(5,5);t.eq('hidden outside',pg.locator('#lu-a rect').count(),0);pg.mouse.up();t.eq('changed my mind',t.S()['g']['c'],1)
    for i in(96,113,97,111,98,114,99,115):pg.touchscreen.tap(*at(i))
    pg.wait_for_timeout(100);t.eq('won with fingers',pg.locator('.pc h3').inner_text(),'Kryss vinner!');pg.click('#pno');t.shot('won');pg.click('#px')
T.run(extra)

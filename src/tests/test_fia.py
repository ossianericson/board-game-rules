from seatlib import Seats
STEP="()=>{if(document.querySelector('.pc'))return 'end';const a=[...document.querySelectorAll('#fi .do')],g=document.querySelector('#fi-g');if(a.length){a[Math.floor(Math.random()*a.length)].dispatchEvent(new MouseEvent('click',{bubbles:true}));return 'tap'}if(!g.disabled){g.click();return 'tap'}return 'wait'}"
T=Seats('fia','Fia med knuff','Ludo',STEP,key='Ludo',least=2,games=[('hh',{}),('hhh',dict(o=1)),('h110',dict(w=1)),('h0',dict(o=0,w=0))],big='hhhh')
N=[-1]*4
def st(b,d=0,**k):
    c=['red','blue','yellow','green'];r=dict(ver=1,P=[dict(n=x,c=c[i]) for i,x in enumerate(('Anna','Bo','Cia','Dan')[:len(b)])],x={},g=dict(n=len(b),b=b,t=0,d=d,o=1,w=0),v=d,w=0,e=0);r.update(k);return r
def extra(t):
    pg=t.pg;t.put(st([[3,3,-1,44],[27,41,0,0]],4));t.eq('one place for two men on one square',pg.locator('#fi .do').count(),1);t.shot('mid');pg.locator('#fi .do').dispatch_event('click');pg.wait_for_timeout(100);t.eq('knocked out',(t.pm(),t.S()['g']['b'],t.S()['g']['t']),('Anna knuffade ut Bo!',[[7,3,-1,44],[-1,41,0,0]],1));pg.click('#px')
    t.put(st([N,[5,6,7,44]],6));t.eq('the nest',pg.locator('#fi .do[data-i="-1"]').count(),1);t.shot('nest');pg.locator('#fi .do').dispatch_event('click');pg.wait_for_timeout(100);t.eq('two out and again',(t.S()['g']['b'][0],t.S()['g']['t']),([0,0,-1,-1],0));pg.click('#px')
    t.put(st([N,N],3));t.eq('says why',t.pm(),'Anna slog 3 och kan inte flytta');pg.wait_for_timeout(300);t.eq('next',t.S()['g']['t'],1);pg.click('#px')
    t.put(st([[43,44,44,44],N,N,N],1));pg.locator('#fi .do').dispatch_event('click');pg.wait_for_selector('.pc');t.eq('won',pg.locator('.pc h3').inner_text(),'Anna vinner!');pg.click('#pno');pg.click('#px')
    # with the movement on: the roll is saved before the die rolls, and leaving then gives no new roll
    t.pg=pg=t.ctx(m='no-preference');t.open();t.start('hh');pg.click('#fi-g');pg.wait_for_timeout(150);a=t.S();t.eq('saved before it lands',a['g']['d']>0,True);t.shot('roll');pg.click('#px');t.open();t.eq('the same roll',t.S()['v'],a['v']);pg.click('#px')
    t.put(st([[3,-1,-1,-1],N,N,N],5));pg.locator('#fi .do').dispatch_event('click');pg.wait_for_timeout(300);t.shot('walk');pg.wait_for_timeout(1200);t.eq('walked',t.S()['g']['b'][0][0],8);pg.context.close()
T.run(extra)

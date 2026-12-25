from seatlib import Seats
# marks something that gives points, then rolls or stops
STEP="""()=>{if(document.querySelector('.pc'))return 'end';const q=s=>document.querySelector(s),g=q('#tt-g'),t=q('#tt-s');if(t.hidden)return 'wait';if(!t.disabled&&Math.random()<.7){t.click();return 'tap'}if(!g.disabled){g.click();return 'tap'}
const d=[...document.querySelectorAll('.tt-d .die')],z=(JSON.parse(localStorage.getItem('play')||'{}').tiotusen);if(!z||!z.r)return 'wait';const L=[0,1,2,3,4,5].filter(i=>!z.K[i]);if(z.M.some(x=>x)){d[z.M.indexOf(1)].click();return 'tap'}
for(let k=0;k<200;k++){const S=L.filter(()=>Math.random()<.5),v=S.map(i=>z.D[i]);if(v.length&&TIO_(v)){S.forEach(i=>d[i].click());return 'tap'}}return 'wait'}"""
PTS="window.TIO_=v=>{const c=[0,0,0,0,0,0,0];v.forEach(x=>c[x]++);if(v.length===6&&c.slice(1).every(x=>x===1))return 1;if(c.filter(x=>x===2).length===3)return 1;return c.every((x,i)=>!x||x>2||i===1||i===5)};"
STEP="()=>{"+PTS+"return ("+STEP+")()}"
T=Seats('tiotusen','Tiotusen','Ten thousand',STEP,key='Ten thousand',games=[('h',dict(g=1,e=2)),('hh',dict(g=1,e=1)),('h1',dict(g=1,e=0)),('h0h',dict(g=1,e=2))],big='hhhhhh')
def st(**k):
    r=dict(ver=1,P=[dict(n='Anna',c='red'),dict(n='Bo',c='blue')],x=dict(gl=10000,en=1000),T=[0,0],L=[None,None],C=[0,0],t=0,fin=-1,D=[1,1,1,5,2,3],K=[0]*6,M=[0]*6,p=0,r=1,z=1,e=0);r.update(k);return r
def extra(t):
    pg=t.pg;die=lambda *a:[pg.click('.tt-d [data-i="%d"]'%i) for i in a];mk=lambda:pg.locator('.tt-m').inner_text().split('\n')
    t.put(st());t.eq('nothing marked',[pg.locator(x).is_disabled() for x in('#tt-g','#tt-s')],[True,True]);die(4);t.eq('a 2 gives nothing',(t.pm(),pg.locator('#tt-g').is_disabled()),('Anna · en av de markerade tärningarna ger inget',True));die(4);die(0,1);t.eq('200 is too little to start',(mk()[-1],t.pm(),pg.locator('#tt-s').is_disabled(),pg.locator('#tt-g').inner_text()),('+200','Anna · du behöver 1\u00a0000 på en tur för att komma igång',True,'Slå 4 tärningar'));t.shot('mark');die(2);t.eq('three ones',pg.locator('#tt-s').inner_text(),'Stanna på 1\u00a0000');pg.click('#tt-s');pg.wait_for_timeout(40);t.eq('kept',(t.S()['T'],t.S()['t'],t.pm()),([1000,0],1,'Anna stannar på 1\u00a0000.'));pg.click('#px')
    t.put(st(T=[2000,0]));die(0,1,2);pg.click('#tt-g');pg.wait_for_timeout(120);z=t.S();t.eq('laid aside, and only the rest are rolled',(z['D'][:3],z['K'],z['p']) if z['t']==0 and z['r'] else 'nothing',([1,1,1],[1,1,1,0,0,0],1000) if z['t']==0 and z['r'] else 'nothing');pg.click('#px')
    t.put(st(D=[1,1,1,5,5,5],T=[500,0]));die(0,1,2,3,4,5);t.eq('all six again',pg.locator('#tt-g').inner_text(),'Slå 6 tärningar');pg.click('#px')
    t.put(st(D=[2,2,3,3,4,6],p=700));t.eq('nothing',t.pm(),'Anna fick inget och förlorar 700.');pg.wait_for_timeout(400);t.eq('next player',(t.S()['T'],t.S()['L'],t.S()['t']),([0,0],[0,None],1));pg.click('#px')
    t.put(st(T=[9500,8000],D=[1,1,1,2,3,4]));die(0,1,2);pg.click('#tt-s');pg.wait_for_timeout(40);t.eq('last turn',(t.S()['fin'],t.S()['t']),(0,1));z=t.S();z.update(D=[1,1,1,1,1,2],r=1);t.put(z);die(0,1);t.eq('must beat',t.pm(),'Bo · du måste slå 10\u00a0500');die(2,3);t.eq('not enough',pg.locator('#tt-s').is_disabled(),True);die(4);t.eq('enough',pg.locator('#tt-s').is_disabled(),False);t.shot('last');pg.click('#tt-s');pg.wait_for_selector('.pc');t.eq('passed at the end',pg.locator('.pc h3').inner_text(),'Bo vinner!');pg.click('#pno');pg.click('#px')
    t.pg=pg=t.ctx(m='no-preference');t.open();t.start('hh');pg.click('#tt-g');pg.wait_for_timeout(250);a=t.S();t.eq('saved before they land',a['r'],1);t.shot('toss');pg.click('#px');t.open();b=t.S();t.eq('the same roll',(b['D'],b['t']),(a['D'],a['t']));pg.context.close()
T.run(extra)

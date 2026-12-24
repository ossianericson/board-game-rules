// Bridge: scores from published tables, a second way of counting, zones
const fs=require('fs');const {brgzone,brgpts,brgsum}=new Function(fs.readFileSync(__dirname+'/../js/t7_bridge.js','utf8')+';return {brgzone,brgpts,brgsum}')();
let bad=0;const eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FAIL',n,a,'want',b)}};
// contract such as '4s', x, tricks, vulnerable -> points for declarer, minus when down
const f=(c,t,vul,x=1,w=0)=>{const y=brgpts({n:+c[0],s:c[1],w,x,t,z:vul?1+w%2:2-w%2});return y.to===w%2?y.p:-y.p};
// game: spfseniorerna.se lesson 6. No trumps 7-13 tricks: svenskbridge.se bridge10min
eq('games',[f('3n',9,0),f('4h',10,0),f('4s',10,0),f('5c',11,0),f('5d',11,0),f('3n',9,1),f('4s',10,1),f('5c',11,1)],[400,420,420,400,400,600,620,600]);
eq('nt row',[1,2,3,4,5,6,7].map(n=>f(n+'n',n+6,0)),[90,120,400,430,460,990,1520]);
// Wikipedia, Bridge scoring; Warrington club: 2 of a major doubled, vulnerable
eq('wikipedia',[f('4h',10,1,4),f('1h',9,0),f('4s',8,1,2)],[1080,140,-500]);eq('warrington',[f('2s',8,1,2),f('2s',9,1,2)],[670,870]);
// part scores and slams
eq('part',[f('1c',7,0),f('2c',8,1),f('3d',9,0),f('4d',10,0),f('1s',7,0),f('2h',8,0),f('3s',9,1),f('2n',8,0),f('3s',10,0)],[70,90,110,130,80,110,140,120,170]);
eq('slam',[f('6c',12,0),f('6c',12,1),f('6s',12,0),f('6h',12,1),f('6n',12,1),f('7c',13,0),f('7d',13,1),f('7s',13,0),f('7s',13,1),f('7n',13,1),f('6s',13,0)],[920,1370,980,1430,1440,1440,2140,1510,2210,2220,1010]);
eq('slam not bid',f('4s',13,0),510);
// doubled into game or not
eq('doubled',[f('1n',7,0,2),f('2c',8,0,2),f('3c',9,0,2),f('2h',8,0,2),f('3n',9,0,2),f('4s',10,0,2),f('1c',8,0,2),f('1h',7,0,4),f('1c',7,0,4),f('2c',8,0,4),f('4s',11,1,4)],[180,180,470,470,550,590,240,520,230,560,1480]);
eq('extremes',[f('1n',13,1,4),f('7n',13,1,4),f('7n',0,1,4),f('7n',0,0,2),f('7n',0,1,2),f('7n',0,0),f('7n',0,1)],[3160,2980,-7600,-3500,-3800,-650,-1300]);
// down 1, 2, 3, 4: MIT table and law 77
[[0,1,[50,100,150,200]],[0,2,[100,300,500,800]],[0,4,[200,600,1000,1600]],[1,1,[100,200,300,400]],[1,2,[200,500,800,1100]],[1,4,[400,1000,1600,2200]]].forEach(([z,x,r])=>eq('down '+z+x,[9,8,7,6].map(t=>-f('4s',t,z,x)),r));
// examples in our own text
eq('our example',[f('4s',10,0),f('4s',11,0),f('4s',10,1),f('4s',10,0,2),f('4s',9,0),f('4s',8,0,2)],[420,450,620,590,-50,-300]);
// every contract, counted trick by trick in another way
let c=0;for(let n=1;n<8;n++)for(const s of 'cdhsn')for(const x of [1,2,4])for(let t=0;t<14;t++)for(const z of [0,1,2,3])for(let w=0;w<4;w++){const vul=w%2?z>1:z%2===1,need=n+6;let p=0;
if(t<need){for(let k=1;k<=need-t;k++){let u=x>1?(vul?(k>1?3:2):(k>3?3:k>1?2:1))*100:vul?100:50;if(x===4)u*=2;p-=u}}
else{let u=0;for(let k=1;k<=n;k++)u+=x*(s==='n'?(k===1?40:30):s==='h'||s==='s'?30:20);p=u+(u>=100?(vul?500:300):50)+(n===6?(vul?750:500):n===7?(vul?1500:1000):0)+(x===2?50:x===4?100:0);for(let k=need;k<t;k++)p+=x===1?(s==='c'||s==='d'?20:30):x===2?(vul?200:100):(vul?400:200)}
const y=brgpts({n,s,w,x,t,z}),q=y.to===w%2?y.p:-y.p;c++;if(p!==q||y.p<=0||y.v.reduce((a,b)=>a+b[1],0)!==y.p){bad++;console.log('FAIL',n,s,x,t,z,w,p,q)}}
eq('contracts',c,7*5*3*14*4*4);
eq('passed',brgpts({n:0,z:3}),{to:null,p:0,v:[]});
// law 2: boards by zone. First dealer is North
const Z=(first,o={})=>Array.from({length:16},(_,i)=>brgzone(i,first,o));
const law=[];[1,8,11,14].forEach(b=>law[b-1]=0);[2,5,12,15].forEach(b=>law[b-1]=1);[3,6,9,16].forEach(b=>law[b-1]=2);[4,7,10,13].forEach(b=>law[b-1]=3);
eq('law 2',Z(0),law);eq('seat 2',Z(2),law);eq('seat 1 deals first',Z(1),law.map(z=>z===1?2:z===2?1:z));eq('seat 3',Z(3),Z(1));
eq('dealer zone',[Z(0,{dealer:1}).slice(0,8),Z(1,{dealer:1}).slice(0,4)],[[0,2,1,3,0,2,1,3],[0,1,2,3]]);eq('none',Z(1,{dealer:1,none:1}),Array(16).fill(0));
eq('sum',brgsum([{n:4,s:'s',w:0,x:1,t:10,z:0},{n:0,z:1},{n:3,s:'n',w:1,x:1,t:8,z:3},{n:1,s:'c',w:3,x:1,t:7,z:0}]),[520,70]);eq('sum none',brgsum([]),[0,0]);
console.log(bad?'FAIL '+bad:'bridge logic ok');process.exit(bad?1:0);

// Canasta: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_canasta.js'),G=SP.canasta,{eq}=T,R=T.rng(3);
// cards such as Ks, a second one gets a ', jokers are J1-J4
const C=t=>t.trim()?t.trim().split(/\s+/).map(x=>{if(/^J\d$/.test(x))return[52,53,106,107][x[1]-1];const q=x.endsWith("'")?54:0;return q+'shdc'.indexOf(x[1])*13+'A23456789TJQK'.indexOf(x[0])}):[],r=x=>'A23456789TJQK'.indexOf(x);
const S=(h,o)=>{const n=h.length,s=G.start({n,lv:1,gl:5000},R);Object.assign(s,{h:h.map(C),md:[0,1].map(()=>Array(13).fill(0).map(()=>[])),r3:[[],[]],dc:C('9s'),fz:0,op:[0,0],t:0,sg:'d',to:[0,0],D:n-1,hid:0},o);const u=G.cards(Object.assign({},s,{st:[]}));s.st=KO.mix([...Array(108).keys()].filter(c=>!u.includes(c)&&!G.red3(c)),R);if(o&&o.nost)s.st=s.st.slice(0,o.nost-1);return s};
const M=(s,...g)=>G.play(s,['m',g.map(([a,b])=>[r(a),C(b)])],R),take=(s,a,...g)=>G.play(s,['t',C(a),g.map(([x,b])=>[r(x),C(b)])],R),F='4s 5d 6h';
eq('card points',['J1','2s','As','Kh','8c','7d','4s','3s'].map(x=>G.pt(C(x)[0])),[50,20,20,10,10,5,5,5]);eq('108 cards',[...Array(108).keys()].reduce((a,c)=>a+G.pt(c),0),4*50+16*20+48*10+40*5-0);
let s;for(let i=0;i<300;i++){s=G.start({n:i%2?2:4,lv:1,gl:0},R);if(s.h.some(h=>h.length!==(i%2?15:11)||h.some(G.red3)))eq('deal',1,0);const c=s.dc[s.dc.length-1];if(G.wild(c)||G.red3(c)||(s.dc.length>1)!==!!s.fz)eq('first card',1,0)}
// first groups: points
s=S(['Ks Kh Kd 4s 4h 4d 5s 6s',F,F,F],{sg:'m',was:[Array(13).fill(0),Array(13).fill(0)],la:[{m:[]}]});eq('45 is too little',M(s,['K','Ks Kh Kd'],['4','4s 4h 4d']),false);s.h[0].push(C('2s')[0]);eq('65 will do',M(s,['K','Ks Kh Kd 2s'],['4','4s 4h 4d']),true);eq('laid out',[s.md[0][12].length,s.md[0][3].length,s.op],[4,3,[1,0]]);
eq('limits by score',[-5,0,1495,1500,2995,3000].map(x=>G.least({to:[x,0]},0)),[15,50,50,90,90,120]);
const Q=(h,o)=>S([h,F,F,F],Object.assign({sg:'m',op:[1,1],was:[Array(13).fill(0),Array(13).fill(0)],la:[{m:[]}]},o));
s=Q('Ks 2s 2h Kh Kd 9h 9d J1 J2 7s 7h');eq('two natural cards at least',M(s,['K','Ks 2s 2h']),false);eq('three wild at most',M(s,['K','Ks Kh 2s 2h J1 J2']),false);eq('three wild',M(s,['K','Ks Kh 2s 2h J1']),true);eq('no more wild',M(s,['K','J2']),false);eq('natural card fits',M(s,['K','Kd']),true);eq('mixed ranks',M(s,['9','9h 9d 7s']),false);eq('2s are no group',M(s,['2','2s 2h J1']),false);
// black threes only when going out
s=Q("3s 3c 3s' 7h 8h");eq('black threes wait',M(s,['3',"3s 3c 3s'"]),false);const big=Array(13).fill(0).map(()=>[]);big[12]=C("Ks Kh Kd Kc Ks' Kh' Kd'");s=Q("3s 3c 3s' 7h",{md:[big,Array(13).fill(0).map(()=>[])],was:[big.map(a=>a.length),Array(13).fill(0)]});eq('last turn',M(s,['3',"3s 3c 3s'"]),true);G.play(s,['s',C('7h')[0]],R);eq('out',[s.out,s.sc[0].p,s.sc[0].o],[0,1,100]);
// not out without a canasta
s=Q('Ks Kh Kd 7h');eq('would leave one card',M(s,['K','Ks Kh Kd']),false);s=Q('7h');eq('last card may not be thrown',G.play(s,['s',C('7h')[0]],R),false);
// the pile
s=S(['9h 9d 7s 8s 4h Ks',F,F,F],{op:[1,1],dc:C('Kc Qd 9s')});eq('two natural cards take it',take(s,'9h 9d'),true);eq('the rest in hand',[s.md[0][8].length,s.h[0].length,s.dc.length],[3,6,0]);
s=S(['9h 2d 7s 8s 4h Ks',F,F,F],{op:[1,1],dc:C('Kc Qd 9s')});eq('one natural and a wild card',take(s,'9h 2d'),true);s=S(['9h 2d 7s 8s 4h Ks',F,F,F],{op:[1,1],dc:C('Kc 2h 9s'),fz:1});eq('not when frozen',take(s,'9h 2d'),false);s.h[0].push(C("9d")[0]);eq('two natural when frozen',take(s,'9h 9d'),true);
const nine=()=>{const a=Array(13).fill(0).map(()=>[]);a[8]=C('9h 9d 9c');return a};s=S(['7s 8s 4h Ks',F,F,F],{op:[1,1],md:[nine(),Array(13).fill(0).map(()=>[])],dc:C('Kc Qd 9s')});eq('goes on a group',take(s,''),true);s=S(['7s 8s 4h Ks',F,F,F],{op:[1,1],md:[nine(),Array(13).fill(0).map(()=>[])],dc:C('Kc 2d 9s'),fz:1});eq('not when frozen',take(s,''),false);
s=S(['3s 3c 7s 8s',F,F,F],{op:[1,1],dc:C("Kc 3s'")});eq('black three stops',G.best(s,1),null);eq('nor by force',take(s,'3s 3c'),false);
s=S(['9h 9d 7s 8s 4h Ks Kh Kd',F,F,F],{dc:C('Kc Qd 9s')});eq('30 is too little to start with',take(s,'9h 9d'),false);eq('with kings 60',take(s,'9h 9d',['K','Ks Kh Kd']),true);s=S(['9h 9d 7s Ks Kh',F,F,F],{dc:C('Kc 9s')});eq('cards further down do not help',take(s,'9h 9d',['K','Ks Kh Kc']),false);
s=S([F+' 9h 9d',F,F,F],{op:[1,1],dc:C('3h Kc 9s'),fz:1});take(s,'9h 9d');eq('red three in the pile goes to the table',[s.r3[0],s.h[0].length],[C('3h'),4]);
s=S([F,F,F,F],{});G.play(s,['d'],R);G.play(s,['s',C('4s')[0]],R);eq('throwing a card ends the turn',[s.t,s.sg],[1,'d']);s.h[1].push(C('2s')[0]);G.play(s,['d'],R);G.play(s,['s',C('2s')[0]],R);eq('a wild card freezes the pile',s.fz,1);
// red three drawn, end of the stock
s=S([F,F,F,F],{});s.st=s.st.concat(C('3d'));G.play(s,['d'],R);eq('red three drawn: new card',[s.r3[0].length,s.h[0].length],[1,4]);s=S([F,F,F,F],{});s.st=C('3d');G.play(s,['d'],R);eq('last card a red three: over',[s.ph,s.out],['klar',-1]);s=S([F,F,F,F],{});s.st=[];G.play(s,['d'],R);eq('empty stock: over',s.ph,'klar');eq('cards in hand count against',s.gp,[-30,-30]);
// scoring
const md=(...a)=>{const m=Array(13).fill(0).map(()=>[]);a.forEach(x=>{const c=C(x);m[G.rk(c.find(y=>!G.wild(y)))]=c});return m};
s=S(['8h','Ks 4s',"As",'4d'],{sg:'m',op:[1,0],cm:[1,0,0,0],was:[Array(13).fill(1),Array(13).fill(0)],la:[{m:[]}],md:[md("Ks Kh Kd Kc Ks' Kh' Kd'","7s 7h 7d 7c 2s 2h J1"),md()],r3:[C('3h 3d'),C("3h'")]});G.play(s,['s',C('8h')[0]],R);eq('both canastas, out, red threes, cards',s.sc.map(x=>[x.p,x.m,x.c,x.h,x.o,x.r,x.t]),[[1,1,70+20+90,20,100,200,500+300+180-20+100+200],[0,0,0,20,0,-100,-120]]);
s=S(['8h 8d 8c 8s',F,F,F],{r3:[C("3h 3d 3h' 3d'"),[]],op:[1,0],md:[md('9s 9h 9d'),md()],nost:1});s.st=[];G.play(s,['d'],R);eq('four red threes 800',s.sc[0].r,800);
s=S(["Ks Kh Kd Kc Ks' Kh' Kd'",F,F,F],{sg:'m',was:[Array(13).fill(0),Array(13).fill(0)],la:[{m:[]}],to:[3500,0]});eq('whole hand at once needs no points',M(s,['K',"Ks Kh Kd Kc Ks' Kh' Kd'"]),true);eq('hidden: 200',s.sc[0].o,200);
// two players
s=S(['Ks Kh Kd 7h','4s 5s'],{op:[1,1]});G.play(s,['d'],R);eq('two players draw two',s.h[0].length,6);const two=md("Ks Kh Kd Kc Ks' Kh' Kd'");s=S(['7h','4s 5s'],{sg:'m',op:[1,1],md:[two,md()],was:[Array(13).fill(0),Array(13).fill(0)],la:[{m:[]}]});eq('and need two canastas',G.play(s,['s',C('7h')[0]],R),false);
T.games('Canasta',G,KO,{games:1200,opt:g=>({n:g%2?2:4,lv:1,gl:g%6<4?0:g%6===4?2500:5000}),rand:15,cap:30000,keep:s=>s.md.some(m=>m.some((a,k)=>a.length&&(a.length<3||a.filter(G.wild).length>3||a.some(c=>!G.wild(c)&&G.rk(c)!==k))))?'bad group':0});
T.strength('Canasta, pairs',G,{games:500,opt:()=>({n:4,lv:1,gl:0}),won:s=>s.to[0]>s.to[1]?[0,2]:[1,3],fair:.5,pair:1});T.strength('Canasta for two',G,{games:500,opt:()=>({n:2,lv:1,gl:5000}),won:s=>[s.to[0]>s.to[1]?0:1],fair:.5});
T.done('Canasta');

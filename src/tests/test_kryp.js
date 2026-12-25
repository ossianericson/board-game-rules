// Krypkasino: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO,KF}=T.load('t7_tricks.js','t7_roll.js','t7_kryp.js'),G=SP.krypkasino,{eq}=T,R=T.rng(3);
// a card with ' is from the second pack
const C=t=>t.trim()?t.trim().split(/\s+/).map(x=>(x[2]==="'"?54:0)+T.C(x.slice(0,2))[0]):[];
const S=(h,t,o)=>{const s=G.start({n:h.length,lv:1,gl:1},R),H=h.map(C),tb=C(t),u=KO.flat(H).concat(tb);s.h=H;s.tbl=tb;s.ps=[];s.st=KO.D104.filter(c=>!u.includes(c));s.st.length=4*h.length*4;s.t=0;s.D=h.length-1;s.cp=H.map(()=>[]);return Object.assign(s,o)};
const p=(s,c,t='')=>G.play(s,['p',C(c)[0],C(t)],R),w=(s,c,t='')=>G.why(s,['p',C(c)[0],C(t)]);
for(const [n,h,t,d]of[[2,6,4,12],[3,5,5,8],[4,5,4,6],[5,4,4,5],[6,5,2,4]]){const s=G.start({n,lv:1,gl:1},R);eq('deal '+n,[s.h.map(x=>x.length),s.tbl.length+s.ps.length,1+s.st.length/4/n],[KO.fill(n,h),t,d])}
eq('points in the packs',G.pts(KO.D104),42);eq('each',C('Td 2s As Ah Ks Kh 9s 9d').map(G.pc),[3,2,2,1,1,0,1,0]);
let s=S(['9s 2c Kd','3c 4c'],'9h 3h 6d 8d');eq('must take all',[w(s,'9s'),w(s,'9s','9h'),w(s,'9s','3h 6d'),w(s,'9s','9h 8d'),w(s,'9s','9h 3h 6d')],['more','more','more','sum','']);eq('no card may creep if it can take',p(s,'9s'),false);eq('creep',[w(s,'2c'),p(s,'2c'),s.tbl.length],['',true,5]);
s=S(['As 2c 7c','3c 4c'],'Ah 9h 4d 8d 2h');eq('ace in hand is 14, on the table 1',[w(s,'As','Ah'),w(s,'As','Ah 9h 4d'),w(s,'As')],['sum','','more']);
s=S(['Tc 2c 7c','3c 4c'],'4d 6h 6c 9h');eq('choose which',G.ways(s,C('Tc')[0]).map(m=>m[2].length),[2,2]);eq('either',[w(s,'Tc','4d 6h'),w(s,'Tc','4d 6c')],['','']);
s=S(['9c 2c Td','3c 4c'],'3h 6d');eq('must clear',[G.must(s),w(s,'2c'),w(s,'9c'),G.legal(s).length],[C('9c'),'tabbe','all',1]);p(s,'9c','3h 6d');eq('tabbe +5 and -5',[s.pt,s.tb,s.la[0][3]],[[5,-5],[1,0],1]);
s=S(['9c 2c','3c 4c','5c 6c'],"9c'",{D:1,t:0});p(s,'9c',"9c'");eq('double',s.pt,[10,0,-10]);s=S(['9c 2c','3c 4c'],'9d');p(s,'9c','9d');eq('not a double',s.pt,[5,-5]);
s=S(['Ks 2c','3c 4c'],"Kd Ts 3d");p(s,'Ks','Kd Ts 3d');eq('points',s.pt,[1+1+5,-5]);
// pictures go aside when the hands are empty, and to the last taker
s=S(['Qh','Js'],"9h 8h",{st:[],lt:0,ps:C("Ks Kd"),pt:[0,0]});p(s,'Qh');p(s,'Js');eq('rest to the last taker',[s.gp,s.ph,s.tbl.length+s.ps.length,s.cp[0].length],[[2,0],'slut',0,6]);
s=S(['Qh','Js'],"9h 8h");p(s,'Qh');p(s,'Js');eq('put aside',[s.ps,s.tbl,s.h.map(x=>x.length)],[C('Qh Js'),C('9h 8h'),[4,4]]);
// the sums compared with trying everything
{let bad=0,n=0;for(let g=0;g<4000;g++){const a=KO.mix(KO.D104.slice(),R).slice(0,1+R(9)),V=2+R(13),sub=x=>a.filter((_,i)=>x>>i&1),sum=q=>q.reduce((t,c)=>t+KF.v(c),0);let any=false;const ok=new Set();for(let x=1;x<1<<a.length;x++)if(sum(sub(x))===V)any=true;const spl=x=>{if(!x)return true;const lo=x&-x;for(let y=x;y;y=(y-1)&x)if(y&lo&&sum(sub(y))===V&&spl(x^y))return true;return false};for(let x=1;x<1<<a.length;x++){const q=spl(x);if(q!==KF.split(sub(x),V))bad++;if(q){const rest=((1<<a.length)-1)^x;let more=false;for(let y=rest;y;y=(y-1)&rest)if(sum(sub(y))===V){more=true;break}if(!more)ok.add(sub(x).sort((a,b)=>a-b).join())}}if(any!==KF.has(a,V)||any!==!!KF.one(a,V))bad++;const P=KF.packs(a,V,9999).map(q=>q.join());if(P.length!==ok.size||P.some(q=>!ok.has(q)))bad++;const Q=KF.quick(a,V).sort((a,b)=>a-b).join();if(Q?!ok.has(Q):ok.size)bad++;n+=ok.size}eq('sums as when trying everything',bad,0);console.log(n,'ways to take')}
KO.NS=16;
T.games('Krypkasino',G,KO,{games:300,opt:g=>({n:2+g%5,lv:1,gl:1+g%2}),rand:6,cap:4000,swapEvery:9,keep:s=>s.ph!=='spel'?(s.gp.reduce((a,b)=>a+b,0)!==42?'the points are not 42: '+s.gp:''):s.tbl.length>30?'too many on the table':G.legal(s).some(m=>!G.play(JSON.parse(JSON.stringify(s)),m,R))?'legal move refused':''});
KO.NS=80;{const t=Date.now();let n=0,m=0,tb=0;s=G.start({n:4,lv:1,gl:1},R);while(s.ph==='spel'){const q=Date.now();n++;G.play(s,G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q);tb=Math.max(tb,s.tbl.length)}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m,'most on the table',tb)}
KO.NS=30;for(const n of[2,3,4,6])T.strength('Krypkasino '+n,G,{games:n<4?120:200,opt:()=>({n,lv:1,gl:1}),won:T.low,fair:1/n});
T.done('Krypkasino');

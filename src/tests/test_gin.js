// Gin rummy: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_gin.js'),G=SP.gin,{eq,C}=T,R=T.rng(3);
const d=h=>G.dead(C(h));
eq('loose points',[d('As 2s 3s 4h 4d 4c Ks Kh Kd Kc'),d('As 2s 3s 4s 4h 4d 7c 9d Qs Kh'),d('Qs Ks As 5h 5d 5c 5s 6s 7s 2d'),d('As 3s 5s 7s 9s Js Kh Qh Td 8d'),d('5s 6s 7s 5h 5d 8c 8d 8h 9h Th')],[0,36,23,73,26]);
// the same as trying every way of grouping the cards
{const ok=g=>{if(g.length<3)return false;const r=g.map(c=>c%13),s=g.map(c=>c/13|0);if(new Set(r).size===1)return true;if(new Set(s).size>1)return false;r.sort((a,b)=>a-b);return r.every((x,i)=>!i||x===r[i-1]+1)};
const brute=h=>{let b=999;(function f(rest,cost){if(cost>=b)return;if(!rest.length){b=cost;return}const[c,...r]=rest;f(r,cost+G.pt(c));for(let m=1;m<1<<r.length;m++){const g=[c,...r.filter((_,i)=>m>>i&1)];if(g.length<=8&&ok(g))f(r.filter((_,i)=>!(m>>i&1)),cost)}})(h,0);return b};let bad=0,n=0;for(let i=0;i<1500;i++){const k=KO.deck(R).filter(c=>c%13<5+R(8)).slice(0,10);if(k.length<10)continue;n++;if(brute(k)!==G.dead(k))bad++}eq('loose points, '+n+' hands',bad,0)}
const S=(a,b,top,o)=>{const s=G.start({lv:1,gl:100},R);s.h=[C(a),C(b)];s.dc=C(top);const u=KO.flat(s.h).concat(s.dc);s.st=KO.D52.filter(c=>!u.includes(c));s.t=0;s.D=1;return Object.assign(s,o)};
const A='As 2s 3s 5h 5d 5c 9s 9h 9d 4h',B='Ks Kh Kd 4s 6h Qs Js 2c 7d 8d';
// the first card
let z,s=G.start({lv:1,gl:100},R);eq('deal',[s.h.map(h=>h.length),s.dc.length,s.st.length,s.t],[[10,10],1,31,1-s.D]);eq('offered',G.legal(s),[['t'],['n']]);eq('no stock yet',G.play(s,['d'],R),false);G.play(s,['n'],R);eq('then the dealer',s.t,s.D);G.play(s,['n'],R);eq('must draw',[s.t,G.legal(s)],[1-s.D,[['d']]]);G.play(s,['d'],R);G.play(s,['s',s.h[s.t][0]],R);eq('then free',G.legal(s).length,2);
// not the card just taken
s=S(A,B,'Tc',{sg:'d'});G.play(s,['t'],R);eq('may not throw it back',G.play(s,['s',C('Tc')[0]],R),false);eq('everyone saw it',s.pu[0],C('Tc'));
// knock: difference, laying off, undercut, gin
s=S(A,B,'Tc',{sg:'s'});s.h[0].push(s.st.pop());const x=s.h[0][10];eq('knock',G.play(s,['k',x],R),true);eq('4 against the rest, 4s and 6h 4h are laid off',[s.rv.r,s.rv.d[0],s.rv.w,s.rv.L.sort((a,b)=>a-b).join()],['k',4,0,C('4s').join()]);eq('points',s.to[0],s.rv.p);
s=S(A,'Ks Kh Kd Kc 6h 7h 8h Jc Jd Jh','Tc',{sg:'s'});s.h[0].push(C('2d')[0]);G.play(s,['k',C('2d')[0]],R);eq('undercut',[s.rv.r,s.rv.w,s.rv.p,s.to],['u',1,14,[0,14]]);
s=S('As 2s 3s 5h 5d 5c 9s 9h 9d 9c',B,'Tc',{sg:'s'});s.h[0].push(C('2d')[0]);G.play(s,['k',C('2d')[0]],R);eq('gin: nothing laid off',[s.rv.r,s.rv.L.length,s.rv.p],['g',0,20+s.rv.d[1]]);eq('the winner deals',s.D,0);
s=S('As 2s 3s 5h 5d 5c 9s Th Qd Kh',B,'Tc',{sg:'s'});s.h[0].push(C('2d')[0]);eq('too many loose',G.play(s,['k',C('2d')[0]],R),false);
eq('laying off',[G.off(C('4s 5s 9s Kc 7d'),[C('As 2s 3s'),C('Ks Kh Kd')]).L.length,G.off(C('8h 7c 7h'),[C('4h 5h 6h'),C('7s 7d 7c'.replace('7c','7h')).slice(0,2).concat(C('Kc'))].slice(0,1)).L.length],[3,2]);
// two cards left in the stock
s=S(A,B,'Tc',{sg:'d'});s.dc=s.dc.concat(s.st.splice(0,s.st.length-3));G.play(s,['d'],R);const D0=s.D;G.play(s,['s',C('9s')[0]],R);eq('void, same dealer',[s.rv.r,s.to,s.D,s.ph],['v',[0,0],D0,'klar']);
// end of the game
s=S('As 2s 3s 5h 5d 5c 9s 9h 9d 9c',B,'Tc',{sg:'s',to:[60,0],hw:[2,0]});s.h[0].push(C('2d')[0]);G.play(s,['k',C('2d')[0]],R);eq('bonus 200 and 20 a deal',[s.ph,s.sum[0]-s.to[0],s.sum[1]],['slut',260,0]);s=S('As 2s 3s 5h 5d 5c 9s 9h 9d 9c',B,'Tc',{sg:'s',to:[60,30],hw:[2,1]});s.h[0].push(C('2d')[0]);G.play(s,['k',C('2d')[0]],R);eq('bonus 100',[s.sum[0]-s.to[0],s.sum[1]],[160,50]);
// Oklahoma: the first card turned up sets the limit
{const seen={};for(let i=0;i<400;i++){s=G.start({lv:1,gl:150,ok:1},R);seen[s.dc[0]%13]=s.kl}eq('limits',Object.values(seen),[1,2,3,4,5,6,7,8,9,10,10,10,10]);s=G.start({lv:1,gl:100},R);eq('else always 10',s.kl,10)}
s=S(A,B,'Tc',{sg:'s',kl:3});s.h[0].push(C('2d')[0]);z=JSON.stringify(s);eq('4 is too much when the limit is 3',[G.play(s,['k',C('2d')[0]],R),JSON.stringify(s)===z,G.legal(s).some(m=>m[0]==='k'&&m[1]===C('2d')[0])],[false,true,false]);eq('2 is fine',[G.play(s,['k',C('4h')[0]],R),s.rv.d[0]],[true,2]);
T.games('Gin rummy',G,KO,{games:1200,opt:g=>({lv:1,gl:g%3?100:0,ok:g%2}),rand:15,cap:60000,swapEvery:10});
{const t=Date.now();let n=0,m=0,z=0;for(let g=0;g<40;g++){s=G.start({lv:1,gl:0},R);while(s.ph==='spel'){const q=Date.now();n++;G.play(s,G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}z+=s.rv.r==='v'?1:0}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m,'moves a deal',(n/40).toFixed(0),'void',z,'of 40')}
T.strength('Gin rummy',G,{games:400,opt:()=>({lv:1,gl:100}),won:s=>[s.sum[0]>s.sum[1]?0:1],fair:.5});
T.strength('Gin rummy, Oklahoma',G,{games:300,opt:()=>({lv:1,gl:150,ok:1}),won:s=>[s.sum[0]>s.sum[1]?0:1],fair:.5});
T.done('Gin rummy');

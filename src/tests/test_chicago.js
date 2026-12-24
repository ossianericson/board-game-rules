// Chicago: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_holdem.js','t7_tricks.js','t7_chicago.js'),X=new Function(require('fs').readFileSync(__dirname+'/../js/t7_holdem.js','utf8')+';return nlhval')(),G=SP.chicago,{eq,C}=T,R=T.rng(3);
const S=(h,o)=>{const s=G.start({n:h.length,lv:1},R),H=h.map(C),u=KO.flat(H);s.h=H;s.D=h.length-1;s.t=s.ld=0;s.st=KO.D52.filter(c=>!u.includes(c));s.to=h.map(()=>0);return Object.assign(s,o)};
eq('points',['Ks Qh 9s 5d 2c','Ks Kh 9s 5d 2c','Ks Kh 9s 9d 2c','Ks Kh Kd 5d 2c','As 2h 3s 4d 5c','As 2s 9s 4s 5s','Ks Kh Kd 5d 5c','Ks Kh Kd Kc 2c','5s 6s 7s 8s 9s','Ts Js Qs Ks As'].map(h=>G.pts(X(C(h)))),[0,1,2,3,4,5,6,7,8,52]);
let s=S(['Ks Kh 9s 5d 2c','Qs Qh 3s 3d 4c','Ah Jh 8c 7c 6d']);eq('swap in turn',s.t,0);G.play(s,['b',[]],R);G.play(s,['b',[]],R);G.play(s,['b',C('6d 7c')],R);eq('five again',s.h[2].length,5);if(s.rs.k<3)eq('two pairs win',[s.sg,s.rs.w,s.to],['r',1,[0,2,0]]);eq('said in turn',s.rs.sd.slice(0,2),[1,2]);G.play(s,['go'],R);eq('round 2',[s.rd,s.sg,s.t],[2,'b',0]);
G.play(s,['b',[]],R);G.play(s,['b',C('3s')],R);eq('breaks a hand that scored: shown',s.la[1][2],C('Qs Qh 3s 3d 4c'));
s=S(['Ks Kh 9s 5d 2c','Kd Kc 9h 5s 2d'],{rd:1});G.play(s,['b',[]],R);G.play(s,['b',[]],R);eq('equal hands score nothing',[s.rs.w,s.to],[-1,[0,0]]);
s=G.start({n:3,lv:1},R);s.to=[46,10,0];s.ph='klar';s.t=-1;G.play(s,['ny'],R);eq('46 or more may not swap',[s.ks,s.la[0]],[[1,0,0],s.D===2?['k']:s.la[0]]);
// tricks: last one gives 5, then the best hand
s=S(['As 3h','2s Kh'],{sg:'s',rd:3,pc:[C('Ah Ad 4c'),C('Ks Qd 9c')]});s.pd=s.st.splice(0,6);const p=c=>G.play(s,['p',C(c)],R);p('As');p('2s');G.play(s,['go'],R);p('3h');p('Kh');G.play(s,['go'],R);eq('last trick and three aces',[s.lw,s.to,s.ph],[1,[3,5],'klar']);
// Chicago
const ch=(h,to)=>{const z=S(h,{sg:'c',rd:3,bt:h.length,to});z.t=0;return z};
s=ch(['As Ks','2h 3h'],[14,0]);s.t=s.D;s.sg='b';s.rd=3;s.bt=0;s=S(['As Ks','2h 3h'],{rd:3,bt:2,sg:'b',to:[14,20]});G.play(s,['b',[]],R);G.play(s,['b',[]],R);eq('needs 15',[s.sg,s.t],['c',1]);G.play(s,['c',0],R);eq('nobody: play',[s.sg,s.t,s.ch],['s',0,-1]);
s=ch(['As Ks','2h 3h'],[20,0]);s.pc=[C('Qs Js 9d'),C('4h 5h 7h')];G.play(s,['c',1],R);p('As');p('2h');G.play(s,['go'],R);p('Ks');p('3h');G.play(s,['go'],R);eq('made it: 15 + 5 + hand of the other',s.to,[40,5]);
s=ch(['As 4s','2h 5s'],[16,0]);G.play(s,['c',1],R);p('As');p('5s');G.play(s,['go'],R);p('4s');p('2h');G.play(s,['go'],R);eq('made it',s.to[0]>=36,true);s=ch(['4s As','2h 5s'],[16,0]);G.play(s,['c',1],R);p('4s');p('5s');G.play(s,['go'],R);eq('lost a trick: over at once, -15',[s.to,s.ph,s.h[0].length],[[1,0],'klar',1]);
KO.NS=4;T.games('Chicago',G,KO,{games:1200,opt:g=>({n:2+g%3,lv:1}),rand:12,cap:20000,keep:s=>s.to.some(x=>x<0)?'below zero':0});
KO.NS=80;{const t=Date.now();let n=0,m=0;s=G.start({n:4,lv:1},R);s.to=[20,20,20,20];while(s.ph==='spel'){const q=Date.now();if(s.t>=0)n++;G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m)}
KO.NS=24;for(const n of[2,4])T.strength('Chicago '+n,G,{games:160,opt:()=>({n,lv:1}),won:T.high,fair:1/n});
T.done('Chicago');

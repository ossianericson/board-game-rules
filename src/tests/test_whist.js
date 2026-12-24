// Whist and the shared trick engine: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_tricks.js','t7_whist.js'),G=SP.whist,{eq,C}=T,R=T.rng(3);
const w=(t,tp)=>KO.best_(C(t),tp);
eq('highest of the suit led',[w('5s Ks As 2s',-1),w('5s Kh 9s Ah',-1),w('5s 2h 9s Ah',1),w('5s 2h 9s 3h',1),w('2d As Kh Qc',2)],[2,2,3,3,0]);
eq('follow',[KO.follow(C('5s Kh 9s'),C('2s')),KO.follow(C('5s Kh'),C('2d')).length,KO.follow(C('5s Kh'),[]).length],[C('5s 9s'),2,2]);
let s=G.start({lv:1,gl:5},R);eq('deal',[s.h.map(h=>h.length),s.h[s.D].includes(s.up),s.t,s.tp],[[13,13,13,13],true,(s.D+1)%4,s.up/13|0]);
// a guessed deal always agrees with what has been seen
{let bad=0;for(let g=0;g<400;g++){s=G.start({lv:0,gl:5},R);const k=R(40);for(let i=0;i<k&&s.ph==='spel';i++)G.play(s,KO.pick(G.legal(s),R),R);if(s.ph!=='spel'||s.t<0)continue;const v=G.view(s,s.t),H=KO.guess(v,R,{[s.up]:s.D});const all=KO.flat(H).concat(v.tr,v.pd).sort((a,b)=>a-b);if(all.join()!==KO.D52.join())bad++;H.forEach((h,i)=>{if(h.length!==s.h[i].length||h.some(c=>v.vd[i]>>(c/13|0)&1))bad++});if(!v.pd.includes(s.up)&&!v.tr.includes(s.up)&&!H[s.D].includes(s.up))bad++}eq('guesses agree',bad,0)}
// scoring
s=G.start({lv:1,gl:5},R);s.pd=s.pd.concat(...s.h.map(h=>h.splice(1)));s.tn=[4,2,4,2];s.t=s.ld=0;while(s.ph==='spel')G.play(s,G.legal(s)[0],R);eq('points over six',[s.gp[0]===s.tn[0]+s.tn[2]-6,s.gp[1],s.ph],[true,0,'klar']);
KO.NS=3;T.games('Whist',G,KO,{games:1200,opt:g=>({lv:1,gl:g%2?5:7}),rand:15,cap:3000,keep:s=>s.ph==='spel'&&s.pd.length+s.tr.length+KO.flat(s.h).length!==52?'count':0});
KO.NS=40;{const t=Date.now();let n=0;s=G.start({lv:1,gl:5},R);while(s.ph==='spel'){if(s.t>=0)n++;G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R)}console.log('time per card',((Date.now()-t)/n).toFixed(1),'ms')}
KO.NS=20;T.strength('Whist',G,{games:250,opt:()=>({lv:1,gl:5}),won:s=>s.to[0]>=s.gl?[0,2]:[1,3],fair:.5,pair:1});
T.done('Whist');

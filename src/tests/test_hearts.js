// Hearts: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_tricks.js','t7_hearts.js'),G=SP.hearts,{eq,C}=T,R=T.rng(3);
const S=(h,o)=>{const H=h.map(C),n=H.length,s={ver:1,n,lv:1,gl:100,gv:1,D:0,to:H.map(()=>0),h:H,la:H.map(()=>null),sl:H.map(()=>[]),rc:[],gp:null,mo:-1,br:false,pp:H.map(()=>0),ut:[],ps:1,bt:0,ph:'spel'};KO.trick0(s,0,-1);const u=KO.flat(H);s.pd=KO.D52.filter(c=>!u.includes(c));return Object.assign(s,o)};
const p=(s,c)=>G.play(s,['p',C(c)],R);
let s=G.start({n:4,lv:1,gl:100},R);eq('26 points',KO.D52.reduce((a,c)=>a+G.pv(c),0),26);eq('pass left first',[s.ps,s.bt,s.t],[1,4,0]);const a=s.h.map(h=>h.slice(0,3));for(let i=0;i<4;i++)eq('pass',G.play(s,['b',a[i]],R),true);eq('given on',[0,1,2,3].every(i=>a[i].every(c=>s.h[(i+1)%4].includes(c))),true);eq('2 of clubs leads',[s.h[s.t].includes(40),G.legal(s)],[true,[['p',[40]]]]);eq('sees only own passed cards',[G.view(s,1).sl[1],G.view(s,1).sl[0]],[a[1],[-1,-1,-1]]);
{const d=[];s=G.start({n:4,lv:0,gl:1e6},R);KO.NS=2;while(d.length<6){if(s.ph==='klar'){G.play(s,['ny'],R)}if(!s.pd.length&&!s.tr.length&&(s.bt===4||!s.ps))d.push(s.ps);G.play(s,s.t<0||s.ph!=='spel'?G.legal(s)[0]:G.cpu(G.view(s,s.t),0,R),R)}eq('left, right, across, none',d.slice(0,5),[1,3,2,0,1])}
s=S(['2c 5c','Qs 3h','4c','5d 6h'],{pd:[]});p(s,'2c');eq('no points in the first trick, unless nothing else',G.legal(s).length,2);s=S(['2c 5c','Qs 3d','4c','5d 6h'],{pd:[]});p(s,'2c');eq('first trick',[p(s,'Qs'),p(s,'3d')],[false,true]);
s=S(['3h 5c','Qs 3d','4c 2h','5d 6h']);eq('hearts not broken',p(s,'3h'),false);s.br=true;eq('broken',p(s,'3h'),true);s=S(['3h 5h','Qs 3d','4c 2c','5d 6h']);eq('only hearts',p(s,'3h'),true);
s=S(['3s','Qs','4h','5h'],{to:[90,10,10,10]});p(s,'3s');p(s,'Qs');p(s,'4h');p(s,'5h');eq('waits',s.t,-1);G.play(s,['go'],R);eq('points',[s.pp,s.gp,s.ph],[[0,15,0,0],[0,15,0,0],'klar']);
s=S(['3s','Qs','4h','5h'],{to:[90,10,10,10],pp:[0,11,0,0]});['3s','Qs','4h','5h'].forEach(c=>p(s,c));G.play(s,['go'],R);eq('moon',[s.mo,s.to,s.ph],[1,[116,10,36,36],'slut']);
KO.NS=2;T.games('Hearts',G,KO,{games:1200,opt:g=>({n:g%3?4:3,lv:1,gl:g%2?50:100}),rand:15,cap:6000,newpack:1,keep:s=>s.pp.reduce((a,b)=>a+b,0)>26?'points':0});
KO.NS=80;{const t=Date.now();let n=0;s=G.start({n:4,lv:1,gl:50},R);while(s.ph==='spel'){if(s.t>=0)n++;G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R)}console.log('time per card',((Date.now()-t)/n).toFixed(1),'ms')}
KO.NS=16;for(const n of[3,4])T.strength('Hearts '+n,G,{games:200,opt:()=>({n,lv:1,gl:50}),won:T.low,fair:1/n});
T.done('Hearts');

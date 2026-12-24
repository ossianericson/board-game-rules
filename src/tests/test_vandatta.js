// Vändåtta: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_vandatta.js'),G=SP.vandatta,{eq,C}=T,R=T.rng(3);
const S=(h,top,o)=>{const H=h.map(C),dc=C(top),u=KO.flat(H).concat(dc),st=[...Array(52).keys()].filter(c=>!u.includes(c));return Object.assign({ver:1,n:h.length,lv:1,R:1,gv:1,D:h.length-1,to:H.map(()=>0),h:H,dc,st,su:dc[dc.length-1]/13|0,la:H.map(()=>null),kv:H.map(()=>0),dr:0,pa:0,ag:0,w:-1,gp:null,t:0,ph:'spel'},o)};
const p=(s,c,su=-1,l=1)=>G.play(s,['p',C(c),su,l],R);
let s=S(['5s 9h 9s 2d','3c 4c'],'5h');eq('suit',p(s,'9h'),true);eq('turn',[s.t,s.su],[1,1]);
s=S(['5s 9h 9s 2d','3c 4c'],'5h');eq('rank',p(s,'5s'),true);eq('new suit',s.su,0);
s=S(['5s 9h 9s 2d','3c 4c'],'5h');eq('no match',p(s,'2d'),false);eq('second card first',p(s,'9s 9h'),false);eq('several',p(s,'9h 9s'),true);eq('last decides',s.su,0);
s=S(['8s As 2d Ah','3c 4c'],'Ac');eq('8 on ace',p(s,'8s',1),false);eq('ace on ace',p(s,'As'),true);eq('others draw, same turn',[s.h[1].length,s.t],[3,0]);eq('8 on own ace',p(s,'8s',1),false);
s=S(['8s As 5d 2c','3c 4c 8h Ac'],'5h');eq('ace wrong suit',p(s,'As'),false);eq('8 needs a suit',p(s,'8s'),false);eq('8 plays',p(s,'8s',3),true);eq('8 on 8',p(s,'8h',1),false);eq('ace on 8',p(s,'Ac'),false);eq('suit chosen',p(s,'3c'),true);
s=S(['8s','3c 4c'],'5h');eq('not out on 8',p(s,'8s',1),false);s=S(['Ah','3c 4c'],'5h');eq('not out on ace',p(s,'Ah'),false);eq('draws',G.legal(s),[['d']]);G.play(s,['d'],R);
s=S(['9h 9c','8c Ac 4c'],'5h');eq('out with two',p(s,'9h 9c'),true);eq('points',[s.gp,s.w,s.ph],[[0,16],0,'slut']);
s=S(['9h 2c','8c Ac 4c'],'5h');p(s,'9h',-1,0);eq('forgot lappen',s.h[0].length,4);s=S(['9h 2c','8c Ac 4c'],'5h');p(s,'9h');eq('said lappen',s.h[0].length,1);
s=S(['2c','8c Ac 4c'],'5h');eq('no pass before three',G.play(s,['x'],R),false);G.play(s,['d'],R);G.play(s,['d'],R);G.play(s,['d'],R);eq('no fourth card',G.play(s,['d'],R),false);eq('then pass',G.play(s,['x'],R),true);eq('next',s.t,1);
s=S(['2c','3c'],'6c 5h',{st:[]});eq('turn the pile',G.play(s,['d'],R),true);eq('one card came back',[s.h[0].length,s.dc.length,s.st.length],[2,1,0]);
s=S(['2c','3c'],'5h',{st:[]});G.play(s,['x'],R);G.play(s,['x'],R);eq('nobody can move',[s.ph,s.w,s.gp],['slut',-1,[1,1]]);
let ace=0;for(let i=0;i<4000;i++){const z=G.start({n:4,lv:1,r:1},R);if(z.dc[0]%13===7)eq('never starts on 8',1,0);if(z.dc[0]%13===0){ace++;eq('ace at start',z.h.map(h=>h.length),[8,8,8,8])}}eq('aces seen',ace>100,true);
T.games('Vändåtta',G,KO,{games:3000,opt:g=>({n:2+g%4,lv:1,r:1+g%3}),rand:12,cap:4000});
for(const n of[2,3,5])T.strength('Vändåtta '+n,G,{games:1500,opt:()=>({n,lv:1,r:3}),won:T.low,fair:1/n});
T.done('Vändåtta');

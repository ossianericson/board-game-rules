// Gurka: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_tricks.js','t7_roll.js','t7_gurka.js'),G=SP.gurka,{eq,C}=T,R=T.rng(3);
const S=(h,o)=>{const s=G.start(Object.assign({n:h.length,lv:1,gl:30},o),R),H=h.map(C),u=KO.flat(H);s.h=H;s.st=KO.D52.filter(c=>!u.includes(c));s.t=s.ld=0;s.D=h.length-1;s.sq=6-H[0].length;return s},p=(s,c)=>G.play(s,['p',C(c)[0]],R),L=s=>G.lawful(s).slice().sort((a,b)=>a-b),X=t=>C(t).sort((a,b)=>a-b);
let s=G.start({n:4,lv:1,gl:30},R);eq('deal',[s.h.map(h=>h.length),s.st.length],[[6,6,6,6],28]);
s=S(['9s 4c','Ts 3c 9d 3h 8d Ac'.slice(0,17),'Kd 2s']);eq('lead anything',L(s).length,2);p(s,'9s');eq('equal or higher, or the lowest',L(s),X('Ts 3c 9d 3h Ac'));eq('not an 8',p(s,'8d'),false);p(s,'Ac');s.h[2]=C('As 2s Kd');eq('an ace beats an ace',L(s),X('As 2s'));s.ac=1;eq('not with the ace rule',L(s),X('2s'));
s=S(['Ks 4c','5s 6d','9s 8d 3c'],{pv:1});p(s,'Ks');p(s,'5s');eq('only the card before',L(s),X('9s 8d 3c'));s.pv=0;eq('or the highest',L(s),X('3c'));eq('everyone saw that 5 was the lowest',s.lo,[2,5,2]);
s=S(['9s 4c','9d 5c','2d 6c']);p(s,'9s');p(s,'9d');p(s,'2d');eq('trick is full',s.t,-1);G.play(s,['go'],R);eq('last of equal cards leads',s.t,1);p(s,'5c');p(s,'6c');p(s,'4c');G.play(s,['go'],R);eq('six points',[s.gp,s.to,s.ph],[[0,0,6],[0,0,6],'klar']);
s=S(['7s','7d','2d']);p(s,'7s');p(s,'7d');p(s,'2d');G.play(s,['go'],R);eq('both get the points',s.gp,[7,7,0]);
s=S(['Ks','5d','2d']);s.to=[17,3,9];p(s,'Ks');p(s,'5d');p(s,'2d');G.play(s,['go'],R);eq('30 is out',[s.pl,s.ph],[[3,0,0],'klar']);G.play(s,['ny'],R);eq('no cards for the one who is out',[s.h.map(h=>h.length),s.t>0],[[0,6,6],true]);
s=S(['Ks','5d','2d'],{fo:1});s.to=[17,12,9];p(s,'Ks');p(s,'5d');p(s,'2d');G.play(s,['go'],R);eq('the first one out ends it',[s.pl,s.ph],[[3,2,1],'slut']);
s=S(['Ks','Kd','']);s.h[2]=[];s.pl=[0,0,3];s.to=[20,25,31];p(s,'Ks');p(s,'Kd');G.play(s,['go'],R);eq('both out at once: lowest total wins',[s.pl,s.ph],[[1,2,3],'slut']);
KO.NS=12;T.games('Gurka',G,KO,{games:250,opt:g=>({n:3+g%4,lv:1,gl:g%2?30:21,pv:g%3===0?1:0,ac:g%5<2?1:0,fo:g%4===0?1:0}),rand:6,cap:5000,swapEvery:7,keep:s=>{if(s.ph==='spel'&&s.h.some((h,i)=>i!==s.t&&h.some(c=>KO.hi(c)<s.lo[i])&&!s.pl[i]))return 'the lowest card everyone knows about is wrong';if(s.ph==='slut'&&(s.pl.some(x=>!x)||!s.pl.includes(1)))return 'no places';return ''}});
KO.NS=80;{const t=Date.now();let n=0,m=0;for(let g=0;g<4;g++){s=G.start({n:6,lv:1,gl:30},R);while(s.ph!=='slut'){const q=Date.now();n++;G.play(s,s.ph==='klar'?['ny']:s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m)}
KO.NS=30;const won=s=>s.pl.map((x,i)=>x===1?i:-1).filter(i=>i>=0);for(const n of[3,4,6])for(const o of[{},{pv:1,ac:1}])T.strength('Gurka '+n+(o.pv?' with the previous card and aces':''),G,{games:120,opt:()=>Object.assign({n,lv:1,gl:30},o),won,fair:1/n});
T.done('Gurka');

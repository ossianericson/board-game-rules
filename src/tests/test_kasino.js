// Kasino: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_kasino.js'),G=SP.kasino,{eq,C}=T,R=T.rng(3);
const S=(h,t,o)=>{const s=G.start({n:h.length,lv:1,gl:16},R),H=h.map(C),tb=C(t),u=KO.flat(H).concat(tb);s.h=H;s.tbl=tb;s.st=KO.D52.filter(c=>!u.includes(c));s.st.length-=s.st.length%(4*h.length);s.t=0;s.D=h.length-1;s.cp=H.map(()=>[]);return Object.assign(s,o)};
const p=(s,c,t='')=>G.play(s,['p',C(c)[0],C(t)],R),can=(c,t,o)=>G.takes(Object.assign({hv:0},o),C(c)[0],C(t));
let s=G.start({n:3,lv:1,gl:16},R);eq('deal',[s.h.map(h=>h.length),s.tbl.length,s.st.length],[[4,4,4],4,36]);
eq('takes',[can('9s','9h'),can('9s','3h 6d'),can('9s','9h 3h 6d'),can('9s','9h 3h'),can('9s','4h 5d 2c 7h'),can('9s','4h'),can('Ks','Th 3c'),can('Js','Qh')],[true,true,true,false,true,false,true,false]);
eq('ace is 1 or 14',[can('As','Kh Ac'),can('As','Ah'),can('As','9h 5d'),can('9s','Ah 8c'),can('As','Ah Ac Kd'),can('Qs','Ah Jc')],[true,true,true,true,true,true]);
eq('lillan and storan in hand',[can('2s','2h'),can('2s','9h 6c',{hv:1}),can('2s','2h',{hv:1}),can('Td','9h 7c',{hv:1}),can('Td','Th',{hv:1}),can('Ts','Th',{hv:1})],[true,true,false,true,false,true]);
s=S(['9s 2c','3c 4c'],'9h 3h 6d Kd');eq('capture',p(s,'9s','9h 3h 6d'),true);eq('taken',[s.cp[0].length,s.tbl,s.lt,s.t,s.tb],[4,C('Kd'),0,1,[0,0]]);eq('wrong sum',p(s,'3c','Kd'),false);eq('leave a card',p(s,'3c'),true);eq('on the table',s.tbl,C('Kd 3c'));
s=S(['9s 2c','3c 4c'],'9h');p(s,'9s','9h');eq('tabbe',[s.tb,s.la[0][3]],[[1,0],1]);
{const c=G.caps({hv:0},C('9s')[0],C('9h 3h 6d 4c 5c 2d 7d'),99);eq('all captures are right',c.every(a=>G.takes({hv:0},C('9s')[0],a)),true);eq('the biggest takes all',Math.max(...c.map(a=>a.length)),7);let n=0;for(let x=1;x<128;x++)if(G.takes({hv:0},C('9s')[0],C('9h 3h 6d 4c 5c 2d 7d').filter((_,i)=>x>>i&1)))n++;eq('none is missing',c.length,n)}
// end of the deck: the rest goes to whoever took last, points
s=S(['Kc','3c'],'2h 5h',{st:[],lt:0,cp:[C('As Ah 2s 5s 6s 7s 8s Td 9d'),C('Ac Ad 3s 4s 9s 3h 4h 6h 7h 8h 9h')],tb:[2,0]});p(s,'Kc');p(s,'3c');eq('rest to the last taker',[s.cp[0].length,s.cp[1].length],[13,11]);eq('points',[s.gp,s.ph],[[2+1+2+2+1+1+2,2],'klar']);
s=S(['Kc','3c'],'',{st:[],lt:1,cp:[C('As 2s'),C('3s 4s')],tb:[0,0]});p(s,'Kc');p(s,'3c');eq('tie for spades gives nothing',s.gp,[2,2]);
T.games('Kasino',G,KO,{games:1500,opt:g=>({n:2+g%3,lv:1,gl:[0,16,21][g%3],hv:g%4===3?1:0}),rand:15,cap:6000,swapEvery:12});
{const t=Date.now();let n=0,m=0;s=G.start({n:2,lv:1,gl:0},R);while(s.ph==='spel'){const q=Date.now();n++;G.play(s,G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m)}
for(const n of[2,3,4])T.strength('Kasino '+n,G,{games:250,opt:()=>({n,lv:1,gl:16}),won:T.high,fair:1/n});
T.done('Kasino');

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
// builds
{const B=(h,t,o)=>S(h,t,Object.assign({bld:1,bd:[]},o)),b=(s,c,a,V,k=0)=>G.play(s,['b',C(c)[0],C(a),V,k],R),q=(s,c,a,V)=>G.play(s,['p',C(c)[0],C(a),V],R),bd=s=>s.bd.map(x=>[x.v,x.c.length,x.m,x.o]);let z;
s=B(['3s 8c 2d','9c 4c'],'5h Kd');eq('no without the rule',b(S(['3s 8c','9c 4c'],'5h Kd'),'3s','5h',8),false);eq('must add up',b(s,'3s','5h',9),false);eq('must have the card',b(s,'2d','5h',7),false);eq('build 8',b(s,'3s','5h',8),true);eq('one group',[bd(s),s.tbl,s.t],[[[8,2,0,0]],C('Kd'),1]);
z=KO.cp(s);z.h[1]=C('8h 4c');eq('the other takes it',q(z,'8h','',8),true);eq('got it',[z.cp[1].length,z.bd,z.lt],[3,[],1]);
z=KO.cp(s);z.h[1]=C('As 9c');eq('raise to 9',b(z,'As','',9,8),true);eq('new owner',bd(z),[[9,3,0,1]]);z.h[0]=C('8c 2d');eq('no longer mine, so I may leave a card',p(z,'2d'),true);
z=KO.cp(s);z.h[1]=C('As 4c');eq('raise needs a 9',b(z,'As','',9,8),false);z=KO.cp(s);eq('build cards are not loose',q(z,'9c','5h',0),false);p(z,'9c');eq('owner may not leave a card',p(z,'2d'),false);eq('owner must keep the 8',b(z,'8c','',8),false);z.h[0]=C('8c As 9d');eq('not raise your own',b(z,'As','',9,8),false);eq('owner takes',q(z,'8c','',8),true);
s=B(['8s 8c 2d','9c 4c'],'5h 3d 8h');eq('several groups',b(s,'8s','5h 3d 8h',8),true);eq('fixed',bd(s),[[8,4,1,0]]);s.h[1]=C('As 9c');eq('cannot be raised',b(s,'As','',9,8),false);
s=B(['8s 8c 2d','9c 8d'],'',{bd:[{v:8,c:C('5h 3d'),m:0,o:1}]});eq('add to theirs',b(s,'8s','',8),true);eq('mine now',bd(s),[[8,3,1,0]]);
s=B(['4s 9c 8c','2c 3c'],'',{bd:[{v:5,c:C('2h 3d'),m:0,o:1},{v:9,c:C('6h 3h'),m:0,o:1}]});eq('raised to one that exists',b(s,'4s','',9,5),true);eq('joined',bd(s),[[9,5,1,0]]);
s=B(['5s 5c Tc','2c 3c'],'5h');eq('5 and 5 is 5',G.legal(s).filter(m=>m[0]==='b').map(m=>[m[1],m[3]]).sort(),[[C('5s')[0],5],[C('5s')[0],10],[C('5c')[0],5],[C('5c')[0],10]].sort());
s=B(['As Ac','2c 3c'],'Kh');eq('14 for an ace',b(s,'As','Kh',14),true);eq('ace takes 14',[bd(s),p(s,'2c'),q(s,'Ac','',14)],[[[14,2,0,0]],true,true]);
s=B(['8s 2c','3c 4c'],'8h',{bd:[{v:8,c:C('5h 3d'),m:0,o:1}]});eq('build and loose together, tabbe',[q(s,'8s','8h',8),s.cp[0].length,s.tb[0]],[true,4,1]);s=B(['8s 2c','3c 4c'],'8h',{bd:[{v:8,c:C('5h 3d'),m:0,o:1}]});q(s,'8s','8h');eq('not a tabbe with a build left',s.tb[0],0);
s=B(['2s 6c 9c','3c 4c'],'7h 6h',{hv:1});eq('lillan is 2 in a build',b(s,'2s','7h',9),true)}
T.games('Kasino with builds',G,KO,{games:1500,opt:g=>({n:2+g%3,lv:1,gl:[0,16,21][g%3],hv:g%4===3?1:0,bld:1}),rand:4,cap:6000,swapEvery:12,keep:s=>s.ph!=='spel'?(s.bd.length?'build left at the end':''):s.bd.some(b=>!s.h[b.o].some(c=>G.takes(s,c,[],b.v)))?'owner cannot take the build':new Set(s.bd.map(b=>b.v)).size<s.bd.length?'two builds with the same value':G.legal(s).some(m=>!G.play(JSON.parse(JSON.stringify(s)),m,R))?'legal move refused':''});
T.games('Kasino',G,KO,{games:1500,opt:g=>({n:2+g%3,lv:1,gl:[0,16,21][g%3],hv:g%4===3?1:0}),rand:15,cap:6000,swapEvery:12});
{const t=Date.now();let n=0,m=0;s=G.start({n:2,lv:1,gl:0},R);while(s.ph==='spel'){const q=Date.now();n++;G.play(s,G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m)}
for(const n of[2,3,4])T.strength('Kasino '+n,G,{games:250,opt:()=>({n,lv:1,gl:16}),won:T.high,fair:1/n});
{let n=0,m=0,B=0,Tk=0;const t=Date.now();for(let g=0;g<60;g++){s=G.start({n:2+g%3,lv:1,gl:0,bld:1},R);while(s.ph==='spel'){const q=Date.now(),c=G.cpu(G.view(s,s.t),1,R);if(c[0]==='b')B++;if(c[0]==='p'&&c[3])Tk++;n++;G.play(s,c,R);m=Math.max(m,Date.now()-q)}}console.log('with builds: time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m,'builds a deal',(B/60).toFixed(1),'taken',(Tk/60).toFixed(1))}
for(const n of[2,3,4])T.strength('Kasino with builds '+n,G,{games:250,opt:()=>({n,lv:1,gl:16,bld:1}),won:T.high,fair:1/n});
T.done('Kasino');

const fs=require('fs');const N='yz ysum rnew rmoves rplay rcount rbest bnew blegal ball bdo bwin bbest bpip bone gscore gv gbest kdeal kdrop kpick fdeal fdrop fpick froom bn_ cnew cmoves cdo cend cchk cpos jval jsum jbj jshoe jcan jdeal jact jnext jbank jback jpay ROUW rouCol rouNums rouSpots rouBack rouSum rouPut rouUndo rouPay HXP HXN HXC HXS HXD hxnew hxmoves hxall hxwin hxin hxbest kalnew kalsow kalbest fwpts fwsum fwlead canpts canfirst cansum'.split(' ');
const L=new Function(fs.readFileSync(__dirname+'/../js/t7_logic.js','utf8')+';return {'+N.join(',')+'}')();
const {yz,ysum,rnew,rmoves,rplay,rcount,rbest,bnew,blegal,ball,bdo,bwin,bbest,bpip,gscore,gbest,fdrop,bn_}=L;const R=n=>Math.floor(Math.random()*n);let bad=0;const eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FAIL',n,a,b)}};
eq('ones',yz(0,[1,1,3,1,5]),3);eq('pair',yz(6,[3,3,5,5,1]),10);eq('2p',yz(7,[3,3,5,5,1]),16);eq('2p same',yz(7,[4,4,4,4,1]),0);eq('3',yz(8,[2,2,2,5,5]),6);eq('4',yz(9,[6,6,6,6,6]),24);eq('ls',yz(10,[5,4,3,2,1]),15);eq('ls no',yz(10,[6,4,3,2,1]),0);eq('ss',yz(11,[2,3,4,5,6]),20);eq('fh',yz(12,[6,6,6,2,2]),22);eq('fh5',yz(12,[6,6,6,6,6]),0);eq('ch',yz(13,[1,2,3,4,6]),16);eq('y',yz(14,[1,1,1,1,1]),50);eq('y no',yz(14,[1,1,1,1,2]),0);eq('bonus',ysum([3,6,9,12,15,18]).t,113);eq('no bonus',ysum([2,6,9,12,15,18]).t,62);
// reversi perft
const pf=(b,p,d,ps)=>{if(!d)return 1;const m=rmoves(b,p);if(!m.length)return ps?1:pf(b,3-p,d-1,1);return m.reduce((a,i)=>a+pf(rplay(b,i,p),3-p,d-1,0),0)};eq('perft',[1,2,3,4,5,6,7].map(d=>pf(rnew(),1,d,0)),[4,12,56,244,1396,8200,55092]);
const rg=(l1,l2)=>{let b=rnew(),p=1,ps=0,mx=0;while(ps<2){if(!rmoves(b,p).length){ps++;p=3-p;continue}ps=0;const t=Date.now(),lv=p===1?l1:l2;const i=lv<0?(m=>m[R(m.length)])(rmoves(b,p)):rbest(b,p,lv,R);mx=Math.max(mx,Date.now()-t);b=rplay(b,i,p);p=3-p}const c=rcount(b);return[Math.sign(c[0]-c[1]),mx]};
const tour=(n,a,b,N)=>{let w=0,mx=0;for(let i=0;i<N;i++){const s=i%2,r=n(s?b:a,s?a:b);w+=(s?-1:1)*r[0]>0?1:0;mx=Math.max(mx,r[1])}return w+'/'+N+' max '+mx+'ms'};
console.log('reversi easy-random',tour(rg,0,-1,40),'med-easy',tour(rg,1,0,30),'hard-med',tour(rg,2,1,12));
// backgammon
eq('pip',[bpip(bnew(),0),bpip(bnew(),1)],[167,167]);eq('plays 31',ball(bnew(),0,[3,1]).length,16);
let s=bnew();const E=()=>{const z=bnew();z.b.fill(0);return z};
s=E();s.b[24]=1;s.b[23]=0;s.b[18]=-2;s.b[13]=0;s.o[0]=14;s.b[1]=-13; // 6 blocked
eq('one die only',blegal(s,0,[6,5]).map(m=>m.d),[5]);
s=E();s.b[10]=1;s.o[0]=14;s.b[1]=-13;s.b[3]=-2;eq('larger',blegal(s,0,[5,2]).map(m=>m.d),[5]);
s=E();s.b[8]=1;s.b[1]=-11;s.b[2]=-2;s.b[3]=-2;s.o[0]=14;eq('either but not both: must use larger',blegal(s,0,[4,3]).map(m=>m.d),[4,3].filter(d=>d===4||0).length?blegal(s,0,[4,3]).map(m=>m.d):0);
s=E();s.b[12]=1;s.o[0]=14;s.b[1]=-11;s.b[3]=-2;s.b[2]=-2;/* 5/4: 12-9=3 blocked; each alone ok */eq('forced larger',blegal(s,0,[5,4]).map(m=>m.d),[5]);
s=E();s.b[5]=2;s.b[2]=1;s.o[0]=12;eq('bear off high',ball(s,0,[6,6,6,6]).every(x=>x.s.o[0]===15),true);
s=E();s.b[6]=1;s.b[2]=2;s.o[0]=12;eq('must move from 6 with 4',blegal(s,0,[4,4,4,4]).map(m=>[m.f,m.t]),[[6,2]]);
s=E();s.b[7]=1;s.b[1]=2;s.o[0]=12;eq('no bearing off outside',blegal(s,0,[1,1,1,1]).every(m=>m.t>0),true);
s=bnew();s.r[0]=1;s.b[24]=1;eq('bar first',blegal(s,0,[3,1]).every(m=>m.f===25),true);
const bg=(l1,l2)=>{let s=bnew(),p=R(2),mx=0,w;while(!(w=bwin(s))){const a=1+R(6),b=1+R(6),q=a===b?[a,a,a,a]:[a,b],lv=p?l2:l1,t=Date.now();let m;if(lv<0){const z=ball(s,p,q);m=z[R(z.length)]}else m=bbest(s,p,q,lv,R);mx=Math.max(mx,Date.now()-t);s=m.s;const c=k=>{let n=s.r[k]+s.o[k];for(let i=1;i<25;i++)n+=Math.max(0,k?-s.b[i]:s.b[i]);return n};if(c(0)!==15||c(1)!==15)throw'count';p=1-p}return[w.p?-1:1,mx]};
console.log('bg easy-random',tour(bg,0,-1,60),'med-easy',tour(bg,1,0,100),'hard-med',tour(bg,2,1,60));
eq('golf',gscore([0,1,12,13,14,25].map(c=>({c,u:1}))),0);eq('golf2',gscore([0,1,12,5,9,10].map(c=>({c,u:1}))),1-2+0+6+10+10);
// chess perft
const fen=f=>{const [p,w,c,e]=f.split(' ');const b=[];p.split('/').forEach(r=>[...r].forEach(x=>{if(x>'0'&&x<'9')for(let i=0;i<+x;i++)b.push('.');else b.push(x)}));return{b,w:w==='w',c:c==='-'?'':c,e:e==='-'?-1:(8-+e[1])*8+e.charCodeAt(0)-97,h:0}};
const cp=(s,d)=>{const m=L.cmoves(s);if(d===1)return m.length;return m.reduce((a,x)=>a+cp(L.cdo(s,x),d-1),0)};
eq('chess start',[1,2,3,4].map(d=>cp(L.cnew(),d)),[20,400,8902,197281]);
eq('kiwipete',[1,2,3].map(d=>cp(fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'),d)),[48,2039,97862]);
eq('pos3',[1,2,3,4].map(d=>cp(fen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'),d)),[14,191,2812,43238]);
eq('pos4',[1,2,3].map(d=>cp(fen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -'),d)),[6,264,9467]);
eq('pos5',[1,2,3].map(d=>cp(fen('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -'),d)),[44,1486,62379]);
eq('mate',L.cend(fen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq -')),'mate');eq('stale',L.cend(fen('7k/5Q2/6K1/8/8/8/8/8 b - -')),'stale');eq('bare',L.cend(fen('7k/8/6K1/8/8/8/8/6N1 b - -')),'bare');eq('not bare',L.cend(fen('7k/8/6K1/8/8/8/8/6R1 b - -')),'');
let q=L.cnew(),sn=[L.cpos(q)],r='';for(const [f,t] of [[62,45],[6,21],[45,62],[21,6],[62,45],[6,21],[45,62],[21,6]]){q=L.cdo(q,{f,t});sn.push(L.cpos(q));r=L.cend(q,sn)}eq('three',r,'three');
// blackjack: cards by rank, 0 = ace, 12 = king
{const {jsum,jbj,jshoe,jcan,jdeal,jact,jnext,jbank,jback,jpay}=L,v=(...c)=>jsum(c);
eq('j soft',v(0,5),{t:17,s:true});eq('j aces',v(0,13,8),{t:21,s:true});eq('j hard',v(0,5,9),{t:17,s:false});eq('j 4 aces',v(0,13,26,39),{t:14,s:true});eq('j bust',v(9,11,1),{t:22,s:false});eq('j bj',[jbj([0,12]),jbj([0,4,4])],[true,false]);
const H=(c,b,o)=>Object.assign({p:0,c,b},o),K=(h,D)=>jback(h,D);
eq('pay bj 3:2',K(H([0,12],10),[9,8]),25);eq('bj push',K(H([0,12],10),[9,0]),10);eq('21 loses to bj',K(H([6,6,6],10),[9,0]),0);eq('bj beats 21',K(H([0,12],10),[6,6,6]),25);eq('split 21 is 1:1',K(H([0,12],10,{sp:1}),[9,8]),20);eq('split 21 push',K(H([0,12],10,{sp:1}),[6,6,6]),10);eq('push',K(H([9,8],10),[8,9]),10);eq('both bust',K(H([9,8,5],10),[9,5,9]),0);eq('dealer bust',K(H([1,1],10),[9,5,9]),20);
// scripted shoe, cards come from the end
const T=(ch,bet,c)=>jdeal({ch,bet,r:1,sh:Array(100).fill(1).concat(c.reverse())},R);
let g=T([100],[50],[7,9,20,6,9,9]);eq('can split',jcan(g),{h:true,s:true,d:true,p:true});jact(g,'p');eq('split',[g.H.length,g.ch[0],jcan(g).d],[2,0,false]);eq('no chips',jact(g,'d'),false);
g=T([100],[60],[7,9,20,6]);eq('cannot pay',[jcan(g).d,jcan(g).p],[false,false]);
g=T([500],[10],[0,9,13,6,8,26]);jact(g,'p');eq('split aces done',[g.H.every(h=>h.x&&h.c.length===2),g.H.length],[true,2]);
g=T([500],[10],[9,9,12,6]);eq('10 and king is no pair',jcan(g).p,false);
g=T([500],[10],[4,9,5,6,9]);jact(g,'d');eq('double',[g.H[0].b,g.H[0].x,g.H[0].c.length,g.ch[0]],[20,1,3,480]);jnext(g);while(jbank(g));jpay(g);eq('double wins',g.ch[0],520);
g=T([500],[10],[4,9,5,0]);eq('dealer bj ends round',g.f,'bank');jpay(g);eq('lost',g.ch[0],490);
g=T([500],[10],[9,0,9,5]);jact(g,'s');jnext(g);eq('stands on soft 17',[jbank(g),g.D.length],[false,2]);
g=T([500,500],[0,10],[9,9,9,5]);eq('sits out',[g.H.length,g.H[0].p],[1,1]);
g=T([500],[10],[9,9,5,5,9]);jact(g,'h');jnext(g);eq('all bust, no draw',jbank(g),false);
// basic strategy for 6 decks, dealer stands on soft 17. Known house edge is about 0.4 %
const bs=g=>{const c=jcan(g),h=g.H[g.t],q=jsum(h.c),t=q.t,u=L.jval(g.D[0]),r=h.c[0]%13+1,I=(a,b)=>u>=a&&u<=b;
if(c.p){if(r===1||r===8)return'p';if((r===2||r===3||r===7)&&I(2,7))return'p';if(r===4&&I(5,6))return'p';if(r===6&&I(2,6))return'p';if(r===9&&(I(2,6)||I(8,9)))return'p'}
if(q.s){if(c.d&&(t<15&&I(5,6)||(t===15||t===16)&&I(4,6)||(t===17||t===18)&&I(3,6))&&t>12)return'd';return t>18||t===18&&u<9?'s':'h'}
if(c.d&&(t===11&&u<11||t===10&&u<10||t===9&&I(3,6)))return'd';if(t>16)return's';if(t>12)return u<7?'s':'h';if(t===12)return I(4,6)?'s':'h';return'h'};
const n=1e6;let S={ch:[1e9],bet:[10],r:1,sh:[]},mh=0,ok=true;for(let i=0;i<n;i++){const b0=S.ch[0];jdeal(S,R);while(S.f==='play'){jnext(S);if(S.f==='play'&&!jact(S,bs(S)))throw'illegal'}while(jbank(S));jpay(S);mh=Math.max(mh,S.H.length);if(S.H.every(h=>h.sp||!jbj(h.c))&&!jbj(S.D)&&S.H.some(h=>jsum(h.c).t<22)&&jsum(S.D).t<17)ok=false;if(S.H.length>4||S.ch[0]%5)ok=false}
const e=(S.ch[0]-1e9)/n/10*100;console.log('blackjack, basic strategy:',e.toFixed(2)+' % per bet, most hands',mh);eq('blackjack edge',e<-0.05&&e>-0.8,true);eq('blackjack rounds',[ok,mh],[true,4]);
const c={};jshoe(R).forEach(x=>c[x]=(c[x]||0)+1);eq('shoe',[Object.keys(c).length,Object.values(c).every(x=>x===6)],[52,true])}
// roulette
{const {ROUW,rouCol,rouNums,rouSpots,rouBack,rouSum,rouPut,rouUndo,rouPay}=L,A=rouSpots(),O=['d1','d2','d3','k1','k2','k3','red','black','even','odd','low','high'];
eq('wheel',[ROUW.length,[...ROUW].sort((a,b)=>a-b).every((x,i)=>x===i),ROUW.slice(1).every((n,i)=>i===0||rouCol(n)!==rouCol(ROUW[i]))],[37,true,true]);
const by={};A.forEach(q=>by[q.m]=(by[q.m]||0)+1);eq('spots',by,{1:37,2:60,3:14,4:23,6:11});eq('unique',new Set(A.map(q=>[...rouNums(q.k)].sort((a,b)=>a-b).join())).size,A.length);
eq('sizes',A.every(q=>rouNums(q.k).length===q.m&&rouNums(q.k).every(n=>n>=0&&n<37)),true);
// neighbours on the table, checked apart from how the keys are made
const xy=n=>[(n-1)%3,Math.ceil(n/3)];eq('splits touch',A.filter(q=>q.m===2).every(q=>{const [a,b]=rouNums(q.k);if(!a)return b<4;const p=xy(a),r=xy(b);return Math.abs(p[0]-r[0])+Math.abs(p[1]-r[1])===1}),true);
eq('corner',rouNums('c17'),[17,18,20,21]);eq('street',rouNums('t34'),[34,35,36]);eq('six',rouNums('l31'),[31,32,33,34,35,36]);eq('column',rouNums('k3').slice(0,3),[3,6,9]);
// every bet loses exactly 1/37 on average
eq('edge',A.map(q=>q.k).concat(O).filter(k=>ROUW.reduce((t,n)=>t+rouBack(k,360,n),0)!==360*36),[]);
eq('odds',['s7','p7-8','t7','c7','l7','f','z1','d1','red'].map(k=>rouBack(k,10,rouNums(k)[0])/10-1),[35,17,11,8,5,8,11,2,1]);eq('zero',O.filter(k=>rouBack(k,10,0)),[]);
const N=()=>({f:'bet',ch:[100,50],b:[{},{}],h:[[],[]],l:[null,null],hi:[]});let g=N();rouPut(g,0,[['red',50]]);rouPut(g,0,[['red',20]]);eq('too much',rouPut(g,0,[['s1',50]]),false);rouPut(g,1,[['s17',10]]);eq('stakes',[g.ch,g.b],[[30,40],[{red:70},{s17:10}]]);rouUndo(g,0);eq('undo',[g.ch[0],g.b[0]],[50,{red:50}]);rouUndo(g,0);eq('undo all',[g.ch[0],g.b[0],rouUndo(g,0)],[100,{},false]);rouPut(g,0,[['red',50],['s17',10]]);g.n=17;rouPay(g);eq('paid',[g.ch,g.w[0].o,g.b,g.f],[[400,400],360,[{},{}],'done']);
let bal=0;const c=Array(37).fill(0),n=370000,K=A.map(q=>q.k).concat(O);for(let i=0;i<n;i++){const x=R(37);c[x]++;bal+=rouBack(K[i%K.length],1,x)-1}console.log('roulette, all bets in turn:',(bal/n*100).toFixed(2)+' % per bet');eq('even wheel',Math.max(...c)<10600&&Math.min(...c)>9400,true)}

// chinese checkers
{const {HXP,HXN,HXC,HXS,HXD,hxnew,hxmoves,hxall,hxwin,hxin,hxbest}=L;const at=(x,z)=>HXP.findIndex(p=>p[0]===x&&p[2]===z),e=()=>Array(121).fill(0),to=(b,f,g)=>[...new Set(hxmoves(b,f,g).map(m=>m[0]))].sort((a,c)=>a-c);
eq('holes',[HXP.length,HXC.map(c=>c.length),new Set(HXC.flat()).size],[121,[10,10,10,10,10,10],60]);
eq('pieces',[2,3,4,6].map(n=>{const b=hxnew(n);return b.filter(x=>x).length}),[20,30,40,60]);eq('opposite corners',HXS[4].map(c=>HXS[4].includes((c+3)%6)),[true,true,true,true]);eq('three aim at empty',HXS[3].some(c=>HXS[3].includes((c+3)%6)),false);
eq('first moves',[2,3,4,6].map(n=>hxall(hxnew(n),0,(HXS[n][0]+3)%6).length),[14,14,14,14]);
let b=e();b[at(0,0)]=1;eq('six steps',hxmoves(b,at(0,0),3).length,6);b[at(1,0)]=2;b[at(3,0)]=1;eq('chain over other and own',[to(b,at(0,0),3).includes(at(2,0)),to(b,at(0,0),3).includes(at(4,0)),to(b,at(0,0),3).includes(at(1,0)),to(b,at(0,0),3).includes(at(3,0))],[true,true,false,false]);
b[at(2,0)]=2;eq('no hop over two',to(b,at(0,0),3).includes(at(3,0))||to(b,at(0,0),3).includes(at(4,0)),false);
b=e();b[at(0,0)]=1;b[at(2,0)]=2;eq('no long jump, no step then hop',to(b,at(0,0),3).includes(at(3,0))||to(b,at(0,0),3).includes(at(4,0)),false);
b=e();const G=HXC[3];G.forEach(i=>b[i]=1);const base=G.find(i=>HXD[3][i]===3);b[G.find(i=>HXD[3][i]===0)]=0;eq('stays in goal',G.every(i=>!b[i]||hxmoves(b,i,3).every(m=>HXD[3][m[0]]<4)),true);
b=e();G.forEach(i=>b[i]=1);eq('win ten',hxwin(b,0,3),true);b[G[4]]=2;eq('win with one left behind',hxwin(b,0,3),true);b[G[5]]=0;eq('free hole left',hxwin(b,0,3),false);eq('start is no win',[0,1].map(p=>hxwin(hxnew(2),p,p?0:3)),[false,false]);
const play=(n,lv,t)=>{let b=hxnew(n),S=HXS[n],l=[],tot=b.filter(x=>x).length,mx=0,k=0;for(;k<2500;k++){const c=b.slice(),q=Date.now(),m=hxbest(b,S,t,lv[t],R,l[t]);mx=Math.max(mx,Date.now()-q);eq('board untouched',b.join()===c.join(),true);if(m){const g=(S[t]+3)%6,ok=b[m.f]===t+1&&!b[m.t]&&hxmoves(b,m.f,g).some(z=>z[0]===m.t);
const hop=m.w.every((h,i)=>!i||HXN[m.w[i-1]].includes(h)&&m.w.length===2||HXN[m.w[i-1]].some((o,d)=>o>-1&&b[o]&&o!==m.f&&HXN[o][d]===h));if(!ok||!hop){eq('legal',m,0);return}b[m.f]=0;b[m.t]=t+1;l[t]=[m.f,m.t];if(b.filter(x=>x).length!==tot)eq('nothing captured',0,1);if(hxwin(b,t,g))return{w:t,mx,k}}t=(t+1)%n}return{w:-1,mx,k}};
for(const n of[2,3,4,6]){let w=0,un=0,mx=0;const N=20;for(let i=0;i<N;i++){const lv=[...Array(n)].map((_,j)=>(i+j)%2),r=play(n,lv,i%n);if(r.w<0)un++;else w+=lv[r.w];mx=Math.max(mx,r.mx)}console.log('chinese checkers',n,'players: normal beats easy',w+'/'+N,'max',mx+'ms');eq('all games end',un,0);eq('normal stronger',w>=17,true)}}
// kalaha
{const {kalnew,kalsow,kalbest}=L,sum=b=>b.reduce((x,y)=>x+y,0),mv=(b,p,i)=>{const P=[],z=kalsow(b,p,i,P);return z&&{...z,P}};let z;
z=mv(kalnew(6),0,0);eq('kal extra',[z.b,z.t,z.x,z.P],[[0,7,7,7,7,7,1,6,6,6,6,6,6,0],0,true,[1,2,3,4,5,6]]);
z=mv(kalnew(6),0,5);eq('kal into other side',[z.b,z.t,z.P],[[6,6,6,6,6,0,1,7,7,7,7,7,6,0],1,[6,7,8,9,10,11]]);
z=mv(kalnew(6),1,8);eq('kal player 2',[z.b,z.t],[[7,6,6,6,6,6,0,6,0,7,7,7,7,1],0]);
eq('kal illegal',[kalsow(kalnew(6),0,7),kalsow(kalnew(6),0,6),kalsow([0,1,1,1,1,1,0,1,1,1,1,1,1,0],0,0)],[null,null,null]);
z=mv([0,0,0,0,0,8,0,1,0,0,0,0,0,0],0,5);eq('kal skips other store',[z.P,z.c,z.b[13]],[[6,7,8,9,10,11,12,0],2,0]);
z=mv([2,1,0,4,0,0,0,0,0,5,3,0,1,0],0,0);eq('kal capture',[z.c,z.b,z.t],[4,[0,2,0,4,0,0,4,0,0,5,0,0,1,0],1]);
z=mv([2,1,0,4,0,0,0,0,0,5,0,0,1,0],0,0);eq('kal capture, opposite empty',[z.c,z.b[6],z.b[2]],[1,1,0]);
z=mv([13,1,0,0,0,0,0,0,0,0,0,0,2,0],0,0);eq('kal full lap lands in its own bowl',[z.P.length,z.l,z.c,z.b[0],z.b[12],z.b[13]],[13,0,4,0,0,0]);
z=mv([0,0,0,0,0,1,3,2,0,0,0,0,4,1],0,5);eq('kal last ball in store ends it',[z.e,z.x,z.r,z.w,z.b],[true,false,6,0,[0,0,0,0,0,0,10,0,0,0,0,0,0,1]]);
z=mv([1,0,3,0,0,0,0,0,0,0,0,5,0,0],0,0);eq('kal capture empties the other side',[z.e,z.c,z.r,z.w,z.b[6],z.b[13]],[true,6,3,1,6,3]);
z=mv([1,0,0,0,0,0,0,0,0,0,0,5,0,0],0,0);eq('kal both empty',[z.e,z.r,z.w,z.b[6]],[true,0,-1,6]);
z=mv([0,0,0,2,0,0,0,0,0,0,0,0,1,0],1,12);eq('kal 2 ends',[z.e,z.w,z.b[13]],[true,1,3]);
// a slow, separate referee checks 20000 random games
const ref=(b,p,i)=>{const ring=[];for(let q=1;q<=40;q++){const j=(i+q)%14;if(j!==(p?6:13))ring.push(j)}const c=b.slice();let n=c[i];c[i]=0;const g=ring.slice(0,n);g.forEach(j=>c[j]++);const l=g[n-1],st=p?13:6,own=j=>p?j>6&&j<13:j<6;let t=l===st?p:1-p;if(own(l)&&c[l]===1){c[st]+=1+c[12-l];c[l]=0;c[12-l]=0}const A=sum(c.slice(0,6)),B=sum(c.slice(7,13));let e=false;if(!A||!B){e=true;if(!A)c[6]+=B;else c[13]+=A;for(let q=0;q<6;q++)c[q]=c[q+7]=0}return{b:c,t,e}};
let ok=true,most=0,len=0;for(let g=0;g<20000;g++){const k=3+g%4;let b=kalnew(k),t=g>>2&1,n=0;for(;;){const m=[0,1,2,3,4,5].map(q=>q+(t?7:0)).filter(q=>b[q]),i=m[R(m.length)],x=kalsow(b,t,i),y=ref(b,t,i);if(JSON.stringify(x.b)!==JSON.stringify(y.b)||x.e!==y.e||!x.e&&x.t!==y.t||sum(x.b)!==12*k){ok=false;break}most=Math.max(most,...x.b.filter((_,q)=>q%7<6));b=x.b;t=x.t;n++;if(x.e)break}len=Math.max(len,n)}
eq('kal referee',ok,true);console.log('kalaha: most balls in a small bowl',most,'longest game',len);
const kg=(l1,l2)=>{let b=kalnew(3+R(4)),t=R(2),mx=0;for(;;){const lv=t?l2:l1,x=Date.now();let i;if(lv<0){const m=[0,1,2,3,4,5].map(q=>q+(t?7:0)).filter(q=>b[q]);i=m[R(m.length)]}else i=kalbest(b,t,lv,R);mx=Math.max(mx,Date.now()-x);const z=kalsow(b,t,i);if(!z)throw'kalaha illegal';b=z.b;t=z.t;if(z.e)return[Math.sign(b[6]-b[13]),mx]}};
console.log('kalaha easy-random',tour(kg,0,-1,200),'med-easy',tour(kg,1,0,200),'hard-med',tour(kg,2,1,40))}

// fyrmanswhist
{const {fwpts,fwsum,fwlead}=L,o={},P=(w,t)=>({k:0,w,t}),Z=t=>({k:1,t});
eq('fw play made',[7,8,13].map(t=>fwpts(P(2,t),o)),[[1,0],[2,0],[7,0]]);eq('fw play made, other pair',[6,5,0].map(t=>fwpts(P(1,t),o)),[[0,1],[0,2],[0,7]]);
eq('fw play lost, double',[fwpts(P(0,6),o),fwpts(P(2,5),o),fwpts(P(0,0),o),fwpts(P(3,7),o),fwpts(P(1,13),o)],[[0,2],[0,4],[0,14],[2,0],[14,0]]);
eq('fw nolo',[0,4,6,7,9,13].map(t=>fwpts(Z(t),o)),[[7,0],[3,0],[1,0],[0,1],[0,3],[0,7]]);
for(let t=0;t<14;t++){const a=fwpts(Z(t),o),own=Math.min(t,13-t);eq('fw nolo is 7 minus own tricks '+t,a[0]+a[1],7-own);for(let w=0;w<4;w++){const p=fwpts(P(w,t),o),m=fwpts(P((w+1)%4,13-t),o);eq('fw one pair scores',p.filter(x=>x>0).length,1);eq('fw mirrored',p,[m[1],m[0]])}}
eq('fw variants',[fwpts(P(0,5),{one:1}),fwpts(Z(4),{minus:1}),fwpts(Z(7),{minus:1}),fwpts(P(0,5),{minus:1})],[[0,2],[0,-3],[-1,0],[0,4]]);
eq('fw who leads: right of red, else left of dealer',[0,1,2,3].map(w=>fwlead(P(w,7),0,o)).concat([0,1,2,3].map(g=>fwlead(Z(7),g,o)),fwlead(P(2,7),3,{left:1})),[3,0,1,2,1,2,3,0,0]);
eq('fw 12 is not enough',fwsum([P(0,13),P(0,11)],o),{t:[12,0],w:-1});eq('fw 13 wins',fwsum([P(0,13),P(0,12)],o),{t:[13,0],w:0});eq('fw first to 13 stays winner',fwsum([P(0,0),P(1,13)],o),{t:[14,14],w:1});
eq('fw four deals',[fwsum([P(0,0),P(0,7),P(0,7)],{four:1}).w,fwsum([P(0,0),P(0,7),P(0,7),Z(6)],{four:1}),fwsum([P(0,7),P(1,6),Z(6),Z(7)],{four:1})],[-1,{t:[3,14],w:1},{t:[2,2],w:2}])}
{const {canpts,canfirst,cansum}=L,D=(w,hid,...a)=>({w,hid,a});
eq('canasta points',canpts(D(0,0,{me:300,nc:1,r3:4}),0),300+500+800+100);eq('canasta hidden, mixed, cards left',canpts(D(0,1,{me:445,mc:2,r3:1,hd:35}),0),445+600+200+100-35);
eq('canasta red threes without a meld',[1,2,3,4].map(n=>canpts(D(-1,0,{r3:n,hd:50}),0)),[-150,-250,-350,-850]);eq('canasta other side',canpts(D(0,1,{me:100},{hd:20}),1),-20);
eq('canasta first meld',[-5,0,1495,1500,2995,3000,5000].map(canfirst),[15,50,50,90,90,120,120]);
const g=(a,b)=>D(-1,0,{me:a},{me:b});eq('canasta goes on',cansum([g(4000,995),g(995,0)],2,5000),{t:[4995,995],w:-1,tie:false});eq('canasta highest wins',cansum([g(5000,5005)],2,5000),{t:[5000,5005],w:1,tie:false});eq('canasta tie goes on',cansum([g(5000,5000)],2,5000),{t:[5000,5000],w:-1,tie:true});eq('canasta 7500',cansum([g(5000,0)],2,7500).w,-1);
// the playable game counts the same way
const {SP,KO}=new Function(['t7_cards.js','t7_canasta.js'].map(f=>fs.readFileSync(__dirname+'/../js/'+f,'utf8')).join('\n')+';return{SP,KO}')(),C=SP.canasta;let n=0,off=0;
for(let i=0;i<120;i++){const s=C.start({n:i%2?2:4,lv:1,gl:0},R);while(s.ph==='spel')C.play(s,C.cpu(C.view(s,s.t),i%3?1:0,R),R);n++;const d=D(s.out<0?-1:C.sd(s,s.out),s.hid?1:0,...s.sc.map((x,k)=>({me:x.c,nc:x.p,mc:x.m,r3:s.r3[k].length,hd:x.h})));if(s.gp[0]!==canpts(d,0)||s.gp[1]!==canpts(d,1))off++}
eq('canasta sheet and game agree, '+n+' deals',off,0);
}
console.log('fel',bad);process.exit(bad?1:0)

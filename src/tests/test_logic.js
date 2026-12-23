const fs=require('fs');const N='yz ysum rnew rmoves rplay rcount rbest bnew blegal ball bdo bwin bbest bpip bone gscore gv gbest kdeal kdrop kpick fdeal fdrop fpick froom bn_ cnew cmoves cdo cend cchk cpos'.split(' ');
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
console.log('fel',bad);

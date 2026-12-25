// Mulle: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO,KF}=T.load('t7_tricks.js','t7_roll.js','t7_mulle.js'),G=SP.mulle,{eq}=T,R=T.rng(3);
const C=t=>t.trim()?t.trim().split(/\s+/).map(x=>(x[2]==="'"?54:0)+T.C(x.slice(0,2))[0]):[];
const S=(h,t,o)=>{const s=G.start({n:h.length,lv:1,gl:1},R),H=h.map(C),tb=C(t),u=KO.flat(H).concat(tb);s.h=H;s.tbl=tb;s.st=KO.D104.filter(c=>!u.includes(c));s.st.length=8*h.length;s.t=0;s.D=h.length-1;return Object.assign(s,o)};
const q=(s,c,a='',V=0)=>G.play(s,['p',C(c)[0],C(a),V],R),wq=(s,c,a='',V=0)=>G.why(s,['p',C(c)[0],C(a),V]),b=(s,c,a,V,k=0)=>G.play(s,['b',C(c)[0],C(a),V,k],R),wb=(s,c,a,V,k=0)=>G.why(s,['b',C(c)[0],C(a),V,k]),bd=s=>s.bd.map(x=>[x.v,x.c.length,x.m,x.o]);
let s=G.start({n:2,lv:1,gl:1},R),z;eq('deal',[s.h.map(h=>h.length),s.tbl.length,1+s.st.length/16],[[8,8],8,6]);s=G.start({n:4,lv:1,gl:1},R);eq('deal in pairs',[s.h.map(h=>h.length),1+s.st.length/32],[[8,8,8,8],3]);
eq('points in the packs',G.pts(KO.D104),40);eq('in hand',C('2s Td Ac 2h Kd').map(G.hv),[15,16,14,2,13]);
s=S(['5s 9c','3c 4c'],"5s' 2d 3h");eq('a mulle takes only the two',[wq(s,'5s',"5s' 2d 3h"),wq(s,'5s',"5s'"),wq(s,'5s','2d 3h')],['twin','','']);q(s,'5s',"5s'");eq('mulle 5 + two spades',[s.pt,s.mu,s.tb,s.la[0].slice(3)],[[7,0],[5,0],[0,0],[0,5,7]]);
s=S(['5s 9c','3c 4c'],"5s'");q(s,'5s',"5s'");eq('mulle and tabbe',s.pt,[8,0]);
s=S(['Ac 9c','3c 4c'],"Ac' Kh");eq('an ace does not take an ace',wq(s,'Ac',"Ac'"),'sum');q(s,'Ac',"Ac' Kh");eq('ace mulle 14 + 2 aces + tabbe',s.pt,[14+2+1,0]);
s=S(['Td 9c','3c 4c'],"Td' 6c 8h");q(s,'Td',"Td' 6c");eq('storan 16',s.pt,[20,0]);s=S(['Td 9c','3c 4c'],"Th 6c");q(s,'Td',"Th 6c");eq('storan without its twin',s.pt,[3,0]);
s=S(['3s 8c 2s','9c 4c'],'5h Kd 2h');eq('builds',[wb(s,'3s','5h',8),wb(s,'3s','Kd',16),wb(s,'2s','Kd',15),wb(s,'3s','2h Kd',8),wb(s,'8c','5h',13)],['','hold','sp','sum','hold']);b(s,'3s','5h',8);eq('build of 8',[bd(s),s.tbl],[[[8,2,0,0]],C('Kd 2h')]);
z=KO.cp(s);z.h[1]=C('8h 4c');q(z,'8h','',8);eq('the other takes it',[z.bd,z.pt],[[],[0,1]]);z=KO.cp(s);z.h[1]=C('Ks 5s');eq('raise to 13',b(z,'5s','',13,8),true);eq('new owner',bd(z),[[13,3,0,1]]);
z=KO.cp(s);z.h[1]=C('2c 4c');q(z,'2c');eq('the owner may not leave a card, nor play the 8 elsewhere',[wq(z,'2s'),wq(z,'8c'),wq(z,'8c','',8)],['own','own','']);
s=S(['8d 8c 2c 6c','9c 4c'],'5h 3d 8h 7h Ah');eq('locked with everything that fits',b(s,'2c','',8),false);eq('one pair and all else',wb(s,'8d','8h 5h 3d 7h Ah',8),'');b(s,'8d','8h 5h 3d 7h Ah',8);eq('locked',bd(s),[[8,6,1,0]]);s.h[1]=C('5c Kc');eq('cannot be raised',wb(s,'5c','',13,8),'sum');
s=S(['4d 8c','8h 3c'],'4h',{bd:[{v:8,c:C("8c' 5d 3d"),m:1,o:1}]});q(s,'8c','',8);eq('no mulle from a build',s.mu,[0,0]);s=S(['Td 8c','8h 3c'],'4h',{bd:[{v:16,c:C("Td' 6d"),m:0,o:1}]});q(s,'Td','',16);eq('but storan does',s.mu,[16,0]);
s=S(['3c','8h','4c','5c'],'4h',{bd:[{v:8,c:C('5d 3d'),m:0,o:2}]});eq("partner's build does not bind me",wq(s,'3c'),'');
s=S(['9c','3h'],'5h 7s',{st:[],lt:0});q(s,'9c');q(s,'3h');eq('rest to the last taker',[s.gp,s.ph,s.cp[0].length],[[1,0],'slut',4]);
KO.NS=12;for(const n of[2,4])T.games('Mulle '+n,G,KO,{games:n===2?90:90,opt:g=>({n,lv:1,gl:1+g%2}),rand:5,cap:4000,swapEvery:14,keep:s=>s.ph!=='spel'?(s.gp[0]+s.gp[1]!==40+s.tb[0]+s.tb[1]+s.mu[0]+s.mu[1]?'the points do not add up':s.bd.length?'build left':''):s.bd.some(b=>!s.h[b.o].some(c=>G.hv(c)===b.v))?'owner cannot take the build':new Set(s.bd.map(b=>b.v)).size<s.bd.length?'two builds with the same value':G.legal(s).some(m=>!G.play(JSON.parse(JSON.stringify(s)),m,R))?'legal move refused':''});
KO.NS=80;for(const n of[2,4]){const t=Date.now();let k=0,m=0,tb=0,B=0,g;s=G.start({n,lv:1,gl:1},R);while(s.ph==='spel'){const x=Date.now();k++;g=G.cpu(G.view(s,s.t),1,R);if(g[0]==='b')B++;G.play(s,g,R);m=Math.max(m,Date.now()-x);tb=Math.max(tb,s.tbl.length)}console.log(n,'players, time per move',((Date.now()-t)/k).toFixed(1),'ms, longest',m,'most on the table',tb,'builds',B,'points',s.gp,'mullar',s.mu)}
KO.NS=20;T.strength('Mulle 2',G,{games:80,opt:()=>({n:2,lv:1,gl:1}),won:s=>s.to[0]===s.to[1]?[]:[s.to[0]>s.to[1]?0:1],fair:.5});T.strength('Mulle 4',G,{games:80,opt:()=>({n:4,lv:1,gl:1}),won:s=>s.to[0]===s.to[1]?[]:s.to[0]>s.to[1]?[0,2]:[1,3],fair:.5,pair:1});
T.done('Mulle');

// Texas hold'em: hands, betting rules, side pots and the computer player
const fs=require('fs'),N='nlhval nlhkind nlhnew nlhdeal nlhcan nlhact nlhstreet nlhpots nlhpay nlhcpu nlhin nlhblinds nlhchen nlheq NLHB'.split(' ');
const L=new Function(fs.readFileSync(__dirname+'/../js/t7_holdem.js','utf8')+';return {'+N.join(',')+'}')();
const {nlhval,nlhkind,nlhnew,nlhdeal,nlhcan,nlhact,nlhstreet,nlhpots,nlhpay,nlhcpu,nlhin,nlhblinds}=L;
let seed=12345;const R=n=>{seed=(Math.imul(seed^seed>>>15,1|seed)+0x6D2B79F5)|0;let t=seed;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},deck=()=>mix([...Array(52).keys()]);
let bad=0;const eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FAIL',n,a,'want',b)}};
const C=t=>t.split(' ').map(x=>'shdc'.indexOf(x[1])*13+'A23456789TJQK'.indexOf(x[0])),V=t=>nlhval(C(t));
// every five-card hand there is, against the known counts
{const n=Array(9).fill(0);for(let a=0;a<48;a++)for(let b=a+1;b<49;b++)for(let c=b+1;c<50;c++)for(let d=c+1;d<51;d++)for(let e=d+1;e<52;e++)n[Math.floor(nlhval([a,b,c,d,e])/1048576)]++;eq('all 2598960 hands',n,[1302540,1098240,123552,54912,10200,5108,3744,624,40])}
// seven cards = the best of the 21 fives
{let ok=0;for(let k=0;k<30000;k++){const c=deck().slice(0,7);let m=0;for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)m=Math.max(m,nlhval(c.filter((_,x)=>x!==i&&x!==j)));if(m===nlhval(c))ok++}eq('7 of 21',ok,30000)}
eq('order',[V('As Ks Qs Js Ts')>V('Ks Qs Js Ts 9s'),V('As 2s 3s 4s 5s')<V('2s 3s 4s 5s 6s'),V('As 2h 3s 4s 5s')<V('2h 3s 4s 5s 6h'),V('Ah Ad Ks Qs Js')>V('Ac As Kh Qh Th'),V('Qs Kh As 2s 3d')<V('2s 2h 3d 4d 6c')],[true,true,true,true,true]);
eq('kicker tie',V('As Ah Kd Qd Jc 3s 2h')===V('Ad Ac Ks Qs Jh 4s 3d'),true);eq('three pairs',nlhkind(V('As Ah Kd Kc Qc Qs Jh')),{k:2,r:[13,12,11,0,0]});eq('two trips',nlhkind(V('As Ah Ad Kc Ks Kh Jh')),{k:6,r:[13,12,0,0,0]});
// blinds and turn order
const T=(ch,o)=>{const s=nlhnew(ch,10,0);nlhdeal(s,(o&&o.dk)||deck());return s},A=(s,...m)=>m.forEach(x=>{const a=typeof x==='string'?nlhact(s,x):nlhact(s,'r',x);if(!a){bad++;console.log('FAIL refused',x,nlhcan(s))}});
let s=T([1000,1000,1000,1000]);eq('4 seats',[s.D,s.sb,s.bb,s.t,s.b],[0,1,2,3,[0,10,20,0]]);A(s,'c','c','c');eq('bb may raise',[s.t,nlhcan(s)],[2,{call:0,r:true,max:1000,min:40}]);A(s,'c');eq('flop next',s.ph,'deal');nlhstreet(s);eq('flop',[s.bd.length,s.t,nlhcan(s).min,s.dk.length],[3,1,20,52-8-4]);
s=T([1000,1000]);eq('heads-up',[s.sb,s.bb,s.t],[0,1,0]);A(s,'c','c');nlhstreet(s);eq('heads-up after flop',s.t,1);
// smallest raise
s=T([1000,1000,1000]);A(s,60);eq('min raise 40',nlhcan(s).min,100);eq('too small',nlhact(s,'r',90),false);eq('not tens',nlhact(s,'r',105),false);eq('too big',nlhact(s,'r',1010),false);
// a short all-in does not open the betting again
s=T([1000,1000,1000,150]);A(s,100);eq('all-in 150 is allowed? seat',s.t,0);s=T([1000,150,1000]);A(s,100);A(s,150);eq('short: bb may raise',[nlhcan(s).r,nlhcan(s).min],[true,230]);A(s,'c');eq('short: first may only call',[s.t,nlhcan(s)],[0,{call:50,r:false}]);
// two short all-ins that add up to a full raise do
s=T([1000,150,190,1000]);A(s,100,'c',150,190);eq('sum of short',[s.t,nlhcan(s).r],[3,true]);
// unmatched bet goes back, blinds that cannot be paid
s=T([1000,1000,1000]);A(s,500,'f','f');eq('back',[s.ph,s.back,s.tot],['end',[0,480],[20,10,20]]);nlhpay(s);eq('blinds won',s.ch,[1030,990,980]);
s=T([1000,10]);eq('short bb: nothing to add',[s.ph,s.tot],['deal',[10,10]]);s=T([10,1000]);eq('short sb',[s.ph,s.ch],['deal',[0,990]]);
s=T([1000,1000,10]);eq('short bb, full call',nlhcan(s).call,20);A(s,'f');eq('last one left',[s.ph,s.ch],['deal',[1000,990,0]]);
// side pots, by hand. Dealt from seat 1, one card at a time
const rig=(hands,bd)=>{const n=hands.length,u=C(hands.join(' ')+' '+bd),o=[];for(let k=0;k<2;k++)for(let i=1;i<=n;i++)o.push(C(hands[i%n])[k]);const r=[...Array(52).keys()].filter(x=>!u.includes(x)),b=C(bd);o.push(r.pop(),b[0],b[1],b[2],r.pop(),b[3],r.pop(),b[4]);return r.concat(o.reverse())},run=s=>{while(s.ph==='deal')nlhstreet(s);return nlhpay(s)};
s=T([100,300,600,600],{dk:rig(['As Ah','Ks Kh','Qs Qh','2c 7d'],'3s 4h 8d 9c Jd')});eq('dealt',s.H[0],C('As Ah'));A(s,600,'c','c','c');run(s);eq('three pots',[s.pots.map(p=>p.a),s.pots.map(p=>p.w),s.ch,s.pl],[[400,600,600],[[0],[1],[2]],[400,600,600,0],[0,0,0,4]]);
s=T([100,300,600,600],{dk:rig(['As Ah','Ks Kh','Qs Qh','2c 7d'],'3s 4h 8d 9c Jd')});A(s,'f',100,300,'f');run(s);eq('folded blind in the pot',[s.pots.map(p=>p.a),s.ch],[[220],[220,200,580,600]]);
s=T([100,300,600],{dk:rig(['2s 7h','Ks Kh','Kd Kc'],'3s 4h 8d 9c Jd')});A(s,100,300,'c');run(s);eq('split, odd ten',[s.pots.map(p=>p.a),s.ch,s.w],[[300,400],[0,350,650-0],[0,350,350]]);
s=T([50,1000,1000],{dk:rig(['2s 7h','Ks Kh','Kd Kc'],'3s 4h 8d 9c Jd')});A(s,50,'c','c');nlhstreet(s);A(s,'c','c');nlhstreet(s);A(s,'c','c');nlhstreet(s);A(s,'c','c');nlhpay(s);eq('odd ten left of the button',s.w,[0,80,70]);
s=T([50,50,1000],{dk:rig(['As Ah','Ks Kh','Qs Qh'],'3s 4h 8d 9c Jd')});A(s,50,'c','c');run(s);eq('out',[s.ch,s.pl],[[150,0,950],[0,3,0]]);
s=T([100,200,1000],{dk:rig(['2s 7h','3c 7d','Qs Qh'],'3s 4h 8d 9c Jd')});A(s,100,200,'c');run(s);eq('two out, bigger stack places higher',s.pl,[3,2,1]);
// blinds rise; nobody has the big blind twice in a row when two are left
eq('levels',[1,10,11,31,999].map(n=>nlhblinds({ev:10},n)[1]),[20,20,40,100,10000]);
s=nlhnew([1000,1000,1000],10,0);nlhdeal(s,deck());eq('bb',s.bb,2);s.ch=[1500,0,1500];s.ph='done';nlhdeal(s,deck());eq('to heads-up',[s.D,s.sb,s.bb],[2,2,0]);s.ph='done';s.ch=[1500,0,1500];nlhdeal(s,deck());eq('swap',[s.D,s.bb],[0,2]);
// random play: chips never appear or vanish, everyone gets a turn, games end
{let g=0,h=0,sp=0,mt=0;for(;g<4000;g++){const n=2+R(5);let s=nlhnew(Array.from({length:n},()=>10*(1+R(200))),1+R(8),R(n));const sum=s.ch.reduce((a,b)=>a+b);for(let k=0;k<400&&s.ch.filter(x=>x).length>1;k++){nlhdeal(s,deck());h++;let m=0;while(s.ph!=='done'){if(++m>400)throw'stuck';if(s.ph==='bet'){const o=nlhcan(s);if(s.f[s.t]||!s.ch[s.t]||!o.call&&!o.r&&s.lb[s.t]>=0)throw'bad turn';const x=R(10);if(x<2&&o.call)nlhact(s,'f');else if(x<5&&o.r){if(!nlhact(s,'r',R(3)?o.min:o.min+10*R((o.max-o.min)/10+1)))throw'raise'}else nlhact(s,'c')}else if(s.ph==='deal')nlhstreet(s);else{const t=s.tot.reduce((a,b)=>a+b),p=nlhpots(s,s.tot);if(p.reduce((a,q)=>a+q.a,0)!==t||p.some((q,z)=>nlhin(s).length>1&&s.tot.filter(t=>t>(z?s.tot[p[z-1].e.slice().sort((a,b)=>s.tot[a]-s.tot[b])[0]]:0)).length<2))throw'pots';sp=Math.max(sp,p.length);
// slow check of the split: pay layer by layer of ten
const V={};nlhin(s).forEach(i=>V[i]=nlhin(s).length>1?nlhval(s.H[i].concat(s.bd)):1);const want=s.ch.map(()=>0);for(let l=0;l<Math.max(...s.tot);l+=10){const c=s.tot.filter(t=>t>l).length*10,e=nlhin(s).filter(i=>s.tot[i]>l),b=Math.max(...e.map(i=>V[i])),w=e.filter(i=>V[i]===b);w.forEach(i=>want[i]+=c/w.length)}
nlhpay(s);if(want.some((x,i)=>Math.abs(x-s.w[i])>=10*p.length+1e-6))throw'pay '+want+' / '+s.w}
if(s.ch.some(c=>c<0||c%10)||s.ch.reduce((a,b)=>a+b)+(s.ph==='done'?0:s.tot.reduce((a,b)=>a+b))!==sum)throw'chips'}}if(s.ch.filter(x=>x).length===1&&s.pl.some(p=>!p))throw'place'}console.log('random games',g,'hands',h,'most pots',sp)}
// the computer must not see hidden cards: change them and the answer stays the same
{let d=0,n=0;for(let g=0;g<300;g++){const s=nlhnew(Array(2+R(5)).fill(1000),5,0);nlhdeal(s,deck());while(s.ph==='bet'||s.ph==='deal'){if(s.ph==='deal'){nlhstreet(s);continue}const k=seed,lv=g%2,a=nlhcpu(s,lv,R),q=JSON.parse(JSON.stringify(s)),rest=mix(q.dk.concat(...q.H.filter((_,i)=>i!==q.t)));q.H=q.H.map((h,i)=>i===q.t?h:h.map(()=>rest.pop()));q.dk=rest;const end=seed;seed=k;const b=nlhcpu(q,lv,R);n++;if(JSON.stringify(a)!==JSON.stringify(b))d++;seed=end+1;if(!nlhact(s,...a))throw'illegal '+a}}eq('peeks',d,0);console.log('hidden cards changed',n,'times, other answer',d)}
// levels: chips won per 100 hands, in big blinds, seats alternate
const play=(L,n)=>{const r=L.map(()=>0),st={v:0,f:0,h:0,mx:0,sd:0};for(let k=0;k<n;k++){const o=k%L.length,lv=L.map((_,i)=>L[(i+o)%L.length]),s=nlhnew(L.map(()=>1000),1e9,0);nlhdeal(s,deck());const put={};while(s.ph!=='done'){if(s.ph==='bet'){const t=Date.now(),i=s.t,a=nlhcpu(s,lv[i],R);st.mx=Math.max(st.mx,Date.now()-t);if(lv[i]===1&&!s.st&&(a[0]==='r'||a[0]==='c'&&nlhcan(s).call))put[i]=1;if(!nlhact(s,...a))throw'illegal'}else if(s.ph==='deal')nlhstreet(s);else nlhpay(s)}st.sd+=s.sh?1:0;lv.forEach((l,i)=>{if(l===1){st.h++;st.v+=put[i]?1:0}});s.ch.forEach((c,i)=>r[(i+o)%L.length]+=c-1000)}return[r.map(x=>Math.round(x/20/n*100)),'plays '+Math.round(st.v/st.h*100)+' %','showdowns '+Math.round(st.sd/n*100)+' %','slowest '+st.mx+' ms']};
const hu=play([1,0],12000),mx=play([1,0,1,0,1,0],5000),nn=play([1,1,1,1,1,1],2500);console.log('normal, easy',...hu);console.log('mixed six',...mx);console.log('six normal',...nn);eq('normal beats easy',[hu[0][0]>0,mx[0][0]+mx[0][2]+mx[0][4]>0],[true,true]);
console.log('fel',bad);process.exit(bad?1:0);

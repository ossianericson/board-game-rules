// Shared test for the playable card games: whole games, legal moves, no lost cards, hidden cards, Normal beats Easy
const fs=require('fs'),path=require('path');
const J=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
exports.load=(...f)=>new Function([ 't7_cards.js',...f].map(J).join('\n')+';return {SP,KO,KF:typeof KF==="undefined"?null:KF}')();
exports.rng=seed=>{let a=seed>>>0;return n=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}};
exports.C=t=>t.trim()?t.trim().split(/\s+/).map(x=>'shdc'.indexOf(x[1])*13+'A23456789TJQK'.indexOf(x[0])):[];
let bad=0;const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
exports.eq=(n,a,b)=>{if(!same(a,b)){bad++;console.log('FAIL',n,JSON.stringify(a),'want',JSON.stringify(b))}};
exports.done=n=>{console.log(n+':',bad?bad+' FAIL':'all ok');process.exit(bad?1:0)};
const fail=(...a)=>{bad++;if(bad<8)console.log('FAIL',...a);return false};
/* places that are -1 in the view but not in the state */
function hidden(s,v){const o=[];(function f(a,b){if(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length)a.forEach((x,i)=>typeof x==='number'?b[i]===-1&&x!==-1&&o.push([a,i]):x&&f(x,b[i]));else if(a&&b&&typeof a==='object'&&!Array.isArray(a))for(const k in a){if(typeof a[k]==='number'){if(b[k]===-1&&a[k]!==-1&&k!=='t')o.push([a,k])}else if(a[k])f(a[k],b[k])}})(s,v);return o}
exports.hidden=hidden;
/* junk moves that must be refused without changing anything */
function junk(s,R,G){const p=(R(3)?KO=>0:0,R(110)-2),q=R(60),o=[['p',[p]],['p',[p,p]],['p',p],['p',[p,q],R(5)-1,1],['zz'],['ny'],['go'],['p',[]],['d'],['x'],['p'],[]];return o[R(o.length)]}
/* o: games, opt(g) = settings, cap = most moves in a game, swapEvery, keep(s) = extra check, swap(s,p) = own way to exchange hidden cards */
exports.games=(name,G,KO,o)=>{const t0=Date.now();let moves=0,maxm=0,refused=0,swaps=0,deals=0;const R=exports.rng(o.seed||7);
for(let g=0;g<o.games;g++){const opt=o.opt(g,R),s=G.start(opt,R),all=G.cards(s).slice().sort((a,b)=>a-b).join();let k=0;
while(s.ph!=='slut'){if(++k>(o.cap||20000)){fail(name,'never ends, game',g);break}
const L=G.legal(s);if(!L.length){fail(name,'no legal move',g,JSON.stringify(s));break}
if(R(4)===0){const j=junk(s,R,G),before=JSON.stringify(s),isL=L.some(m=>same(m,j)),c=JSON.parse(before);let r;try{r=G.play(c,j,R)}catch(e){fail(name,'junk throws',JSON.stringify(j),e.message);break}if(r===false){refused++;if(JSON.stringify(c)!==before)fail(name,'refused move changed the game',JSON.stringify(j))}else if(G.cards(c).slice().sort((a,b)=>a-b).join()!==all)fail(name,'odd move lost cards',JSON.stringify(j))}
let m;if(s.t<0||s.ph!=='spel')m=L[0];else{const v=G.view(s,s.t),lv=o.lv?o.lv(g,s.t):(g+s.t)%2;const seed=R(1e9);
if(o.rand&&R(o.rand)===0)m=L[R(L.length)];else{m=G.cpu(v,lv,exports.rng(seed));
/* exchange everything this player cannot see: the move must be the same */
if(R(o.swapEvery||5)===0){const z=JSON.parse(JSON.stringify(s));if(o.swap)o.swap(z,s.t,R);else{const h=hidden(z,G.view(z,z.t)),x=KO.mix(h.map(q=>q[0][q[1]]),R);h.forEach((q,i)=>q[0][q[1]]=x[i])}swaps++;const m2=G.cpu(G.view(z,z.t),lv,exports.rng(seed));if(!same(m,m2))fail(name,'computer looks at hidden cards',JSON.stringify(m),JSON.stringify(m2))}}}
if(!m||!G.play(s,m,R)){fail(name,'move refused',g,JSON.stringify(m),JSON.stringify(s).slice(0,900));break}
if(m[0]==='ny')deals++;const now=G.cards(s).slice().sort((a,b)=>a-b).join();if(now!==all&&!(o.newpack&&m[0]==='ny')){fail(name,'cards lost',g,JSON.stringify(m));break}
if(o.keep){const e=o.keep(s,m);if(e){fail(name,e,g,JSON.stringify(m));break}}}
moves+=k;maxm=Math.max(maxm,k);if(bad>7)break}
console.log(`${name}: ${o.games} games, ${deals} more deals, ${moves} moves, longest ${maxm}, ${refused} odd moves refused, ${swaps} swaps of hidden cards, ${((Date.now()-t0)/1000).toFixed(1)} s`)};
/* Normal in one seat (or pair) against Easy in the others, moving round the table. won(s) -> list of winning seats. fair = share by luck */
exports.strength=(name,G,o)=>{const R=exports.rng(99);let w=0;for(let g=0;g<o.games;g++){const opt=o.opt(g,R),s=G.start(opt,R),me=g%s.n,norm=o.pair?i=>i%2===me%2:i=>i===me;let k=0;while(s.ph!=='slut'&&++k<30000){const m=s.ph!=='spel'||s.t<0?G.legal(s)[0]:G.cpu(G.view(s,s.t),norm(s.t)?1:0,R);if(!G.play(s,m,R)){fail(name,'refused in strength',JSON.stringify(m));break}}
const W=o.won(s);if(W.length)w+=W.filter(norm).length/W.length;else w+=o.fair}
const p=w/o.games,sd=Math.sqrt(o.fair*(1-o.fair)/o.games);console.log(`${name}: Normal wins ${(100*p).toFixed(1)} % (by luck ${(100*o.fair).toFixed(0)} %)`);if(p<o.fair+Math.max(3*sd,o.min||.04))fail(name,'Normal does not beat Easy');return p};
/* lowest or highest total wins */
exports.low=s=>{const m=Math.min(...s.to);return s.to.map((x,i)=>x===m?i:-1).filter(i=>i>=0)};
exports.high=s=>{const m=Math.max(...s.to);return s.to.map((x,i)=>x===m?i:-1).filter(i=>i>=0)};

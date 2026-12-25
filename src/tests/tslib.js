// Shared logic test for the dice games with several seats (TS). games(): whole games, odd moves refused. strength(): Normal against Easy
const fs=require('fs'),vm=require('vm');let bad=0;const fail=exports.fail=(...a)=>{bad++;if(bad<9)console.log('FAIL',...a)};
exports.eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))fail(n,JSON.stringify(a),'want',JSON.stringify(b))};
exports.near=(n,a,b,d)=>{if(!(Math.abs(a-b)<=d))fail(n,a,'want about',b)};
exports.load=(...f)=>vm.runInNewContext(['t7_box.js',...f].filter((x,i,a)=>a.indexOf(x)===i).map(x=>fs.readFileSync(__dirname+'/../js/'+x,'utf8')).join('\n')+';TS',{console});
exports.rng=x=>{x=x||1;return n=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}};
/* o: games, opt(g), junk(s,R) = an odd move, keep(s) = text when something is wrong, cap */
exports.games=(name,G,o)=>{const R=exports.rng(o.seed||7);let mv=0,ref=0,mx=0;const J_=JSON.stringify;for(let g=0;g<o.games;g++){const s=G.start(o.opt(g),R);let k=0;while(s.ph!=='slut'){if(++k>(o.cap||5000)){fail(name,'never ends',g);break}
const L=G.legal(s);if(!L.length){fail(name,'no legal move',J_(s));break}
const J=[['n'],['r'],['s'],[],null,['x'],['r',9],['c',[1,2]],['h'],o.junk?o.junk(s,R):['q']][R(10)],b=J_(s),c=JSON.parse(b);let r;try{r=G.play(c,J,R)}catch(e){fail(name,'junk throws',J_(J),e.message);break}if(r===false){ref++;if(J_(c)!==b)fail(name,'refused move changed the game',J_(J))}else if(!L.some(m=>J_(m)===J_(J)||m.length===1&&m[0]===J[0]))fail(name,'took an odd move',J_(J),b);
const m=R(3)?G.cpu(s,(g+s.t)%2,R):L[R(L.length)];if(!L.some(q=>J_(q)===J_(m)))fail(name,'computer move is not legal',J_(m),J_(s));if(!G.play(s,m,R)){fail(name,'refused',J_(m));break}const e=o.keep&&o.keep(s,m);if(e){fail(name,e,J_(m),J_(s));break}}mv+=k;mx=Math.max(mx,k)}
console.log(`${name}: ${o.games} games, ${mv} moves, longest ${mx}, ${ref} odd moves refused`)};
/* share of wins for one Normal among Easy. best(s) = list of the winners */
exports.strength=(name,G,o)=>{const R=exports.rng(11);let w=0;for(let g=0;g<o.games;g++){const s=G.start(o.opt,R),me=g%o.opt.n;while(s.ph!=='slut')G.play(s,G.cpu(s,s.t===me?1:0,R),R);const b=(o.best||(s=>{const m=(G.low?Math.min:Math.max)(...s.T);return s.T.map((x,i)=>x===m?i:-1).filter(i=>i>=0)}))(s);if(b.includes(me))w+=1/b.length}const p=w/o.games,f=1/o.opt.n;console.log(`${name}: Normal wins ${(100*p).toFixed(1)} % (by luck ${Math.round(100*f)} %)`);if(p<f+(o.by||.04))fail(name,'Normal is not better',p)};
exports.done=n=>{console.log(n+':',bad?bad+' FAIL':'all ok');process.exit(bad?1:0)};

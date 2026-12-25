// Shared logic test for the solitaires in PAT (t7_pat.js): deals, moves by the hint and at random, no card lost, nothing odd allowed
const fs=require('fs'),path=require('path'),D=process.env.PATDIR||path.join(__dirname,'../js'),J=f=>fs.readFileSync(path.join(f==='t7_logic.js'?process.env.PATLOGIC||path.join(__dirname,'../js'):D,f),'utf8'),T=require(process.env.PATLOGIC?process.env.PATLOGIC+'/../tests/cardlib.js':'./cardlib.js'),{eq}=T,R=T.rng(11);
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};exports.mix=mix;exports.R=R;exports.eq=eq;exports.done=T.done;
exports.load=id=>{const L=new Function([J('t7_logic.js'),J('t7_pat.js'),J('t7_'+id+'.js')].join('\n')+';return {PAT,cid,crk,csu,crd}')();exports.L=L;return L.PAT[id]};
exports.C=t=>T.C(t);
exports.deal=(G,o)=>({p:G.deal(mix([...Array(G.all).keys()]),o),o,x:0});
/* opts: list of choices. cap = most moves by the hint */
exports.run=(name,G,opts,o)=>{o=o||{};const {PAT,cid}=exports.L,cards=s=>s.p.flat().map(cid).sort((a,b)=>a-b).join(),all=[...Array(G.all).keys()].join(),rates=[];let bad=0,mv=0;for(const op of opts){let won=0,left=0;const N=o.games||200;for(let g=0;g<N;g++){let s=exports.deal(G,op);if(cards(s)!==all)bad++;const seen=new Set;
for(let k=0;k<(o.cap||600)&&!G.won(s);k++){const h=G.hint(s);if(!h)break;const key=JSON.stringify([s.p,s.x>50?0:s.x]);if(seen.has(key))break;seen.add(key);const M=PAT.moves(G,s);if(!M.some(m=>m.join()===h.join())){bad++;if(bad<4)console.log('hint not allowed',h,JSON.stringify(s));break}PAT.make(G,s,h);mv++;if(cards(s)!==all)bad++}if(G.won(s))won++;
/* random moves */
s=exports.deal(G,op);for(let k=0;k<120;k++){const M=PAT.moves(G,s);if(!M.length||G.won(s))break;const j=JSON.stringify(s.p);for(const[a,i]of[[-1,0],[0,-1],[0,99],[G.n-1,0]])if(a>=0&&s.p[a]&&G.pick(s,a,i)&&(i<0||i>=s.p[a].length))bad++;if(JSON.stringify(s.p)!==j)bad++;PAT.make(G,s,M[R(M.length)]);if(cards(s)!==all)bad++;if(o.keep&&o.keep(s))bad++}}rates.push(JSON.stringify(op)+' '+(100*won/N).toFixed(0)+' %')}
eq(name+': whole games',bad,0);console.log(name+': the hints alone win '+rates.join(', '))};

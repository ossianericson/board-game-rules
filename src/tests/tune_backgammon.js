const fs=require('fs');const L=new Function(fs.readFileSync(__dirname+'/../js/t7_logic.js','utf8')+';return {bnew,ball,bwin,beval,BW}')();
let seed=1;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff},R=n=>Math.floor(rnd()*n);
const D=L.BW,set=w=>{for(let i=0;i<w.length;i++)D[i]=w[i]};
function game(A,B,first){let s=L.bnew(),p=first,w;while(!(w=L.bwin(s))){const a=1+R(6),b=1+R(6);const z=L.ball(s,p,a===b?[a,a,a,a]:[a,b]);let best=-1e9,m=null;set(p?B:A);for(const x of z){const v=L.beval(x.s,p);if(v>best){best=v;m=x}}s=m.s;p=1-p}return(w.p?-1:1)*w.k}
function match(A,B,n){let t=0,q=0;for(let i=0;i<n;i++){const k=seed;const g1=game(A,B,0);const e=seed;seed=k;const g2=-game(B,A,0);seed=e;t+=g1+g2;q+=(g1+g2)**2}return[t/n/2,Math.sqrt(q/n)/2/Math.sqrt(n)]}
let cur=D.slice(),base=cur.slice(),end=Date.now()+1000*+process.argv[2],n=0;seed=Date.now()&0xffffff;
while(Date.now()<end){const c=cur.map(x=>rnd()<.35?x*Math.exp((rnd()-.5)*1.1):x);let r=match(c,cur,120);if(r[0]>r[1]*.8){r=match(c,cur,500);if(r[0]>r[1]*1.3){cur=c;n++;console.log(n,r.map(x=>x.toFixed(3)).join(' ± '),JSON.stringify(cur.map(x=>+x.toFixed(3))))}}}
console.log('mot start',match(cur,base,1500));fs.writeFileSync('/tmp/bw.json',JSON.stringify(cur.map(x=>+x.toFixed(3))));

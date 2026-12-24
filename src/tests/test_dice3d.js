// 3D dice: the side drawn at random is always the one that ends up on top, and the dice stay on the table
const fs=require('fs');const D3=new Function(fs.readFileSync(__dirname+'/../js/t6_dice3d.js','utf8')+';return D3')();let bad=0;const fail=(...a)=>{bad++;if(bad<9)console.log('FAIL',...a)};
for(let f=0;f<6;f++)for(const t of[0,1])for(let i=0;i<40;i++)if(D3.up(D3.rest(f,t))!==f)fail('rest',f,t);
// a side that is up has its opposite down: ordinary dice add up to 7
for(const [name,rounds] of[['hop',1500],['toss',700]]){const T=[];let mx=0;
for(let r=0;r<rounds;r++){const n=1+r%(name==='hop'?10:5),W=r%3?14.4:11.8,y0=r%2?25:17,txt=r%4===3,k=[];for(let i=0;i<n;i++)k.push({d:{q:D3.rest(Math.floor(Math.random()*6)),x:0,y:0,z:1},to:[W/2+(i%5-(Math.min(n,5)-1)/2)*2.5,y0+(i/5|0)*3],f:Math.floor(Math.random()*6),txt});
const t0=process.hrtime.bigint(),g=name==='hop'?D3.hop(k):D3.toss(k,.2,W-.2,y0);mx=Math.max(mx,Number(process.hrtime.bigint()-t0)/1e6);let t=0,on=true,old=null;
while(on){on=g(t);k.forEach((m,i)=>{const d=m.d;if(!d.q.every(isFinite)||!isFinite(d.x+d.y+d.z))fail(name,'not a number');if(d.z<D3.sup(d.q)-.35)fail(name,'under the table',d.z,D3.sup(d.q));if(d.x<.5||d.x>W-.5)fail(name,'outside',d.x,W);if(old&&Math.hypot(d.x-old[i][0],d.y-old[i][1])>1.6)fail(name,'jumps',t,d.x-old[i][0],d.y-old[i][1]);});old=k.map(m=>[m.d.x,m.d.y]);t+=1/60;if(t>4){fail(name,'never ends');break}}
T.push(t);k.forEach(m=>{if(D3.up(m.d.q)!==m.f)fail(name,'wrong side',D3.up(m.d.q),m.f);if(Math.hypot(m.d.x-m.to[0],m.d.y-m.to[1])>.01)fail(name,'not home')})}
T.sort((a,b)=>a-b);console.log(name,rounds,'rolls, seconds: middle',T[T.length>>1].toFixed(2),'longest',T[T.length-1].toFixed(2),'· worked out in at most',mx.toFixed(0),'ms')}
// the other shapes: right number of sides, opposite sides add up, the drawn value ends up on top (on a D4 at the top corner), on the table, home again
for(const [n,v,e] of[[4,4,6],[8,6,12],[10,12,20],[12,20,30],[20,12,30]]){const K=D3.kin(n);if(K.F.length!==n||K.V.length!==v||K.E.length!==e||new Set(K.F.map(f=>f.v)).size!==n)fail('shape',n);
if(n>4)K.F.forEach(f=>{const o=K.F.filter(g=>g.n.every((x,i)=>Math.abs(x+f.n[i])<1e-6));if(o.length!==1||o[0].v+f.v!==n-1)fail('opposite',n)});K.F.forEach(f=>K.V.forEach(p=>{if(p[0]*f.n[0]+p[1]*f.n[1]+p[2]*f.n[2]>f.D+1e-6)fail('not round',n)}));
const T=[];for(let r=0;r<500;r++){const m=1+r%10,k=[];for(let i=0;i<m;i++)k.push({d:{q:D3.rest_(K,Math.floor(Math.random()*n)),x:0,y:0,z:1,K},to:[2+(i%5)*2.5,5+(i/5|0)*3],f:Math.floor(Math.random()*n)});const g=D3.hop(k);let t=0,on=true;while(on){on=g(t);k.forEach(m=>{if(!m.d.q.every(isFinite)||m.d.z<D3.sup_(K,m.d.q)-.01||!(m.d.hi>=0&&m.d.hi<=1))fail('hop',n,t)});t+=1/60;if(t>4){fail('never ends',n);break}}
T.push(t);k.forEach(m=>{if(D3.up_(K,m.d.q)!==m.f||m.d.hi!==1)fail('wrong side',n,D3.up_(K,m.d.q),m.f);if(Math.hypot(m.d.x-m.to[0],m.d.y-m.to[1])>.01)fail('not home',n)})}
console.log('D'+n,'500 rolls, longest',Math.max(...T).toFixed(2),'s')}
console.log('dice3d problems',bad);process.exit(bad?1:0);

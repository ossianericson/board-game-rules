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
console.log('dice3d problems',bad);process.exit(bad?1:0);

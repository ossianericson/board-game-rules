// Sic bo: every bet over all 216 throws, against the published chances
const fs=require('fs');eval(fs.readFileSync(__dirname+'/../js/t7_sicbo.js','utf8')+';Object.assign(global,{sibkeys,sibpay,sibback})');let bad=0;const eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FAIL',n,a,'want',b)}};
const K=sibkeys(),E={},W={};eq('50 bets',[K.length,new Set(K).size],[50,50]);
for(const k of K){let t=0,w=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++)for(let c=1;c<7;c++){const p=sibpay(k,[a,b,c]),q=sibback(k,10,[a,b,c]);if(q!==(p?10*(p+1):0))bad++;t+=p||-1;w+=p>0}E[k]=(-t/2.16).toFixed(2);W[k]=w}
eq('house edge',['s','b','x','n3','d6','t1','c25','m4','m16','m6','m14','m8','m9','m10'].map(k=>E[k]),['2.78','2.78','13.89','7.87','18.52','16.20','16.67','15.28','13.89','12.04','9.72','12.50','7.41','12.50']);
eq('ways to win',['s','b','x','n1','d1','t1','c12','m4','m10','m11','m17'].map(k=>W[k]),[105,105,6,91,16,1,30,3,27,27,3]);
eq('triples',['s','b','x','m9','t3','d3','n3'].map(k=>sibpay(k,[3,3,3])),[0,0,30,7,180,10,3]);eq('back',[sibback('n4',50,[4,4,1]),sibback('s',50,[6,6,1])],[150,0]);
for(let i=1;i<7;i++)for(const l of'ndt')eq('same for all numbers',E[l+i],E[l+1]);console.log('Sic bo:',bad?bad+' FAIL':'all ok');process.exit(bad?1:0);

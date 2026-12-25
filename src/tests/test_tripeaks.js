// TriPeaks: what lies free, one step up or down, whole games
const T=require('./patlib.js'),{eq}=T,G=T.load('tripeaks');let s={p:G.deal([...Array(52).keys()]),o:{w:1},x:0};const P=T.L.PAT;
eq('deal',[s.p.slice(0,18).every(a=>a[0]<0),s.p.slice(18,28).every(a=>a[0]>=0),s.p[28].length,s.p[29].length],[true,true,1,23]);
// every card in the three upper rows is covered by two, and each card below covers one or two
const c={};for(let i=0;i<18;i++){const u=G.under(i);if(u.length!==2)eq('two',i,-1);u.forEach(k=>c[k]=(c[k]||0)+1)}eq('covering',Array.from({length:28},(_,i)=>c[i]||0),[0,0,0,1,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,2,2,2,2,2,2,2,2,1]);
const e=(o,w)=>{const p=Array.from({length:30},()=>[]);for(const i in o)p[i]=o[i];return{p,o:{w},x:0}};
s=e({9:[-6],18:[7],19:[9],28:[8]},1);eq('covered',G.pick(s,9,0),false);P.make(G,s,[18,0,28]);eq('still covered',s.p[9],[-6]);eq('one step',[G.drop(s,[9],28),G.drop(s,[8+13],28),G.drop(s,[6],28)],[false,true,true]);s=e({9:[-6],19:[9],28:[8]},1);P.make(G,s,[19,0,28]);eq('turned up',s.p[9],[5]);
for(const w of[1,0])eq('ace and king '+w,[G.drop(e({28:[12]},w),[13],28),G.drop(e({28:[0]},w),[25],28)],[!!w,!!w]);
eq('the hint finds the long row',G.hint(e({18:[4],19:[6],20:[7],21:[8],28:[5],29:[-1]},0)),[19,0,28]);
T.run('TriPeaks',G,[{w:1},{w:0}]);T.done('TriPeaks');

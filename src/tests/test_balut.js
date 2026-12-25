// Balut: rows, points, whole games, computer players
const T=require('./tslib.js'),G=T.load('t7_pokert.js','t7_balut.js').balut,R=T.rng(5),{eq}=T;const v=(c,d)=>G.val(c,[...d].map(Number));
eq('rows',[v(0,'44416'),v(1,'44416'),v(2,'66616'),v(3,'54321'),v(3,'26543'),v(3,'12346'),v(4,'33366'),v(4,'33336'),v(4,'33333'),v(5,'12346'),v(6,'44444'),v(6,'11111'),v(6,'44443')],[12,0,24,15,20,0,21,0,0,16,40,25,0]);
eq('points for the rows',[G.rowp(0,[12,12,16,12]),G.rowp(0,[12,12,12,12]),G.rowp(1,[15,15,15,20]),G.rowp(2,[18,18,18,24]),G.rowp(3,[15,15,20,20]),G.rowp(3,[15,15,20,0]),G.rowp(4,[8,9,20,7]),G.rowp(5,[25,25,25,25]),G.rowp(6,[25,0,0,30])],[2,0,2,2,4,0,3,2,4]);
eq('points for the total',[0,299,300,349,350,400,599,600,649,650,812].map(G.totp),[-2,-2,-1,-1,0,1,4,5,5,6,6]);eq('the most there is',G.pts([[20,20,20,20],[25,25,25,25],[30,30,30,30],[20,20,20,20],[28,28,28,28],[30,30,30,30],[50,50,50,50]]),29);
T.games('Balut',G,{games:120,opt:g=>({n:1+g%4}),keep:s=>s.S.some(p=>p.some(a=>a.length>4))?'row':s.T.some((t,i)=>t!==s.S[i].reduce((x,a)=>x+G.sum(a),0))?'total':''});
const best=s=>{const p=s.S.map(G.pts),m=Math.max(...p);return p.map((x,i)=>x===m?i:-1).filter(i=>i>=0)};for(const n of[2,4])T.strength('Balut '+n,G,{games:n<4?150:120,opt:{n},best});T.done('Balut');

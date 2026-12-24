/* Bismarck against two computer players. Counting and turns come from t7_bismarck.js. Moves: ['k',kind,suit or -1] choose the game, ['b',[four cards]] put aside, ['p',[card]].
vs = kinds as from bisset, f0 = first dealer, g = finished deals {k,t}, tb = the four open cards, sg = 'v' choosing, 'b' putting aside, 's' playing, kd = kind s f n p, F = forehand, ut = cards put aside (only forehand sees them). While forehand is choosing nobody sees any hand, not even their own */
SP.bismarck=(function(){
/* average of worth() over many deals: a game is chosen when the open cards suit it better than usual */
var AV={s:-1.35,f:-.5,n:-1.7,p:.9};
function start(o,R){var s={ver:1,n:3,lv:o.lv,vs:bisset(o.nine),f0:R(3),g:[],to:[0,0,0]};deal(s,R);return s}
function deal(s,R){var k=KO.deck(R),i,z=bisdeal(s.vs,s.f0,s.g.length);s.gv=s.g.length+1;s.D=z.d;s.F=z.f;s.tb=k.splice(0,4);s.h=[[],[],[]];for(i=0;i<48;i++)s.h[(s.D+1+i)%3].push(k[i]);s.ut=[];s.kd='';s.gp=null;s.la=[null,null,null];s.sg='v';KO.trick0(s,s.F,-1);s.ph='spel'}
function left(s){var u=bisused(s.vs,s.f0,s.g,s.F);return s.vs.k.filter(function(k){return u[k]==null})}
function lawful(s){return KO.follow(s.h[s.t],s.tr)}
function play(s,m,R){var i=s.t,a=m[1],k;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(s.sg==='v'){if(m[0]!=='k'||left(s).indexOf(a)<0||a==='f'&&!(m[2]>=0&&m[2]<4))return false;s.kd=a;s.tp=a==='s'?0:a==='f'?m[2]:-1;s.h[i]=s.h[i].concat(s.tb);s.sg='b';return true}
if(s.sg==='b'){if(m[0]!=='b'||!Array.isArray(a)||a.length!==4)return false;for(k=0;k<4;k++)if(s.h[i].indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;a.forEach(function(c){KO.rm(s.h[i],c)});s.ut=a.slice();s.sg='s';return true}
if(m[0]==='go'){if(i!==-1)return false;KO.take(s);if(s.pd.length===48){s.gp=bispts(s.kd,s.F,s.tn);s.to=s.to.map(function(x,j){return x+s.gp[j]});s.g.push({k:s.kd,t:s.tn.slice()});s.t=-1;s.ph=s.g.length<bisn(s.vs)?'klar':'slut'}return true}
if(i<0||m[0]!=='p'||!Array.isArray(a)||a.length!==1||lawful(s).indexOf(a[0])<0)return false;KO.lay(s,a[0]);return true}
function kinds(s){var o=[];left(s).forEach(function(k){if(k==='f')for(var z=0;z<4;z++)o.push(['k','f',z]);else o.push(['k',k,-1])});return o}
function legal(s){var h,o=[],i,a;if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;if(s.sg==='v')return kinds(s);if(s.sg==='b'){h=s.h[s.t];for(i=0;i<17;i++)o.push(['b',h.slice(i,i+4)]);return o}return s.t<0?[['go']]:lawful(s).map(function(c){return['p',[c]]})}
function view(s,p){var v=KO.view(s,p);if(s.sg==='v')v.h[p]=KO.fill(s.h[p].length,-1);if(p!==s.F)v.ut=KO.fill(s.ut.length,-1);return v}
/* the four cards to put aside */
function aside(h,kd,tp,easy){var n=[0,0,0,0];h.forEach(function(c){n[c/13|0]++});function bad(c){var z=c/13|0,k=KO.hi(c);if(kd==='p')return k+(easy?0:k>6?Math.max(0,6-n[z])*1.5:0);return easy?-k:z===tp?-50-k:k===14?-30:k===13&&n[z]>1?-20:-k-(tp>=0?n[z]*2.2:n[z]*1.2)}return h.slice().sort(function(a,b){return bad(b)-bad(a)||a-b}).slice(0,4)}
/* what each game would give on average with these open cards: the rest is dealt at random and every game played */
function worth(v,K,R){var me=v.t,N=Math.max(3,Math.round(KO.NS*.5)),S=KO.fill(K.length,0),i,j,U,x,h,H,t,sg;for(i=0;i<N;i++){U=KO.mix(KO.D52.filter(function(c){return v.tb.indexOf(c)<0}),R);for(j=0;j<K.length;j++){x=aside(U.slice(0,16).concat(v.tb),K[j][1],K[j][1]==='s'?0:K[j][2]);h=U.slice(0,16).concat(v.tb).filter(function(c){return x.indexOf(c)<0});H=[];H[me]=h;H[(me+1)%3]=U.slice(16,32);H[(me+2)%3]=U.slice(32,48);sg=K[j][1]==='p'?-1:1;t=KO.sim(H,[],me,me,K[j][1]==='s'?0:K[j][2],[0,0,0],null,{want:function(){return sg}},R).tn[me];S[j]+=(sg*(t-bisgoal(K[j][1],true)))/N}}return S}
function cpu(v,lv,R){var me=v.t,K,i,j,S,L,o,sg;
if(v.sg==='v'){K=kinds(v);if(!lv){L=KO.pick(left(v),R);return['k',L,L==='f'?KO.best([0,1,2,3],function(z){return v.tb.filter(function(c){return(c/13|0)===z}).length},R):-1]}
S=worth(v,K,R);K.forEach(function(k,j){S[j]-=AV[k[1]]});for(j=1,i=0;j<K.length;j++)if(S[j]>S[i])i=j;return K[i]}
if(v.sg==='b')return['b',aside(v.h[me],v.kd,v.tp,!lv)];
L=lawful(v);sg=v.kd==='p'?-1:1;o={want:function(){return sg},score:function(tn){return sg*tn[me]},seen:[],kn:{}};if(me===v.F)o.seen=v.ut;else v.tb.forEach(function(c){if(v.vd[v.F]>>(c/13|0)&1)o.seen.push(c);else o.kn[c]=v.F});return['p',[lv?KO.think(v,L,o,R):KO.easy(v,L,o,R)]]}
function cards(s){return KO.flat(s.h).concat(s.sg==='v'?s.tb:[],s.ut,s.tr,s.pd)}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,lawful:lawful,left:left,worth:worth}})();

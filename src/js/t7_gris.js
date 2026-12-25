/* Pig, in TS (t7_box.js). p = points this turn, two = 1 with two dice, gl = the goal, C = turns taken. ['r'] roll, ['s'] stop. w: '1' lost the turn, '11' lost everything */
TS.gris=(function(){
function start(o,R){var s={n:o.n,gl:o.gl||100,two:o.two?1:0,T:[],L:[],C:[],t:R(o.n),p:0,k:0,D:o.two?[6,6]:[6],ro:null,w:'',ph:'spel'};for(var i=0;i<o.n;i++){s.T.push(0);s.L.push(null);s.C.push(0)}return s}
function legal(s){return s.ph!=='spel'?[]:s.w?[['n']]:s.p?[['r'],['s']]:[['r']]}
function end(s,v){s.L[s.t]=v;s.C[s.t]++;s.T[s.t]+=v;s.p=0;s.k=0;s.w='';s.ro=null;if(s.T[s.t]>=s.gl){s.ph='slut';return}s.t=(s.t+1)%s.n}
function play(s,m,R){if(!m||s.ph!=='spel')return false;var o;if(m[0]==='n'){if(!s.w)return false;if(s.w==='11')s.T[s.t]=0;end(s,0);return true}if(s.w)return false;if(m[0]==='s'){if(!s.p)return false;end(s,s.p);return true}if(m[0]!=='r')return false;s.D=s.D.map(function(){return 1+R(6)});s.ro=s.D.map(function(x,i){return i});s.k++;o=s.D.filter(function(x){return x===1}).length;if(o)s.w=o>1?'11':'1';else s.p+=s.D.reduce(function(a,b){return a+b},0);return true}
/* Normal: close to the end nobody can wait, otherwise stop a little above the point where a roll costs as much as it gives, later when behind */
function cpu(s,lv,R){if(s.w)return['n'];if(!s.p)return['r'];var me=s.T[s.t],op=0,i,h;if(me+s.p>=s.gl)return['s'];if(!lv)return R(s.two?3:4)?['r']:['s'];for(i=0;i<s.n;i++)if(i!==s.t)op=Math.max(op,s.T[i]);h=s.gl-29;if(s.n>1&&(me>=h||op>=h))return['r'];h=s.two?20+Math.round((op-me)/6):21+Math.round((op-me)/8);return s.p>=Math.max(10,h)?['s']:['r']}
return{start:start,legal:legal,play:play,cpu:cpu}})();

/* Ten thousand (Tiotusen), six dice. No page access, tested in Node.
pts(d) = points when every die in d is used, 0 if any of them is worth nothing. any(d) = is there something to keep at all.
cpu(d,p,o,R) = what the computer does with the thrown dice d: {k: which to keep [0/1 ...], go: 1 = throws again}. p = points earlier in the turn, o: tot own total, en points needed to get on the board, top = total to beat in the last round or 0, lv */
var TIO=(function(){function count(d){var c=[0,0,0,0,0,0,0];d.forEach(function(x){c[x]++});return c}
function set(v,n){return(v===1?1000:v*100)*Math.pow(2,n-3)}
function cpts(c){var i,p=0,n=0,two=0,one=0;for(i=1;i<7;i++){n+=c[i];if(c[i]===2)two++;if(c[i]===1)one++}if(!n)return 0;if(n===6&&one===6)return 2000;if(two===3)return 1500;for(i=1;i<7;i++){if(!c[i])continue;if(c[i]>2)p+=set(i,c[i]);else if(i===1)p+=100*c[i];else if(i===5)p+=50*c[i];else return 0}return p}
function pts(d){return cpts(count(d))}
function any(d){var c=count(d),i,k=0;if(c[1]||c[5])return true;for(i=1;i<7;i++){if(c[i]>2)return true;if(c[i]===2)k++}return k===3}
/* the best way to keep k of the dice, for every k: [points, counts] */
var PK={};function picks(c){var key=c.join('');if(PK[key])return PK[key];var o=[],q=[0,0,0,0,0,0,0];(function go(i){if(i>6){var p=cpts(q),n;if(p){n=q[1]+q[2]+q[3]+q[4]+q[5]+q[6];if(!o[n]||o[n][0]<p)o[n]=[p,q.slice()]}return}for(var k=0;k<=c[i];k++){q[i]=k;go(i+1)}q[i]=0})(1);return PK[key]=o}
/* every throw of n dice as counts, with how often it comes */
var TH=null;function throws(){TH=[];var f=[1,1,2,6,24,120,720];for(var n=1;n<7;n++){var o=[],c=[0,0,0,0,0,0,0];(function go(i,l){if(i===6){c[6]=l;var w=f[n];for(var k=1;k<7;k++)w/=f[c[k]];o.push([w/Math.pow(6,n),picks(c.slice())]);return}for(var k=0;k<=l;k++){c[i]=k;go(i+1,l-k)}})(1,n);TH[n]=o}}
/* V[n][p/50] = what a turn is worth on average when p points are saved up and n dice are left, and the best is done from there. bank(p) = the worth of stopping */
var TB={};function table(en){if(TB[en])return TB[en];if(!TH)throws();var M=240,V=[],G=[],p,n;for(n=0;n<7;n++){V.push([]);G.push([])}function v(n,p){return p>=M?p*50:V[n][p]}
for(p=M-1;p>=0;p--)for(n=6;n>0;n--){var s=0;TH[n].forEach(function(t){var b=0;t[1].forEach(function(q,k){if(q)b=Math.max(b,v(n===k?6:n-k,p+q[0]/50))});s+=t[0]*b});G[n][p]=s;/* getting on the board is worth something in itself */V[n][p]=Math.max(s,p*50>=en?p*50+(en?250:0):0)}return TB[en]={V:V,G:G,v:v}}
function mask(d,c){var q=c.slice();return d.map(function(x){return q[x]?(q[x]--,1):0})}
function cpu(d,p,o,R){var P=picks(count(d)),en=o.tot?0:o.en,n=d.length,b=null;if(!o.lv){/* Easy keeps all it can and stops at 300, or sometimes goes on */P.forEach(function(q,k){if(q&&(!b||q[0]>b[0]))b=[q[0],q[1],k]});var s=p+b[0],l=n-b[2]||6;return{k:mask(d,b[1]),go:s<en||o.top&&o.tot+s<=o.top||s<300||l>4&&R(2)||R(8)===0?1:0}}
var T=table(en);P.forEach(function(q,k){if(!q)return;var l=n===k?6:n-k,s=p+q[0],i=Math.round(s/50),w,g;if(o.top){g=o.tot+s<=o.top;w=g?s/100+l*l*40+(l===6?2000:0):1e6+s}else{g=s<en||(i<240&&T.G[l][i]>s+(en?250:0));w=T.v(l,i)}if(!b||w>b[0]+1e-9)b=[w,q[1],g]});return{k:mask(d,b[1]),go:b[2]?1:0}}
return{pts:pts,any:any,cpu:cpu,table:table,throws:function(){if(!TH)throws();return TH}}})();

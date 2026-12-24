/* Whist: two fixed pairs, seats 0+2 and 1+3. Move: ['p',[card]]. up = the card that set trumps, D = dealer, gl = points to win, to = points per pair, gp = points of the deal */
SP.whist=(function(){
function start(o,R){var s={ver:1,n:4,lv:o.lv,gl:o.gl,gv:0,D:R(4),to:[0,0]};deal(s,R);return s}
function deal(s,R){var k=KO.deck(R),i;s.gv++;s.D=(s.D+1)%4;s.h=[[],[],[],[]];for(i=0;i<52;i++)s.h[(s.D+1+i)%4].push(k[i]);s.up=k[51];s.gp=null;s.la=KO.fill(4,null);KO.trick0(s,(s.D+1)%4,s.up/13|0);s.ph='spel'}
function lawful(s){return KO.follow(s.h[s.t],s.tr)}
function play(s,m,R){var c,i=s.t,a;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(m[0]==='go'){if(i!==-1)return false;KO.take(s);if(s.pd.length===52){a=s.tn[0]+s.tn[2];s.gp=[Math.max(0,a-6),Math.max(0,7-a)];s.to=[s.to[0]+s.gp[0],s.to[1]+s.gp[1]];s.t=-1;s.ph=Math.max(s.to[0],s.to[1])>=s.gl?'slut':'klar'}return true}
if(i<0||m[0]!=='p'||!Array.isArray(m[1])||m[1].length!==1)return false;c=m[1][0];if(lawful(s).indexOf(c)<0)return false;KO.lay(s,c);return true}
function legal(s){return s.ph==='klar'?[['ny']]:s.ph!=='spel'?[]:s.t<0?[['go']]:lawful(s).map(function(c){return['p',[c]]})}
function cpu(v,lv,R){var L=lawful(v),me=v.t,o={want:function(){return 1},side:function(i){return i%2},score:function(tn){return tn[me]+tn[(me+2)%4]},kn:{}};o.kn[v.up]=v.D;return['p',[lv?KO.think(v,L,o,R):KO.easy(v,L,o,R)]]}
function cards(s){return KO.flat(s.h).concat(s.tr,s.pd)}
return{ver:1,start:start,legal:legal,play:play,view:KO.view,cpu:cpu,cards:cards,lawful:lawful}})();

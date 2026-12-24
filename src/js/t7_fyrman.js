/* Fyrmanswhist (Swedish whist): pairs 0+2 and 1+3. Moves: ['v',card] show a card, ['p',[card]]. sv = card each has shown (-1 none), k = -1 showing, 0 play, 1 nolo, rw = seat that showed red, r4 = 1 for a game of four deals, otherwise to 13. Points come from fwpts and fwlead in t7_logic.js, as in the score sheet */
SP.fyrman=(function(){
function red(c){var z=c/13|0;return z===1||z===2}
function start(o,R){var s={ver:1,n:4,lv:o.lv,r4:o.r4||0,gv:0,D:R(4),to:[0,0]};deal(s,R);return s}
function deal(s,R){var k=KO.deck(R),i;s.gv++;s.D=(s.D+1)%4;s.h=[[],[],[],[]];for(i=0;i<52;i++)s.h[(s.D+1+i)%4].push(k[i]);s.la=KO.fill(4,null);s.sv=[-1,-1,-1,-1];s.k=-1;s.rw=-1;s.gp=null;KO.trick0(s,(s.D+1)%4,-1);s.ph='spel'}
function lawful(s){return KO.follow(s.h[s.t],s.tr)}
function play(s,m,R){var i=s.t,c;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(s.k<0){c=m[1];if(m[0]!=='v'||s.h[i].indexOf(c)<0)return false;s.sv[i]=c;if(red(c)){s.k=0;s.rw=i;s.ld=s.t=fwlead({k:0,w:i},s.D,{})}else if(i===s.D){s.k=1;s.ld=s.t=fwlead({k:1},s.D,{})}else s.t=(i+1)%4;return true}
if(m[0]==='go'){if(i!==-1)return false;KO.take(s);if(s.pd.length===52){s.gp=fwpts({k:s.k,w:s.rw,t:s.tn[0]+s.tn[2]},{});s.to=[s.to[0]+s.gp[0],s.to[1]+s.gp[1]];s.t=-1;s.ph=(s.r4?s.gv>3:Math.max(s.to[0],s.to[1])>12)?'slut':'klar'}return true}
if(i<0||m[0]!=='p'||!Array.isArray(m[1])||m[1].length!==1||lawful(s).indexOf(m[1][0])<0)return false;KO.lay(s,m[1][0]);return true}
function legal(s){if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return[];if(s.k<0)return s.h[s.t].map(function(c){return['v',c]});return s.t<0?[['go']]:lawful(s).map(function(c){return['p',[c]]})}
function known(v){var k={};v.sv.forEach(function(c,i){if(c>=0)k[c]=i});return k}
function diff(k,w,t,me){var p=fwpts({k:k,w:w,t:me%2?13-t:t},{});return p[me%2]-p[1-me%2]}
function cpu(v,lv,R){var me=v.t,h=v.h[me],a=0,b=0,i,N,H,r,q,o,L;
if(v.k<0){r=h.filter(red);q=h.filter(function(c){return !red(c)});if(r.length&&q.length){if(!lv){h.forEach(function(c){a+=Math.max(0,KO.hi(c)-10)});a=a+R(5)-2>12?1:-1}else{N=Math.max(4,Math.round(KO.NS*.5));for(i=0;i<N;i++){H=KO.guess(v,R,known(v));function run(ld,w){var t=KO.sim(H,[],ld,ld,-1,[0,0,0,0],null,{want:function(){return w},side:function(j){return j%2}},R).tn;return t[me]+t[(me+2)%4]}a+=diff(0,me,run(fwlead({k:0,w:me},v.D,{}),1),me);b+=diff(1,0,run((v.D+1)%4,-1),me)}a=a/N-(b/N)*(me===v.D?1:.5)}}else a=r.length?1:-1;
q=a>0?r:q;/* show a low card from the longest suit */return['v',KO.best(q,function(c){return h.filter(function(x){return(x/13|0)===(c/13|0)}).length*2-KO.hi(c)},R)]}
L=lawful(v);o={want:function(){return v.k?-1:1},side:function(i){return i%2},kn:known(v),score:function(tn){return diff(v.k,v.rw,tn[me]+tn[(me+2)%4],me)}};return['p',[lv?KO.think(v,L,o,R):KO.easy(v,L,o,R)]]}
function cards(s){return KO.flat(s.h).concat(s.tr,s.pd)}
return{ver:1,start:start,legal:legal,play:play,view:KO.view,cpu:cpu,cards:cards,lawful:lawful,red:red}})();

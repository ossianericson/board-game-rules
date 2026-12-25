/* Checkers, 8 x 8 as in English draughts. b = 64 squares from the top left, only the dark ones are used. 1 and 2 men, 3 and 4 kings; odd = the player who starts, at the bottom, moving up.
Move: the squares in order, [from, to] or [from, to, to ...] when several men are captured. fk = 1 when a king may go any distance. q = moves by both since a capture or a man's move, ps = positions since then */
SD.dam=(function(){var DR=[[-1,-1],[-1,1],[1,-1],[1,1]];
function start(o){var b=[],i;for(i=0;i<64;i++)b.push(((i>>3)+i)%2?i<24?2:i>39?1:0:0);return{b:b,t:0,fk:o&&o.fk?1:0,q:0,ps:[]}}
function on(r,c){return r>=0&&r<8&&c>=0&&c<8}
function dirs(p){return p>2?DR:p===1?DR.slice(0,2):DR.slice(2)}
/* captures from square i with piece p: [square captured, landing square] */
function caps(b,i,p,fk){var o=[],r=i>>3,c=i&7,me=p%2,D=dirs(p),k,x,y,n,h;for(k=0;k<D.length;k++){x=r+D[k][0];y=c+D[k][1];if(fk&&p>2)while(on(x,y)&&!b[8*x+y]){x+=D[k][0];y+=D[k][1]}if(!on(x,y))continue;h=8*x+y;if(!b[h]||b[h]%2===me)continue;for(n=0;;n++){x+=D[k][0];y+=D[k][1];if(!on(x,y)||b[8*x+y])break;o.push([h,8*x+y]);if(!(fk&&p>2))break}}return o}
function last(p,i){return p===1&&i<8||p===2&&i>55}
function chains(b,i,p,fk,path,o){var C=caps(b,i,p,fk),k,h,t;if(!C.length){if(path.length>1)o.push(path);return}for(k=0;k<C.length;k++){h=C[k][0];t=C[k][1];var v=b[h];b[h]=0;/* a man that becomes a king stops there */if(last(p,t))o.push(path.concat(t));else chains(b,t,p,fk,path.concat(t),o);b[h]=v}}
function mv(g){var o=[],b=g.b,i,p,D,k,x,y;for(i=0;i<64;i++){p=b[i];if(p&&(p%2===1)===(g.t===0)){b[i]=0;chains(b,i,p,g.fk,[i],o);b[i]=p}}if(o.length)return o.length>1?o.sort(function(a,b){return b.length-a.length}):o;
for(i=0;i<64;i++){p=b[i];if(!p||(p%2===1)!==(g.t===0))continue;D=dirs(p);for(k=0;k<D.length;k++){x=(i>>3)+D[k][0];y=(i&7)+D[k][1];while(on(x,y)&&!b[8*x+y]){o.push([i,8*x+y]);if(!(g.fk&&p>2))break;x+=D[k][0];y+=D[k][1]}}}return o}
function between(b,a,c){var dr=(c>>3)>(a>>3)?1:-1,dc=(c&7)>(a&7)?1:-1,x=(a>>3)+dr,y=(a&7)+dc;while(8*x+y!==c){if(b[8*x+y])return 8*x+y;x+=dr;y+=dc}return -1}
function step(g,m){var b=g.b.slice(),p=b[m[0]],i,h,cp=0,e=m[m.length-1];b[m[0]]=0;for(i=1;i<m.length;i++){h=between(b,m[i-1],m[i]);if(h>=0){b[h]=0;cp++}}var k=last(p,e);b[e]=k?p+2:p;return{b:b,t:1-g.t,fk:g.fk,q:cp||p<3?0:g.q+1}}
function isc(m){return m.length>2||Math.abs((m[0]>>3)-(m[1]>>3))>1}
function out(g){for(var i=0;i<64;i++)if(g.b[i]&&(g.b[i]%2===1)===(g.t===0))return g.q>=80?1:0;return -1e6}
function none(){return -1e6}
function loud(g){for(var i=0;i<64;i++){var p=g.b[i];if(p&&(p%2===1)===(g.t===0)&&caps(g.b,i,p,g.fk).length)return true}return false}
function ev(g){var s=0,i,p,r,c,v,n=0,d=0,W=[],B=[];for(i=0;i<64;i++){p=g.b[i];if(!p)continue;r=i>>3;c=i&7;n++;if(p<3){v=100+(p===1?7-r:r)*3+(p===1?(r===7?9:0):(r===0?9:0))+(c>1&&c<6&&r>1&&r<6?4:0)}else{v=g.fk?300:160;v+=3-Math.abs(c-3.5)+3-Math.abs(r-3.5);(p%2?W:B).push(i)}s+=p%2?v:-v}
/* with few men left, whoever is ahead goes after the other */if(n<9&&Math.abs(s)>60){W.forEach(function(a){B.forEach(function(q){d=Math.max(Math.abs((a>>3)-(q>>3)),Math.abs((a&7)-(q&7)));s+=(s>0?-1:1)*d*1.5})});s*=1+(9-n)*.02}return g.t?-s:s}
function key(g){return g.t+g.b.join('')}
function win(g){if(!mv(g).length)return{w:1-g.t,l:[],y:g.b.some(function(p){return p&&(p%2===1)===(g.t===0)})?'shut':'all'};if(g.q>=80)return{w:-1,l:[],y:'forty'};var k=key(g),n=0;(g.ps||[]).forEach(function(x){if(x===k)n++});return n>2?{w:-1,l:[],y:'three'}:null}
function play(g,m){if(!Array.isArray(m)||win(g))return null;var s=m.join(),L=mv(g),i,n;for(i=0;i<L.length;i++)if(L[i].join()===s&&m.every(function(x){return typeof x==='number'})){n=step(g,L[i]);n.ps=n.q?(g.ps||[]).slice():[];n.ps.push(key(n));return n}return null}
function legal(g){return win(g)?[]:mv(g)}
function cpu(g,lv,R){var L=mv(g);if(!lv){if(R(6)===0)return L[R(L.length)];return sdbest(SD.dam,g,150,R,2)}return sdbest(SD.dam,g,60000,R,16)}
return{start:start,legal:legal,play:play,win:win,cpu:cpu,mv:mv,step:step,out:out,ev:ev,none:none,loud:loud,isc:isc,between:between}})();

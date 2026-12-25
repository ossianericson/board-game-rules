/* Chess: the computer player. The rules of the game are c... in t7_logic.js, this is a quicker copy of them for the search. No page access, tested in Node.
CHE.load(g, seen) sets up a position, CHE.think(g, seen, lv, R) -> t, call t.step() until t.done, then t.best = {f, t, p} as in cmoves. One step is one move at the root, so that the screen can stay alive between them.
Board: 0x88, a8 = 0, one row is 16. 1-6 = white pawn, knight, bishop, rook, queen, king, black negative. A move is from | to << 7 | promotion << 14 | kind << 17 (1 en passant, 2 castling, 3 pawn two steps).
Scores are in hundredths of a pawn, 30000 = checkmate */
var CHE=(function(){var B=new Int8Array(128),sd=1,cas=0,ep=-1,half=0,K=[0,0],h1=0,h2=0,mg=0,eg=0,ph=0,sp=0,U=[],HS=[],SQ=[],i,r,f,p,
KN=[-33,-31,-18,-14,14,18,31,33],KD=[-17,-16,-15,-1,1,15,16,17],DB=[-17,-15,15,17],DR=[-16,-1,1,16],PH=[0,0,1,1,2,4,0],VM=[0,88,325,338,500,975,0],VE=[0,112,300,318,535,960,0],
MG=[],EG=[],Z1=[],Z2=[],CM=new Uint8Array(128).fill(15),MATE=30000,seed=20261225;
function rn(){seed=(seed+0x6D2B79F5)|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return(t^t>>>14)|0}
for(i=0;i<128;i++)if(!(i&136))SQ.push(i);
/* what a square is worth for a piece: y = rows from the own side 0-7, x = column. Simple formulas of our own */
function val(p,y,x){var cx=3.5-Math.abs(x-3.5),cy=3.5-Math.abs(y-3.5),c=cx+cy,e=Math.min(cx,cy);switch(p){
case 1:return[(y>1?[0,0,2,8,18,34,60,0][y]*(cx>1?1:.6):0)+(cx>2&&y>2?14+(y===3?8:0):0)-(y===1&&cx>2?12:0),[0,0,6,14,28,55,95,0][y]];
case 2:return[c*7-30-(y===0?8:0)+(y>2&&y<6?6:0),c*6-24];
case 3:return[c*4-14-(y===0?10:0)+(y===1&&cx===1?8:0),c*3-10];
case 4:return[(y===6?22:0)+(y===0&&cx>2?8:0)-(cx===0&&y<6?4:0),y>4?8:0];
case 5:return[c*1.5-5-(y>1&&y<4?4:0),c*5-16];
default:return[(y===0?(x===6||x===2?34:x===1||x===7?24:x===4?4:-6):-22*y)-(y?cx*5:0),c*9-30+(e<1?-8:0)]}}
for(p=0;p<7;p++){MG.push(new Int16Array(128));EG.push(new Int16Array(128));if(p)SQ.forEach(function(s){var v=val(p,7-(s>>4),s&7);MG[p][s]=Math.round(VM[p]+v[0]);EG[p][s]=Math.round(VE[p]+v[1])})}
for(p=0;p<13;p++){Z1.push(new Int32Array(128));Z2.push(new Int32Array(128));for(i=0;i<128;i++){Z1[p][i]=rn();Z2[p][i]=rn()}}var ZC=[],ZD=[],ZS=rn(),ZT=rn();for(i=0;i<16;i++){ZC.push(rn());ZD.push(rn())}
CM[112]=13;CM[119]=14;CM[116]=12;CM[0]=7;CM[7]=11;CM[4]=3;
function put(s,p){B[s]=p;h1^=Z1[p+6][s];h2^=Z2[p+6][s];if(p>0){mg+=MG[p][s];eg+=EG[p][s];ph+=PH[p]}else{mg-=MG[-p][s^112];eg-=EG[-p][s^112];ph+=PH[-p]}}
function del(s){var p=B[s];B[s]=0;h1^=Z1[p+6][s];h2^=Z2[p+6][s];if(p>0){mg-=MG[p][s];eg-=EG[p][s];ph-=PH[p]}else{mg+=MG[-p][s^112];eg+=EG[-p][s^112];ph-=PH[-p]}}
function att(s,by){var k,t,d,q;if(by>0){if(!((s+15)&136)&&B[s+15]===1||!((s+17)&136)&&B[s+17]===1)return true}else if(!((s-15)&136)&&B[s-15]===-1||!((s-17)&136)&&B[s-17]===-1)return true;
for(k=0;k<8;k++){t=s+KN[k];if(!(t&136)&&B[t]===2*by)return true;t=s+KD[k];if(!(t&136)&&B[t]===6*by)return true}
for(k=0;k<4;k++){d=DB[k];t=s+d;while(!(t&136)){q=B[t];if(q){if(q===3*by||q===5*by)return true;break}t+=d}d=DR[k];t=s+d;while(!(t&136)){q=B[t];if(q){if(q===4*by||q===5*by)return true;break}t+=d}}return false}
function chk(){return att(K[sd>0?0:1],-sd)}
/* all moves that follow how the pieces go; a king left in check is found afterwards. caps = only captures and queens */
function gen(caps){var o=[],n,s,p,q,t,k,d,D,up=sd>0?-16:16,l=sd>0?0:7,h=sd>0?6:1;function pw(s,t,c){if(t>>4===l){o.push(s|t<<7|5<<14);if(!caps)o.push(s|t<<7|2<<14,s|t<<7|4<<14,s|t<<7|3<<14)}else o.push(s|t<<7|c<<17)}
for(n=0;n<64;n++){s=SQ[n];p=B[s]*sd;if(p<=0)continue;if(p===1){t=s+up;if(!B[t]){if(!caps||t>>4===l)pw(s,t,0);if(!caps&&s>>4===h&&!B[t+up])o.push(s|(t+up)<<7|3<<17)}for(k=-1;k<2;k+=2){q=t+k;if(q&136)continue;if(B[q]*sd<0)pw(s,q,0);else if(q===ep)o.push(s|q<<7|1<<17)}}
else if(p===2||p===6){D=p===2?KN:KD;for(k=0;k<8;k++){t=s+D[k];if(t&136)continue;q=B[t]*sd;if(q<0||!q&&!caps)o.push(s|t<<7)}if(p===6&&!caps&&cas&(sd>0?3:12)&&!chk()){if(cas&(sd>0?1:4)&&!B[s+1]&&!B[s+2]&&!att(s+1,-sd))o.push(s|(s+2)<<7|2<<17);if(cas&(sd>0?2:8)&&!B[s-1]&&!B[s-2]&&!B[s-3]&&!att(s-1,-sd))o.push(s|(s-2)<<7|2<<17)}}
else for(k=0;k<8;k++){d=KD[k];if(p!==5&&(d===15||d===17||d===-15||d===-17)!==(p===3))continue;t=s+d;while(!(t&136)){q=B[t]*sd;if(!q){if(!caps)o.push(s|t<<7)}else{if(q<0)o.push(s|t<<7);break}t+=d}}}return o}
/* makes a move. false = the own king is left in check, and then the move has been taken back */
function make(m){var a=m&127,b=m>>7&127,pr=m>>14&7,k=m>>17,p=B[a],c=B[b],u=U[sp]||(U[sp]={});u.m=m;u.c=c;u.p=p;u.cas=cas;u.ep=ep;u.half=half;u.h1=h1;u.h2=h2;u.mg=mg;u.eg=eg;u.ph=ph;HS[sp++]=h1;half=c||p===sd?0:half+1;if(c)del(b);del(a);put(b,pr?pr*sd:p);if(k===1){del(b+16*sd)}else if(k===2){if(b>a){del(a+3);put(a+1,4*sd)}else{del(a-4);put(a-1,4*sd)}}
if(p===6*sd)K[sd>0?0:1]=b;if(ep>=0){h1^=Z1[6][ep];h2^=Z2[6][ep]}ep=k===3?a+b>>1:-1;if(ep>=0){h1^=Z1[6][ep];h2^=Z2[6][ep]}h1^=ZC[cas];h2^=ZD[cas];cas&=CM[a]&CM[b];h1^=ZC[cas];h2^=ZD[cas];h1^=ZS;h2^=ZT;sd=-sd;if(att(K[sd>0?1:0],sd)){undo();return false}return true}
function undo(){var u=U[--sp],m=u.m,a=m&127,b=m>>7&127,k=m>>17;sd=-sd;B[a]=u.p;B[b]=u.c;if(k===1)B[b+16*sd]=-sd;else if(k===2){if(b>a){B[a+3]=4*sd;B[a+1]=0}else{B[a-4]=4*sd;B[a-1]=0}}if(u.p===6*sd)K[sd>0?0:1]=a;cas=u.cas;ep=u.ep;half=u.half;h1=u.h1;h2=u.h2;mg=u.mg;eg=u.eg;ph=u.ph}
function load(g,seen){var j,x;B.fill(0);h1=h2=mg=eg=ph=sp=0;for(j=0;j<64;j++){x=g.b[j];if(x==='.')continue;p='PNBRQK'.indexOf(x.toUpperCase())+1;if(x>'a')p=-p;put((j>>3)*16+(j&7),p);if(p===6)K[0]=(j>>3)*16+(j&7);if(p===-6)K[1]=(j>>3)*16+(j&7)}sd=g.w?1:-1;cas=0;'KQkq'.split('').forEach(function(q,i){if(g.c.indexOf(q)>-1)cas|=1<<i});ep=g.e<0?-1:(g.e>>3)*16+(g.e&7);half=g.h;if(ep>=0){h1^=Z1[6][ep];h2^=Z2[6][ep]}h1^=ZC[cas];h2^=ZD[cas];if(sd<0){h1^=ZS;h2^=ZT}}
/* how good the position is for the player to move */
var PF=[new Int8Array(10),new Int8Array(10)],PB=[new Int8Array(10),new Int8Array(10)],PC_=[new Int8Array(10),new Int8Array(10)];
function ev(){var n,s,p,w,x,y,a=mg,e=eg,bw=0,bb=0,W=PF[0],V=PF[1],i,q,t,d,k,c;W.fill(9);V.fill(-1);PB[0].fill(-1);PB[1].fill(9);PC_[0].fill(0);PC_[1].fill(0);
for(n=8;n<56;n++){s=SQ[n];p=B[s];if(p===1){x=(s&7)+1;y=s>>4;if(y<W[x])W[x]=y;if(y>PB[0][x])PB[0][x]=y;PC_[0][x]++}else if(p===-1){x=(s&7)+1;y=s>>4;if(y>V[x])V[x]=y;if(y<PB[1][x])PB[1][x]=y;PC_[1][x]++}}
/* W = the front white pawn in each column, PB[1] = the black pawn furthest back */
for(n=0;n<64;n++){s=SQ[n];p=B[s];if(!p)continue;w=p>0;q=w?p:-p;x=(s&7)+1;y=s>>4;c=w?1:-1;if(q===1){if(w?PB[1][x-1]>=y&&PB[1][x]>=y&&PB[1][x+1]>=y||PF[1][x]<0&&0:PB[0][x-1]<=y&&PB[0][x]<=y&&PB[0][x+1]<=y){i=w?6-y:y-1;a+=c*[0,2,5,12,30,55,0][i];e+=c*([5,8,18,36,70,120,0][i])}if(!PC_[w?0:1][x-1]&&!PC_[w?0:1][x+1]){a-=c*11;e-=c*14}}
else if(q===3||q===4){t=0;for(k=0;k<4;k++){d=q===3?DB[k]:DR[k];i=s+d;while(!(i&136)){if(B[i]*c>0)break;t++;if(B[i])break;i+=d}}a+=c*(q===3?t*4-22:t*2-10);e+=c*(q===3?t*4-22:t*3-16);if(q===3){if(w)bw++;else bb++}else if(!PC_[w?0:1][x]){a+=c*(PC_[w?1:0][x]?12:24);e+=c*8}}
else if(q===6){t=0;for(k=-1;k<2;k++){if(x+k<1||x+k>8)continue;i=s-16*c;if(!(i+k&136)&&B[i+k]===c)t+=10;else if(!(i-16*c+k&136)&&B[i-16*c+k]===c)t+=6;else t-=PC_[w?0:1][x+k]?6:16}a+=c*t}}
for(x=1;x<9;x++){if(PC_[0][x]>1){a-=8;e-=18}if(PC_[1][x]>1){a+=8;e+=18}}if(bw>1){a+=24;e+=40}if(bb>1){a-=24;e-=40}
t=ph>24?24:ph;q=(a*t+e*(24-t))/24;/* far ahead with few pieces: drive the king to the edge and follow it */if(t<9&&(q>250||q<-250)){w=q>0?1:0;s=K[w];x=s&7;y=s>>4;k=Math.max(3-x,x-4)+Math.max(3-y,y-4);i=K[1-w];d=Math.abs((i&7)-x)+Math.abs((i>>4)-y);q+=(w?1:-1)*(k*12+(14-d)*6)}
return Math.round(q*sd)*(half>60?(110-half)/50:1)|0}
/* search */
var TN=1<<16,T1=null,T2,TM,TV,TD,nodes,budget,stop,KL=[],HI=new Int32Array(1<<14);
function rep(){for(var j=sp-2,n=0;j>=0&&n<half;j-=2,n+=2)if(HS[j]===h1)return true;return false}
function order(L,tm,ply){var S=[],n,m,c,a,b,k=KL[ply];for(n=0;n<L.length;n++){m=L[n];a=m&127;b=m>>7&127;c=B[b]<0?-B[b]:B[b];S.push(m===tm?1e9:c?1e7+c*100-Math.abs(B[a]):m>>14&7?9e6+(m>>14&7):k&&k[0]===m?8e6:k&&k[1]===m?7e6:HI[a|b<<7])}return S}
function pick(L,S,n){var b=n,j,t;for(j=n+1;j<L.length;j++)if(S[j]>S[b])b=j;t=L[b];L[b]=L[n];L[n]=t;t=S[b];S[b]=S[n];S[n]=t;return L[n]}
function quiet(al,be,ply){nodes++;var v=ev(),L,S,n,m,b;if(v>=be||ply>60)return v;b=v;if(v>al)al=v;L=gen(true);S=order(L,0,99);for(n=0;n<L.length;n++){m=pick(L,S,n);if(v+VM[Math.abs(B[m>>7&127])]+(m>>14&7?850:0)+180<al)continue;if(!make(m))continue;v=-quiet(-be,-al,ply+1);undo();if(v>b){b=v;if(v>al)al=v;if(v>=be)break}v=al>b?al:b}return b}
function ab(d,al,be,ply,nul){if(nodes>budget){stop=true;return 0}if(half>=100||rep())return 0;var c=chk();if(c)d++;if(d<=0||ply>50)return quiet(al,be,ply);nodes++;var i=(h1^sd)&TN-1,tm=0,v,L,S,n,m,b=-MATE,bm=0,a0=al,k,leg=0,q;if(T1[i]===h1&&T2[i]===h2){tm=TM[i];if(TD[i]>>2>=d&&Math.abs(TV[i])<MATE-200){v=TV[i];k=TD[i]&3;if(k===1||k===2&&v>=be||k===3&&v<=al)return v}}
if(nul&&!c&&d>2&&ph>6&&be<MATE-200&&be>-MATE+200&&ev()>=be){/* let the other move twice: if that is good enough, so is a real move */var e=ep,x=h1,y=h2,u=U[sp]||(U[sp]={});HS[sp++]=h1;if(ep>=0){h1^=Z1[6][ep];h2^=Z2[6][ep]}ep=-1;h1^=ZS;h2^=ZT;sd=-sd;k=half;half=0;v=-ab(d-3,-be,-be+1,ply+1,false);half=k;sd=-sd;sp--;ep=e;h1=x;h2=y;if(stop)return 0;if(v>=be)return be}
L=gen(false);S=order(L,tm,ply);for(n=0;n<L.length;n++){m=pick(L,S,n);q=!B[m>>7&127]&&!(m>>14&7);if(!make(m))continue;leg++;if(leg===1)v=-ab(d-1,-be,-al,ply+1,true);else{k=q&&!c&&leg>4&&d>2?1+(leg>14&&d>4?1:0):0;v=-ab(d-1-k,-al-1,-al,ply+1,true);if(v>al&&(k||v<be)&&!stop)v=-ab(d-1,-be,-al,ply+1,true)}undo();if(stop)return 0;if(v>b){b=v;bm=m;if(v>al)al=v;if(v>=be){if(q){k=KL[ply]||(KL[ply]=[0,0]);if(k[0]!==m){k[1]=k[0];k[0]=m}HI[(m&127)|(m>>7&127)<<7]+=d*d}break}}}
if(!leg)return c?-MATE+ply:0;T1[i]=h1;T2[i]=h2;TM[i]=bm;TV[i]=b;TD[i]=d<<2|(b>=be?2:b>a0?1:3);return b}
function out(m){var a=m&127,b=m>>7&127,k=m>>14&7,o={f:(a>>4)*8+(a&7),t:(b>>4)*8+(b&7)};if(k)o.p=sd>0?' PNBRQK'[k]:' pnbrqk'[k];return o}
function root(){return gen(false).filter(function(m){if(!make(m))return false;undo();return true})}
var LV=[{d:1,n:3000,r:90},{d:3,n:40000,r:14},{d:30,n:450000,r:0}];
/* earlier = the positions of the game, as keys, so that the third time is known */
function think(g,earlier,lv,R,n){var o=LV[lv],L,d=1,i=0,S,b=-MATE,al,top=[],t={done:false,best:null,depth:0,score:0};load(g);if(!T1){T1=new Int32Array(TN);T2=new Int32Array(TN);TM=new Int32Array(TN);TV=new Int16Array(TN);TD=new Int16Array(TN)}T1.fill(0);T2.fill(0);HI.fill(0);KL=[];nodes=0;stop=false;budget=n||o.n;L=KO_mix(root(),R);/* which moves lead to a position that has been there: worth a draw if it is the third time */
var twice=L.map(function(m){if(!earlier)return 0;var k=cpos(cdo(g,out(m)));return earlier.filter(function(x){return x===k}).length});var N=L.map(function(){return o.r?(R(2*o.r+1)-o.r):g.h<8&&earlier&&earlier.length<13?R(13)-6:0});S=L.map(function(){return 0});
t.best=L.length?out(L[0]):null;if(L.length<2){t.done=true;return t}
/* Easy now and then does not look at what the other can take */
var blind=!lv&&R(100)<22;
t.step=function(){if(t.done)return;load(g);var m=L[i],v;make(m);if(blind)v=-ev();else if(twice[i]>1)v=0;else{al=lv<2?-MATE:b===-MATE?-MATE:b-30;v=-ab(d-1,-MATE,-al,1,true);if(twice[i]===1&&v>0)v-=25}undo();if(stop){finish();return}S[i]=v;if(v>b)b=v;i++;if(i<L.length)return;
/* one depth done: sort for the next one */var q=L.map(function(m,k){return[S[k]+N[k],m,twice[k],N[k],S[k]]});q.sort(function(x,y){return y[0]-x[0]});L=q.map(function(x){return x[1]});twice=q.map(function(x){return x[2]});N=q.map(function(x){return x[3]});t.best=out(L[0]);t.score=q[0][4];t.depth=d;top=q;if(++d>o.d||b>MATE-200||b<-MATE+200&&d>4||nodes>budget*.6){t.done=true;t.nodes=nodes;return}i=0;b=-MATE};
/* the time is up in the middle of a depth: the moves already looked at were the best ones from before */
function finish(){var k,j=0;for(k=1;k<i;k++)if(S[k]+N[k]>S[j]+N[j])j=k;if(i>0)t.best=out(L[j]);t.done=true;t.nodes=nodes}return t}
function KO_mix(a,R){for(var i=a.length-1;i>0;i--){var j=R(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function perft(d){var L=gen(false),n=0,i;for(i=0;i<L.length;i++)if(make(L[i])){n+=d>1?perft(d-1):1;undo()}return n}
return{load:load,think:think,perft:perft,LV:LV,ev:ev,state:function(){return[h1,h2,mg,eg,ph,cas,ep,sd].join()},moves:function(){return root().map(out)},go:function(g,seen,lv,R,n){var t=think(g,seen,lv,R,n);while(!t.done)t.step();return t}}})();

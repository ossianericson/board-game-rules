/* baccarat (punto banco), without page access. Eight decks, all cards follow fixed rules, so nobody makes a choice after betting.
   Bets: p player, b banker, t tie. The smallest chip is 20, so the 5 % that the bank keeps on a banker win is always a whole number */
var BACMIN=20,BACD=8;
function bacval(c){var r=c%13;return r>8?0:r+1}
function bacsum(C){return C.reduce(function(t,c){return t+bacval(c)},0)%10}
function bacshoe(R){var a=[],i,j,t;for(i=0;i<52*BACD;i++)a.push(i%52);for(i=a.length-1;i>0;i--){j=R(i+1);t=a[i];a[i]=a[j];a[j]=t}return a}
/* does the banker with t points draw? x = value of the player's third card, or null when the player stood */
function bacdraw(t,x){if(x==null)return t<6;return t<3||t===3&&x!==8||t===4&&x>1&&x<8||t===5&&x>3&&x<8||t===6&&(x===6||x===7)}
/* one round from the shoe sh: {p, b: cards, w: who won, n: natural} */
function bacdeal(sh){var p=[],b=[],i,a,z,x=null;for(i=0;i<2;i++){p.push(sh.pop());b.push(sh.pop())}a=bacsum(p);z=bacsum(b);var n=a>7||z>7;if(!n){if(a<6){p.push(sh.pop());x=bacval(p[2])}if(bacdraw(z,x))b.push(sh.pop())}a=bacsum(p);z=bacsum(b);return{p:p,b:b,w:a>z?'p':z>a?'b':'t',n:n}}
/* what a bet gives back, the bet itself included */
function bacback(k,b,w){if(k===w)return k==='p'?2*b:k==='b'?b+b*19/20:9*b;return w==='t'?b:0}
/* craps. s = {pt point or 0, b bets per player, ch chips, h the bets laid since the last throw, for Undo}. Bets: pass, dont, odds (behind pass), field, p4 p5 p6 p8 p9 p10 (place).
   All payments are whole when bets are in tens, except 7:6 on 6 and 8, so there a chip of 10 counts as 12, as in a casino */
var CRAMIN=10,CRAN=[4,5,6,8,9,10];
function crastake(k,v){return k==='p6'||k==='p8'?v*6/5:v}
/* the largest odds: 3, 4 or 5 times the pass bet */
function cramax(pt){return pt===4||pt===10?3:pt===5||pt===9?4:5}
function crawhy(s,p,k,v){var b=s.b[p],t=crastake(k,v);if(t>s.ch[p])return'chips';if((k==='pass'||k==='dont')&&s.pt)return'line';if(k==='odds'){if(!s.pt)return'point';if(!b.pass)return'pass';if((b.odds||0)+t>b.pass*cramax(s.pt))return'max'}if(k[0]==='p'&&k!=='pass'&&!s.pt)return'place';return''}
function craput(s,p,k,v){if(crawhy(s,p,k,v))return false;var t=crastake(k,v);s.b[p][k]=(s.b[p][k]||0)+t;s.ch[p]-=t;s.h[p].push([k,t]);return true}
function craundo(s,p){var a=s.h[p].pop();if(!a)return false;s.b[p][a[0]]-=a[1];s.ch[p]+=a[1];if(!s.b[p][a[0]])delete s.b[p][a[0]];/* odds cannot stay without their pass bet, but pass can only be taken back before there is a point */return true}
/* bets that may be taken down at any time: everything except a pass or don't pass bet once there is a point */
function crafree(s,p){return Object.keys(s.b[p]).filter(function(k){return !(s.pt&&(k==='pass'||k==='dont'))})}
function cratake(s,p){crafree(s,p).forEach(function(k){s.ch[p]+=s.b[p][k];delete s.b[p][k]});s.h[p]=[]}
/* one bet meets a throw n with point pt. Returns [what comes back to the player, what stays on the table] */
function crabet(k,b,n,pt){var q=k[0]==='p'&&k!=='pass'?+k.slice(1):0;
if(k==='field')return n===2?[3*b,0]:n===12?[4*b,0]:n===3||n===4||n>8?[2*b,0]:[0,0];
if(k==='pass')return pt?n===pt?[2*b,0]:n===7?[0,0]:[0,b]:n===7||n===11?[2*b,0]:n<4||n===12?[0,0]:[0,b];
if(k==='dont')return pt?n===7?[2*b,0]:n===pt?[0,0]:[0,b]:n===2||n===3?[2*b,0]:n===12?[b,0]:n===7||n===11?[0,0]:[0,b];
if(k==='odds')return n===pt?[b+(pt===4||pt===10?2*b:pt===5||pt===9?b*3/2:b*6/5),0]:n===7?[0,0]:[0,b];
/* place: rests before there is a point. A win is paid and the bet stays */
if(!pt)return[0,b];return n===q?[q===4||q===10?b*9/5:q===5||q===9?b*7/5:b*7/6,b]:n===7?[0,0]:[0,b]}
/* the throw. s.w[p] = {d gain or loss, k [[bet, gain or loss]]}. Returns what happened: point, made, out (seven after a point), win or craps on the first throw, or '' */
function craroll(s,a,c){var n=a+c,pt=s.pt,r=pt?n===pt?'made':n===7?'out':'':n===7||n===11?'win':n<4||n===12?'craps':'point';
s.w=s.b.map(function(b,p){var o={d:0,k:[]};Object.keys(b).forEach(function(k){var x=b[k],z=crabet(k,x,n,pt),g=z[0]+z[1]-x;s.ch[p]+=z[0];if(z[1])b[k]=z[1];else delete b[k];if(g)o.k.push([k,g]);o.d+=g});return o});s.h=s.h.map(function(){return[]});
s.pt=r==='point'?n:r?0:pt;return r}

/* Bismarck score sheet without any page access, tested in Node.
Kinds: s spades, u turned-up trumps, f forehand names trumps, n no trumps, p pass (avoid tricks).
v = {k kinds each player must play once, f 1 if the order is fixed}. first = seat that deals deal 0. Seats 0-2 go clockwise.
g = list of deals {k kind, t [tricks per seat]}. */
function bisset(nine,turned,fixed){return{k:nine?[turned?'u':'f','n','p']:[turned?'u':'s','f','n','p'],f:fixed?1:0}}
function bisn(v){return 3*v.k.length}
function bisdeal(v,first,i){var d=(first+i)%3;return{d:d,f:(d+1)%3,k:v.f?v.k[Math.floor(i/3)]||null:null}}
function bisgoal(k,fore){return k==='p'?(fore?4:6):(fore?8:4)}
function bispts(k,f,t){return t.map(function(x,i){var y=x-bisgoal(k,i===f);return k==='p'?0-y:y})}
/* t as typed, q the seats in the order they were last touched: the seat outside the last two is worked out, null if impossible */
function bisfill(t,q){var r=[null,null,null],u=q.slice(-2);u.forEach(function(i){r[i]=t[i]});if(u.length===2){var x=16-t[u[0]]-t[u[1]];r[3-u[0]-u[1]]=x<0?null:x}return r}
function bisok(t){return t.length===3&&t.every(function(x){return Number.isInteger(x)&&x>=0&&x<17})&&t[0]+t[1]+t[2]===16}
/* kind -> number of the deal where forehand f plays it */
function bisused(v,first,g,f,skip){var o={};g.forEach(function(x,i){if(i!==skip&&bisdeal(v,first,i).f===f)o[x.k]=i});return o}
/* save deal i. If the same forehand already played that kind, the two deals trade kinds */
function bisput(v,first,g,i,k,t){var r=g.map(function(x){return{k:x.k,t:x.t.slice()}}),z=bisdeal(v,first,i),j=bisused(v,first,g,z.f,i)[k];if(j!=null&&g[i])r[j].k=g[i].k;r[i]={k:k,t:t.slice()};return r}
function bissum(v,first,g){return g.reduce(function(a,x,i){return bispts(x.k,bisdeal(v,first,i).f,x.t).map(function(y,s){return a[s]+y})},[0,0,0])}

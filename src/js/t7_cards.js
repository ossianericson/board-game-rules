/* Shared by the playable card games. No page access, tested in Node.
Each game is an object in SP with the same functions, so that one screen (t8_table.js) and one test (tests/cardlib.js) work for all:
start(o,R) -> state, deal 1 dealt. o has n (players), lv (0 easy, 1 normal) and the game's own choices
legal(s) -> all moves for the player in turn, or a representative list when there are too many
play(s,m,R) -> makes the move and returns true, or returns false and changes nothing
view(s,p) -> a copy where every card player p cannot see is -1. The computer and the screen only ever get this copy
cpu(v,lv,R) -> a move, from the view of the player in turn
cards(s) -> every card in the game, for the test
State: ver, n, lv, t = seat in turn (-1 = the table acts by itself, move ['go']), ph = 'spel', 'klar' (deal over, move ['ny'] deals again) or 'slut', h = hands, st = stock (top last), la = last action per seat, to = totals.
Cards: suit*13+rank as in the rest of the app (spades, hearts, diamonds, clubs; ace = 0). A second pack adds 54, jokers are 52 and 53. R(n) is a random number 0..n-1. */
var SP={},KO={
mix:function(a,R){for(var i=a.length-1;i>0;i--){var j=R(i+1),t=a[i];a[i]=a[j];a[j]=t}return a},
deck:function(R){var a=[];for(var i=0;i<52;i++)a.push(i);return KO.mix(a,R)},
fill:function(n,f){var a=[];for(var i=0;i<n;i++)a.push(typeof f==='function'?f(i):f);return a},
cp:function(o){if(!o||typeof o!=='object')return o;if(Array.isArray(o)){var a=new Array(o.length);for(var i=0;i<a.length;i++)a[i]=typeof o[i]==='object'?KO.cp(o[i]):o[i];return a}var r={};for(var k in o)r[k]=typeof o[k]==='object'?KO.cp(o[k]):o[k];return r},
/* value 2-14 with the ace high, suit 0-3 */
hi:function(c){var r=c%54%13;return r?r+1:14},su:function(c){return c%54/13|0},
/* hand order: spades, hearts, clubs, diamonds, so that the colors alternate. Highest first, or by rank */
sort:function(h,byrank){var O=[0,1,3,2];return h.slice().sort(function(a,b){var x=KO.hi(b)-KO.hi(a),y=O[KO.su(a)]-O[KO.su(b)];return byrank?x||y||a-b:y||x||a-b})},
rm:function(a,c){var i=a.indexOf(c);if(i<0)return false;a.splice(i,1);return true},
/* the usual view: other hands and the stock are hidden */
view:function(s,p){var v=KO.cp(s);v.h=v.h.map(function(h,i){return i===p?h:KO.fill(h.length,-1)});if(v.st)v.st=KO.fill(v.st.length,-1);v.me=p;return v},
pick:function(a,R){return a[R(a.length)]},
/* the move with the highest value. Ties are drawn */
best:function(M,f,R){var b=-1e9,o=[];M.forEach(function(m){var v=f(m);if(v>b+1e-9){b=v;o=[m]}else if(v>b-1e-9)o.push(m)});return o[o.length>1?R(o.length):0]},
flat:function(a){return [].concat.apply([],a)}};
KO.D52=KO.fill(52,function(i){return i});

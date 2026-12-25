/* Spider: piles 0-9 columns, 10-17 finished suits, 18 the stock. Cards 0-103, face down is -(card+1). n = suits in the game (1, 2 or 4): spf gives the card that is shown, 0-51 */
function spf(c,n){return(c/13|0)%n*13+c%13}
function spideal(k){var p=[],i,m=0;for(i=0;i<19;i++)p.push([]);for(i=0;i<54;i++)p[i%10].push(i>43?k[m++]:-(k[m++]+1));while(m<104)p[18].push(-(k[m++]+1));return p}
/* start of the run in one suit that ends the column */
function spirun(A,n){var i=A.length-1;while(i>0&&A[i-1]>=0&&crk(A[i-1])===crk(A[i])+1&&csu(spf(A[i-1],n))===csu(spf(A[i],n)))i--;return i}
function spipick(p,a,i,n){var A=p[a];return a<10&&i>=0&&i<A.length&&A[i]>=0&&i>=spirun(A,n)}
function spidrop(p,cs,to){var T=p[to];return to<10&&(!T.length||T[T.length-1]>=0&&crk(T[T.length-1])===crk(cs[0])+1)}
/* a column with a whole suit from king to ace at the end, or -1 */
function spidone(p,n){for(var i=0;i<10;i++){var A=p[i],m=A.length;if(m>12&&A[m-1]>=0&&!crk(A[m-1])&&spirun(A,n)<=m-13)return i}return -1}
/* may new cards be dealt? 1 yes, 0 the stock is empty, -1 a column is empty */
function spican(p){var e=0,k=0,i;if(!p[18].length)return 0;for(i=0;i<10;i++){k+=p[i].length;if(!p[i].length)e++}return e&&k>9?-1:1}
/* a useful move [from, card, to], [18,-1] to deal, or null */
function spihint(p,n){var b=null,bv=0,i,j,t,A,T,v,e=-1,c;for(t=0;t<10;t++)if(!p[t].length)e=t;for(i=0;i<10;i++){A=p[i];if(!A.length)continue;j=spirun(A,n);c=A[j];var up=j?A[j-1]:null,joins=up!=null&&up>=0&&crk(up)===crk(c)+1;for(t=0;t<10;t++){T=p[t];if(t===i||!T.length||!spidrop(p,[c],t))continue;var same=csu(spf(T[T.length-1],n))===csu(spf(c,n));if(joins&&!same)continue;v=(same?6+(T.length-spirun(T,n)):0)+(up==null?5:up<0?4:joins?0:1.5);if(v>bv){bv=v;b=[i,j,t]}}
if(e>=0&&up!=null){v=up<0?1.2-A.length*.02:joins?.1:.8;if(v>bv){bv=v;b=[i,j,e]}}}
if(bv<1&&spican(p)===1)return[18,-1];return b||(spican(p)===1?[18,-1]:null)}

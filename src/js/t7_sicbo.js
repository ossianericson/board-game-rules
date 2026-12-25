/* Sic bo, three dice. A bet is a key: s small, b big, x any triple, n1-n6 a number, d1-d6 a double, t1-t6 a triple, m4-m17 a sum, c12-c56 two numbers. sibback(key, amount, dice) = what comes back, the bet included, or 0 */
var SIBM={4:60,5:30,6:18,7:12,8:8,9:7,10:6,11:6,12:7,13:8,14:12,15:18,16:30,17:60},SIBMIN=10;
function sibkeys(){var o=['s','b','x'],i,j;for(i=1;i<7;i++)o.push('n'+i,'d'+i,'t'+i);for(i=4;i<18;i++)o.push('m'+i);for(i=1;i<7;i++)for(j=i+1;j<7;j++)o.push('c'+i+j);return o}
/* how many times the bet is won, or 0 */
function sibpay(k,D){var n=[0,0,0,0,0,0,0],t=D[0]+D[1]+D[2],a=+k.slice(1),y=D[0]===D[1]&&D[1]===D[2];D.forEach(function(x){n[x]++});switch(k[0]){case 's':return !y&&t<11?1:0;case 'b':return !y&&t>10?1:0;case 'x':return y?30:0;case 'n':return n[a];case 'd':return n[a]>1?10:0;case 't':return n[a]>2?180:0;case 'm':return t===a?SIBM[a]:0;case 'c':return n[+k[1]]&&n[+k[2]]?5:0}return 0}
function sibback(k,v,D){var p=sibpay(k,D);return p?v*(p+1):0}

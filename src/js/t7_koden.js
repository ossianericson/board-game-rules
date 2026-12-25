/* Code breaker (Knäck koden). A code and a guess are lists of n symbols, 0 to k-1. rep 1 = the same symbol may come more than once. No page access, tested in Node */
var KOD={make:function(o,R){var a=[],b=[],i;for(i=0;i<o.k;i++)a.push(i);for(i=0;i<o.n;i++)b.push(o.rep?R(o.k):a.splice(R(a.length),1)[0]);return b},
/* [right symbol in the right place, right symbol in the wrong place]. Each symbol in the code counts once */
mark:function(c,g){var r=0,w=0,a=[],b=[],i;for(i=0;i<c.length;i++)if(c[i]===g[i])r++;else{a[c[i]]=(a[c[i]]||0)+1;b[g[i]]=(b[g[i]]||0)+1}for(i in b)w+=Math.min(b[i],a[i]||0);return[r,w]},
/* the codes that agree with every answer so far. H = [[guess, answer]] */
left:function(o,H){var out=[],c=[];(function go(){var i;if(c.length===o.n){if(H.every(function(h){var m=KOD.mark(c,h[0]);return m[0]===h[1][0]&&m[1]===h[1][1]}))out.push(c.slice());return}for(i=0;i<o.k;i++){if(!o.rep&&c.indexOf(i)>-1)continue;c.push(i);go();c.pop()}})();return out},
rows:function(o){return o.n===4?10:12}};

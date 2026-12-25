// Golf solitaire: one step up or down, the king, whole games
const T=require('./patlib.js'),{eq,C}=T,G=T.load('golfpat');let s={p:G.deal([...Array(52).keys()]),o:{w:0},x:0};
eq('deal',s.p.map(a=>a.length),[5,5,5,5,5,5,5,1,16]);
const d=(t,c,w)=>{const p=Array.from({length:9},()=>[]);p[7]=C(t);return G.drop({p,o:{w}},C(c),7)};
eq('strict',[['5s','6h'],['5s','4d'],['5s','5h'],['5s','7h'],['Ks','Qh'],['Ks','Ah'],['Qs','Kh'],['As','Kh'],['As','2h']].map(x=>d(...x,0)),[true,true,false,false,false,false,true,false,true]);
eq('easier',[['5s','6h'],['Ks','Qh'],['Ks','Ah'],['As','Kh'],['5s','7h']].map(x=>d(...x,1)),[true,true,true,true,false]);
eq('only the last card',[G.pick(s,0,4),G.pick(s,0,3),G.pick(s,7,0)],[true,false,false]);
T.run('Golf solitaire',G,[{w:0},{w:1}],{games:400});T.done('Golf solitaire');

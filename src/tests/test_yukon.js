// Yukon: deal, moving groups, whole games
const T=require('./patlib.js'),{eq,C}=T,G=T.load('yukon'),P=T.L.PAT;let s={p:G.deal([...Array(52).keys()]),o:{},x:0};
eq('deal',s.p.map(a=>a.length),[1,6,7,8,9,10,11,0,0,0,0]);eq('five face up',s.p.slice(0,7).map(a=>a.filter(c=>c>=0).length),[1,5,5,5,5,5,5]);
const e=o=>{const p=Array.from({length:11},()=>[]);for(const i in o)p[i]=typeof o[i]==='string'?C(o[i]):o[i];return{p,o:{},x:0}},c=t=>C(t);
s=e({0:'8s',1:'7h Kc 2d',2:'7s',3:'8c'});eq('a group in any order',[G.pick(s,1,0),G.drop(s,c('7h Kc 2d'),0),G.drop(s,c('7h Kc 2d'),3),G.drop(s,c('7s'),0)],[true,true,true,false]);P.make(G,s,[1,0,0]);eq('all come along',s.p[0],c('8s 7h Kc 2d'));eq('only a king in an empty column',[G.drop(s,c('Kc 2d'),1),G.drop(s,c('2d'),1)],[true,false]);
s=e({0:[-4,...c('Ah')],7:'As'});eq('finished suits',[G.drop(s,c('Ah'),8),G.drop(s,c('2s'),7),G.drop(s,c('2h'),7),G.drop(s,c('2s 3h'),7)],[true,true,false,false]);P.make(G,s,[0,1,8]);eq('turned up',s.p[0],[3]);eq('a finished card stays',G.pick(s,8,0),false);
T.run('Yukon',G,[{}],{games:120});T.done('Yukon');

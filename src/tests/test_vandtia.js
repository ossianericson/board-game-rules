// Vändtia: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_vandtia.js'),G=SP.vandtia,{eq,C}=T,R=T.rng(3);
const S=(h,u,d,pile,o)=>{const H=h.map(C),U=u.map(C),Q=d.map(C),dc=C(pile),z=KO.flat(H.concat(U,Q)).concat(dc),st=o&&o.st?C(o.st):[];return Object.assign({ver:1,n:H.length,lv:1,sj:0,ch:0,h:H,u:U,d:Q,D:H.length-1,dc,ut:[...Array(52).keys()].filter(c=>!z.includes(c)&&!st.includes(c)),sw:0,t:0,la:H.map(()=>null),pl:H.map(()=>0),lp:[],tv:0,nr:0,ph:'spel'},o,{st})};
const p=(s,c)=>G.play(s,['p',C(c)],R),X=['','',''];
let s=S(['5s 5h 9h','3c 4c 6d'],['Ks','Qs'],['2s','2h'],'5d',{st:'8s 8h 8d'});eq('equal',p(s,'5s 5h'),true);eq('draw to 3',[s.h[0].length,s.t,s.st.length],[3,1,1]);eq('lower',p(s,'4c'),false);eq('take',G.play(s,['t'],R),true);eq('took all',[s.h[1].length,s.dc.length,s.t],[6,0,0]);eq('cannot take nothing',G.play(s,['t'],R),false);
s=S(['2s Ah 9h','3c 4c 6d'],['Ks','Qs'],['2c','2h'],'Ad');eq('2 on ace',p(s,'2s'),true);eq('anything on 2',p(s,'3c'),true);
s=S(['Ts Ah 9h','3c 4c 6d'],['Ks','Qs'],['2c','2h'],'Ad 3d');eq('10 turns',p(s,'Ts'),true);eq('plays again on nothing',[s.dc.length,s.t,s.tv,G.fits(s,C('9h')[0])],[0,0,1,true]);
s=S(['6s 6c 9h','3c 4c 6d'],['Ks','Qs'],['2c','2h'],'6h 3d 6d'.replace('3d ',''));p(s,'6s 6c');eq('four turn the pile',[s.dc.length,s.t],[0,0]);
s=S(['Ac','3c 4c 6d'],['Ks Kd','Qs'],['2c','2h'],'5d');p(s,'Ac');G.play(s,['t'],R);eq('table cards next',G.zone(s,0),'u');eq('two kings',p(s,'Ks Kd'),true);eq('then face down',G.zone(s,0),'d');G.play(s,['t'],R);eq('blind',G.legal(s),[['v',0]]);eq('nobody sees',G.view(s,0).d,[[-1],[-1]]);eq('2 is safe',G.play(s,['v',0],R),true);eq('out',[s.pl,s.ph],[[1,2],'slut']);
s=S(['','3c 4c 6d','8s'],['','Qs',''],['4d','2h','9d'],'5d');G.play(s,['v',0],R);eq('failed blind card',[s.h[0].length,s.dc.length,s.t,s.d[0].length],[2,0,1,0]);
s=S(['','3c 4c 6d'],['3d','Qs'],['4d','2h'],'5d');eq('table card does not fit',G.legal(s),[['t']]);G.play(s,['t'],R);eq('pile in hand, table card stays',[s.h[0].length,s.u[0].length],[1,1]);
s=S(['7s 3h 9h','3c 8c 6d'],['Ks','Qs'],['2c','2h'],'Jd',{sj:1});eq('see-through 7',p(s,'7s'),true);eq('8 under jack',p(s,'8c'),false);s=S(['7s 3h 9h','3c 8c 6d'],['Ks','Qs'],['2c','2h'],'Jd');eq('ordinary 7',p(s,'7s'),false);
s=S(['3h 4h 5h','3c 8c 6d'],['Ks','Qs'],['2c','2h'],'Jd',{ch:1,st:'9s Kh'});G.play(s,['c'],R);eq('lucky try',[s.dc.length,s.h[0].length,s.t],[2,3,1]);s=S(['3h 4h 5h','3c 8c 6d'],['Ks','Qs'],['2c','2h'],'Jd',{ch:1,st:'Kh 9s'});G.play(s,['c'],R);eq('failed try',[s.dc.length,s.h[0].length],[0,5]);
s=G.start({n:3,lv:1},R);{const a=s.h[0][0],b=s.u[0][1];eq('swap',[G.play(s,['b',a,b],R),s.h[0][0],s.u[0][1]],[true,b,a]);eq('no play yet',G.play(s,['p',[b]],R),false);G.play(s,['k'],R);G.play(s,['k'],R);G.play(s,['k'],R);eq('left of dealer',[s.t,s.sw],[(s.D+1)%3,0])}
T.games('Vändtia',G,KO,{games:4000,opt:g=>({n:2+g%3,lv:1,sj:g%5===1?1:0,ch:g%5===2?1:0}),rand:12,cap:8000});
for(const n of[2,3,4])T.strength('Vändtia '+n+' first out',G,{games:3000,opt:()=>({n,lv:1}),won:s=>[s.pl.indexOf(1)],fair:1/n});
{let w=0,N=3000;for(let g=0;g<N;g++){const z=G.start({n:4,lv:1},R),me=g%4;while(z.ph!=='slut')G.play(z,G.cpu(G.view(z,z.t),z.t===me?1:0,R),R);if(z.pl[me]===4)w++}console.log('Normal is last',(100*w/N).toFixed(1)+' % (by luck 25 %)');eq('seldom last',w/N<.2,true)}
T.done('Vändtia');

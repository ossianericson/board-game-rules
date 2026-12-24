// Uno: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_uno.js'),G=SP.uno,{eq}=T,R=T.rng(3);
// r5 = orange 5, b green.. : o b g p + value 0-9 s r t; w = wild, f = wild +4. A second copy gets a '
const K=t=>t.trim()?t.trim().split(/\s+/).map(x=>{const q=x.endsWith("'")?1:0;if(x[0]==='w')return 100+q;if(x[0]==='f')return 104+q;const c='obgp'.indexOf(x[0])*25,v=x[1];return v==='s'?c+19+q:v==='r'?c+21+q:v==='t'?c+23+q:v==='0'?c:c+ +v+9*q}):[];
const S=(h,top,o)=>{const H=h.map(K),dc=K(top),u=KO.flat(H).concat(dc),st=[...Array(108).keys()].filter(c=>!u.includes(c)),l=dc[dc.length-1];return Object.assign({ver:1,n:h.length,lv:1,gl:0,stk:0,til:0,gv:1,D:h.length-1,to:H.map(()=>0),h:H,dc,st,co:G.col(l),la:H.map(()=>null),kv:H.map(()=>0),di:1,dn:-1,w4:-1,pc:-1,hit:0,sh:null,pa:0,w:-1,gp:null,lft:null,t:0,ph:'spel'},o)};
const p=(s,c,co=-1,u=1)=>G.play(s,['p',K(c),co,u],R);
{const n={};for(let c=0;c<108;c++){const k=G.col(c)+'/'+G.val(c);n[k]=(n[k]||0)+1}eq('deck',[Object.keys(n).length,n['0/0'],n['1/5'],n['2/10'],n['3/11'],n['0/12'],n['-1/13'],n['-1/14'],[...Array(108).keys()].reduce((a,c)=>a+G.pt(c),0)],[54,1,2,2,2,2,4,4,4*(90+6*20)+400])}
let s=S(['o5 b5 g7 w','p1 p2','p3 p4'],'o9');eq('color',p(s,'o5'),true);eq('turn',s.t,1);s=S(['o5 b5 g7 w','p1 p2'],'o9');eq('no match',p(s,'g7'),false);eq('wild needs a color',p(s,'w'),false);eq('wild',p(s,'w',2),true);eq('green',s.co,2);
s=S(['b9 b1','p1 p2'],'o9');eq('same number',p(s,'b9'),true);
s=S(['os b1 b2','p1 p2','p3 p4'],'o9');p(s,'os');eq('skip',[s.t,s.la[1]],[2,['s']]);s=S(['or b1 b2','p1 p2','p3 p4'],'o9');p(s,'or');eq('reverse',[s.t,s.di],[2,-1]);s=S(['ot b1 b2','p1 p2','p3 p4'],'o9');p(s,'ot');eq('+2',[s.t,s.h[1].length],[2,4]);
for(const c of['os','or','ot']){s=S([c+' b1 b2','p1 p2'],'o9');p(s,c);eq('two players '+c,s.t,0)}
s=S(['f b1 b2','p1 p2','p3 p4'],'o9');p(s,'f',3);eq('waits',[s.t,s.w4,G.legal(s)],[1,0,[['a'],['c']]]);let z=KO.cp(s);G.play(z,['a'],R);eq('take 4',[z.t,z.h[1].length,z.co],[2,6,3]);z=KO.cp(s);G.play(z,['c'],R);eq('allowed: 6',[z.t,z.h[1].length,z.h[0].length],[2,8,2]);
s=S(['f o1 b2','p1 p2','p3 p4'],'o9');p(s,'f',3);G.play(s,['c'],R);eq('not allowed: other draws 4, challenger plays',[s.t,s.h[1].length,s.h[0].length,s.co],[1,2,6,3]);eq('only the challenger sees the hand',[G.view(s,1).sh.h,G.view(s,2).sh.h],[K('o1 b2'),[-1,-1]]);
s=S(['f b9 b2','p1 p2'],'o9');p(s,'f',3);G.play(s,['c'],R);eq('same number is fine',s.la[1],['c',0,6]);
s=S(['b1 b2','p1 p2'],'o9',{st:K('g3 o4')});G.play(s,['d'],R);eq('drawn card fits',[s.t,s.dn],[0,K('o4')[0]]);eq('only that card',p(s,'b1'),false);eq('keep it',G.play(s,['x'],R),true);eq('turn over',s.t,1);
s=S(['b1 b2','p1 p2'],'o9',{st:K('o4 g3')});G.play(s,['d'],R);eq('does not fit, turn over',s.t,1);s=S(['b1 b2','p1 p2'],'o9',{st:K('o4 g3 p7'),til:1});G.play(s,['d'],R);eq('draw until',[s.t,s.h[0].length],[0,5]);
s=S(['o1 b2','p1 p2'],'o9');p(s,'o1',-1,0);eq('forgot uno',s.h[0].length,3);
s=S(['ot','p1 pt w','g5 f'],'o9',{gl:500});p(s,'ot');eq('out on +2, next draws first',[s.lft[1].length,s.w,s.ph,s.to[0]>=1+20+50+5+50],[5,0,'klar',true]);s=S(['f','p1','g5'],'o9');p(s,'f',1);eq('out on +4',[s.lft[1].length,s.ph],[5,'slut']);
s=S(['ot b1 b2','pt p2 p5','p3 p4'],'o9',{stk:1});p(s,'ot');eq('stack waits',[s.t,s.hit,G.legal(s).length],[1,2,2]);eq('only +2',p(s,'p2'),false);p(s,'pt');eq('4 now',[s.t,s.hit,s.h[2].length],[2,4,2]);G.play(s,['a'],R);eq('takes 4',[s.t,s.h[2].length,s.hit],[0,6,0]);
s=S(['o7 b1 b2 b3','p1','p3 p4'],'o9',{sev:1,kv:[1,2,4]});eq('7 needs someone',[p(s,'o7'),G.play(s,['p',K('o7'),-1,1,0],R),G.play(s,['p',K('o7'),-1,1,3],R)],[false,false,false]);eq('one move per player',G.legal(s),[['p',K('o7'),-1,1,1],['p',K('o7'),-1,1,2],['d']]);eq('swap',G.play(s,['p',K('o7'),-1,0,1],R),true);eq('hands swapped, no uno needed',[s.h,s.kv,s.sm,s.t],[[K('p1'),K('b1 b2 b3'),K('p3 p4')],[2,1,4],[0,1],1]);
s=S(['o0 b1 b2','p1','p3 p4'],'o9',{sev:1});p(s,'o0');eq('0 to the left',s.h,[K('p3 p4'),K('b1 b2'),K('p1')]);s=S(['o0 b1 b2','p1','p3 p4'],'o9',{sev:1,di:-1});p(s,'o0');eq('0 the other way',[s.h,s.t],[[K('p1'),K('p3 p4'),K('b1 b2')],2]);
s=S(['o7','p1','p3 p4'],'o9',{sev:1});p(s,'o7');eq('last card 7 wins',[s.w,s.ph],[0,'slut']);s=S(['o7 b1','p1 p2'],'o9');p(s,'o7');eq('not without the rule',s.h[1],K('p1 p2'));
{const v=G.view(S(['o7 o5 b1 b2 b3','p1','p3 p4 p5 p6 p8 p9'],'o9',{sev:1}),0);eq('Normal takes the smallest hand',G.cpu(v,1,R),['p',K('o7'),-1,1,1])}{const v=G.view(S(['o7 o5 b1','p1 p2 p3 p4','p5 p6 p8 p9'],'o9',{sev:1}),0);eq('Normal keeps a small hand',G.cpu(v,1,R)[1],K('o5'))}
let f={};for(let i=0;i<6000;i++){z=G.start({n:4,lv:1,gl:0},R);const v=G.val(z.dc[0]);f[v]=1;if(v===14)eq('starts on +4',1,0);if(v===11)eq('reverse first',[z.t===z.D,z.di],[true,-1]);if(v===10)eq('skip first',z.t,(z.D+2)%4);if(v===12)eq('+2 first',[z.t,z.h[(z.D+1)%4].length],[(z.D+2)%4,9]);if(v===13)eq('wild first',[z.co,G.legal(z).length],[-1,4])}eq('all first cards seen',Object.keys(f).length,14);
T.games('Uno',G,KO,{games:3000,opt:g=>({n:2+g%5,lv:1,gl:g%4?0:200,stk:g%3===1?1:0,til:g%3===2?1:0,sev:g%4===1?1:0}),rand:12,cap:20000});
for(const n of[2,4,6])T.strength('Uno '+n,G,{games:2500,opt:()=>({n,lv:1,gl:200}),won:T.high,fair:1/n});
for(const n of[2,4])T.strength('Uno 7-0 '+n,G,{games:2500,opt:()=>({n,lv:1,gl:200,sev:1}),won:T.high,fair:1/n});
T.done('Uno');

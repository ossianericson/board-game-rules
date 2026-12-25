/* Sounds of dice (t6_dicewav.js), cards and chips (t6_fxwav.js), cut from real recordings. Off from the start, the choice is saved as "snd" and shared by all games.
   SND.btn(class) gives the button, SND.wire(element) makes the buttons in it work.
   SND.hits([[seconds from now, strength 0-1, kind, pitch]]) plays a roll: kind 0 on the table, 1 die against die. SND.hand(n), SND.land(n), SND.turn(n, strength) and SND.cup() give such lists: n dice in the hand before a throw, n dice that land at once, one turn of a hand that shakes n dice, a cup that is shaken and put down.
   SND.fx(kind, strength 0-1, seconds from now, pitch) plays one short sound without silencing the others: card (laid down), slide (drawn), sweep (a trick or a pile is taken), chip, mix (the pack is shuffled) and wood (a piece set down on a board: the knock of a die played slower). SND.deal(n), SND.pack(n) and SND.pay(n): n cards are dealt, the pack is shuffled and n cards dealt, n chips are paid out.
   SND.stop() silences the roll, SND.off() also lets go of the loudspeaker.
   A roll is mixed into one piece of sound before it is played (SND.blend), so it can be looked at in a test, and it is pressed together so that it is loud without breaking up.
   iPhone: "playback" is what makes it heard in silent mode, but it can pause music from other apps, so the sound engine lives only while a sound button is in sight. After a call, a locked screen or another app Safari may leave the engine silent for good, so it is thrown away when the page is hidden, and when a tap finds it standing still. Only a tap may start it */
var SND=(function(){var on=load('snd',0)===1,cx=null,node=null,W=null,RATE=24000,no=0,born=0,ck=null;
function dec(s){var b=atob(s),a=new Float32Array(b.length),i,y;for(i=0;i<a.length;i++){y=(b.charCodeAt(i)-128)/127;a[i]=(y<0?-1:1)*(Math.pow(256,Math.abs(y))-1)/255}return a}
function wav(){return W=W||DWV.map(function(l){return l.map(dec)})}
function blend(h,ran){var w=wav(),at=[-1,-1],was=[-1,-1],n=0,T=0,a,i;ran=ran||Math.random;
h=h.slice().sort(function(a,b){return a[0]-b[0]}).filter(function(x){var k=x[2]?1:0;if(x[0]<0||x[0]-at[k]<.012||n>79)return false;at[k]=x[0];n++;T=Math.max(T,x[0]);return true});a=new Float32Array(Math.ceil((T+.12)*RATE));
function lay(k,t,g,p){var i,j=Math.floor(ran()*(w[k].length-1)),s,b,f,q,o=Math.round(t*RATE);if(j>=was[k])j++;if(was[k]<0)j=Math.floor(ran()*w[k].length);was[k]=j;b=w[k][j];for(i=0;(s=i*p)<b.length-1&&o+i<a.length;i++){f=Math.floor(s);q=s-f;a[o+i]+=g*(b[f]*(1-q)+b[f+1]*q)}}
/* a die on the table also clicks a little, which is what a small loudspeaker plays best */
h.forEach(function(x){var v=Math.max(0,Math.min(1,x[1])),g=.14+.86*Math.pow(v,1.5),p=(.9+ran()*.22)*(x[3]||1);if(x[2])lay(1,x[0],.6*g,p);else{lay(0,x[0],g,p);lay(1,x[0],.26*g,p)}});
for(i=0;i<a.length;i++)a[i]=.95*Math.tanh(1.7*a[i]);return a}
function hand(n){var r=[],i,k=n<2?1:Math.min(6,2+n);for(i=0;i<k;i++)r.push([n<2?0:.2*(i+Math.random()*.6)/k,n<2?.3:.3+Math.random()*.35,1]);return r}
function land(n){var r=[],i;for(i=0;i<Math.min(n,5);i++)r.push([i*.05,.75,0],[i*.05+.03,.35,0],[i*.05+.085,.2,0]);return r}
function turn(n,v){for(var r=[],i=0,t=0;i<Math.min(5,1+n);i++){r.push([t,(.35+.6*v)*(.7+Math.random()*.3),1]);t+=.013+Math.random()*.016}return r}
function cup(){var r=[],t=0;while(t<.62){r.push([t,.35+.5*Math.abs(Math.sin(t*15))*(.6+.4*Math.random()),1,.8]);t+=.018+Math.random()*.03}r.push([.74,.95,0,.8],[.757,.5,1,.8],[.79,.3,1,.8]);return r}
/* without t: back to normal, unless dice are in sight. The timer uses it too */
function kind(t){try{if(navigator.audioSession)navigator.audioSession.type=t||(cx?'playback':'auto')}catch(e){}}
function go_(){try{var p=cx.resume();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function stop(){no++;if(node){try{node.stop()}catch(e){}node=null}}
function off(){stop();var c=cx;if(!c)return;cx=null;ck=null;FB={};try{var p=c.close();if(p&&p.catch)p.catch(function(){})}catch(e){}kind()}
function wake(){if(!on)return;var t=performance.now(),l=ck;if(cx){if(cx.state==='running'){ck=[cx.currentTime,t];if(!l||t-l[1]<300||(ck[0]-l[0])*2000>t-l[1])return}else if(cx.state==='suspended'&&t-born<700)return go_();off()}
var A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{kind('playback');cx=new A();born=t;ck=null;go_()}catch(e){cx=null}}
/* the engine needs a moment after the first tap. A roll that has begun by then is joined where it is, so that it still fits the movement */
function hits(h){if(!on||!cx||!h||!h.length)return 0;stop();var my=no,c=cx,t0=performance.now(),a=blend(h),b;try{b=c.createBuffer(1,a.length,RATE);b.getChannelData(0).set(a)}catch(e){return 0}
(function go(){if(my!==no||c!==cx)return;var l=(performance.now()-t0)/1000,s;if(l>a.length/RATE)return;if(c.state!=='running'){setTimeout(go,20);return}s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0,l>.03?l:0);node=s})();return h.length}
/* cards, chips and pieces. The same press as the dice, so that they are about as loud as one die (FG) */
var FB={},FL={},FG={card:.8,slide:.7,sweep:.6,mix:.6};
function fxs(k){return(k==='wood'?wav()[0]:FXW[k].map(dec)).map(function(x){var a=new Float32Array(x.length),i;for(i=0;i<a.length;i++)a[i]=.95*(FG[k]||1)*Math.tanh(1.7*x[i]);return a})}
function fx(k,v,t,p){if(!on||!cx)return 0;var c=cx,t0=performance.now(),B,j;try{B=FB[k]=FB[k]||fxs(k).map(function(a){var b=c.createBuffer(1,a.length,RATE);b.getChannelData(0).set(a);return b})}catch(e){return 0}
j=Math.floor(Math.random()*B.length);if(B.length>1&&j===FL[k])j=(j+1)%B.length;FL[k]=j;
(function go(){if(c!==cx)return;var l=(performance.now()-t0)/1000,s,g;if(c.state!=='running'){if(l<.7)setTimeout(go,20);return}s=c.createBufferSource();g=c.createGain();s.buffer=B[j];s.playbackRate.value=(p||1)*(k==='wood'?.62:1)*(.95+.1*Math.random());g.gain.value=v==null?1:v;s.connect(g);g.connect(c.destination);s.start(c.currentTime+Math.max(0,(t||0)-l))})();return 1}
function deal(n,t){for(var i=0;i<Math.min(n,8);i++)fx('slide',.7,(t||0)+i*.085)}
function pack(n){fx('mix',.8);deal(n,.55)}
function pay(n){for(var i=0,t=0;i<Math.min(n,8);i++){fx('chip',.6+.4*Math.random(),t);t+=.045+.05*Math.random()}}
function set(v){on=!!v;save('snd',on?1:0);if(on){wake();hits(hand(2).concat(land(2).map(function(x){return[x[0]+.24,x[1],x[2]]})))}else off();[].forEach.call(d.querySelectorAll('.snd'),mark)}
function mark(b){b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',X('Sound','Ljud'));b.title=on?X('Sound on','Ljud på'):X('Sound off','Ljud av');b.classList.toggle('on',on)}
function btn(c){return '<button type="button" class="snd '+(c||'')+'"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 9.500v5h3.500L11.500 19V5L6.500 9.500z" fill="currentColor"/><path class="s1" d="M14.500 9a4 4 0 010 6M17 6.500a7.500 7.500 0 010 11"/><path class="s0" d="M15 9.500l5 5M20 9.500l-5 5"/></svg></button>'}
function wire(e){var l=e.querySelectorAll('.snd');[].forEach.call(l,function(b){mark(b);b.onclick=function(){set(!on)}});if(l.length)wake()}
function seen(){return [].some.call(d.querySelectorAll('.snd'),function(b){return b.getClientRects().length>0})}
if(d.addEventListener){d.addEventListener('click',function(){if(!on)return;if(seen())wake();setTimeout(function(){if(cx&&!seen())off()},80)},true);d.addEventListener('visibilitychange',function(){if(d.hidden)off()});addEventListener('pagehide',off)}
return{btn:btn,wire:wire,hits:hits,hand:hand,land:land,turn:turn,cup:cup,stop:stop,off:off,kind:kind,blend:blend,fx:fx,fxs:fxs,deal:deal,pack:pack,pay:pay,on:function(){return on}}})();

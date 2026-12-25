# Shared by the screen tests of the dice games on t8_dice.js: STEP taps like a careless person, TB() is Seats with it
from seatlib import Seats
STEP="""()=>{if(document.querySelector('.pc'))return 'end';const q=s=>document.querySelector(s),g=q('#tb-g'),s=q('#tb-s'),pick=a=>a[Math.floor(Math.random()*a.length)];if(!g||g.textContent.startsWith('Hoppa')||g.textContent.startsWith('Skip'))return 'wait';const m=[...document.querySelectorAll('.tb-m [data-q]:not(:disabled):not(.ej)')],d=[...document.querySelectorAll('.tt-d .die[aria-pressed]')];if(m.length&&Math.random()<.6){pick(m).click();return 'tap'}if(d.length&&Math.random()<.5){pick(d).click();return 'tap'}if(!s.hidden&&!s.disabled&&Math.random()<.4){s.click();return 'tap'}if(!g.disabled){g.click();return 'tap'}if(m.length)pick(m).click();else if(d.length)pick(d).click();return 'wait'}"""
def TB(id,sv,en,**k):return Seats(id,sv,en,STEP,**k)
def base(P=('Anna','Bo'),**k):
    c=['red','blue','green','yellow','black','white'];n=len(P);r=dict(ver=1,n=n,P=[dict(n=x,c=c[i]) if x else dict(n='',c=c[i],cpu=1,lv=1) for i,x in enumerate(P)],T=[0]*n,L=[None]*n,t=0,ro=None,w='',ph='spel');r.update(k);return r

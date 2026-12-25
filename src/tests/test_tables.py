# Every table in the rules fits an iPhone without scrolling sideways, in both languages and with all expansions ticked
import sys
from pw import sync_playwright
from pathlib import Path
U='file://'+str(Path(__file__).resolve().parents[2]/'index.html');bad=[];errs=[]
LOOK="""l=>{let o=[],n=0;document.querySelectorAll('main.'+l+' details.g').forEach(d=>{d.open=true;for(let p=d.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;d.querySelectorAll('.cb').forEach(c=>c.checked=true);d.querySelectorAll('details.s').forEach(e=>{e.open=true;let b=e.querySelector('.b');b.querySelectorAll('table').forEach(t=>{n++;if(!b.clientWidth||t.getBoundingClientRect().width>b.clientWidth+1||t.parentElement.scrollWidth>t.parentElement.clientWidth+1)o.push(d.dataset.n+' / '+e.querySelector('summary').innerText+' '+Math.round(t.getBoundingClientRect().width)+'>'+b.clientWidth)})});d.open=false});return [n,o,document.documentElement.scrollWidth]}"""
with sync_playwright() as p:
    b=p.chromium.launch();N=set()
    for w in(375,390):
        pg=b.new_context(viewport={'width':w,'height':664},locale='sv-SE').new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.goto(U)
        for l in('sv','en'):
            pg.click('[for=%s]'%l);n,o,W=pg.evaluate(LOOK,l);N.add(n);v=n>150 and not o and W<=w
            print('ok' if v else 'FAIL',w,l,n,'tables',o[:6],W)
            if not v:bad.append((w,l))
        pg.context.close()
    if len(N)!=1:bad.append(('not the same number of tables in both languages',sorted(N)));print('FAIL',N)
    print('tables problems',bad,'errors',errs[:3])
sys.exit(1 if bad or errs else 0)

import os
from playwright.sync_api import sync_playwright
import sys
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='sv-SE');pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:err.append(m.text) if m.type=='error' else None);pg.goto(U)
    def game(n,tab=None):
        g=pg.locator('.sv .g[data-n="%s"]'%n)
        if not g.evaluate('e=>e.open'):g.locator('>summary').click()
        w=g.locator('.w')
        if not w.evaluate('e=>e.open'):w.locator('>summary').click()
        pg.wait_for_selector('.sv .g[data-n="%s"] #pk .mt'%n)
        if tab:pg.locator('.mt [data-v=%s]'%tab).click()
        return g
    def fill(c,f,v):pg.fill('input[data-c=%s][data-f=%s]'%(c,f),str(v))
    # Agricola: known sheet
    game('Agricola','score');print('chips0',pg.locator('.pcs').inner_text().split())
    for f,v in dict(fl=5,pa=3,gr=7,ve=2,sh=0,bo=3,ca=1,un=4,st=2,cl=0,so=4,fm=4,cd=9,bn=5,bg=1).items():
        if v:fill('red',f,v)
    print('Agricola red',pg.locator('[data-t=red]').first.inner_text(),'expect',4+3+3+2-1+2+1-4+2+8+12+9+5-3)
    pg.click('#np');fill('blue','fl',2);print(pg.locator('#rk').inner_text().replace('\n',' '))
    pg.locator('.sv .g[data-n="Agricola"] .chip',has_text='Farmers').click();print('moor field',pg.locator('input[data-f=ho]').count());pg.locator('.sv .g[data-n="Agricola"]').screenshot(path='/tmp/q0.png')
    pg.locator('.mt [data-v=round]').click()
    for i in range(4*3+3):pg.click('#rn')
    print('Agricola round',pg.locator('#rh').inner_text().replace('\n',' '),pg.locator('.stl li').count(),pg.locator('.nw').inner_text().replace('\n',' '));pg.locator('.sv .g[data-n="Agricola"]').screenshot(path='/tmp/q1.png')
    # Reload keeps
    pg.reload();game('Agricola','score');print('kept',pg.locator('[data-t=red]').first.inner_text());pg.click('#ng');pg.click('#ng');print('cleared',pg.locator('[data-t=red]').first.inner_text())
    def chk(n,vals,exp,chips=()):
        g=game(n,'score')
        for ch in chips:
            cb=g.locator('.cb[data-k="%s|%s"]'%(ch,n))
            if not cb.is_checked():g.locator('label[for=%s]'%cb.get_attribute('id')).click()
        cs=[pg.locator('[data-t]').nth(i).get_attribute('data-t') for i in range(pg.locator('[data-t]').count())]
        for i,v in enumerate(vals):
            if pg.locator('[data-s=%s]'%cs[i]).count():pg.click('[data-s=%s]'%cs[i])
            for f,x in v.items():
                e=pg.locator('input[data-c=%s][data-f=%s]'%(cs[i],f))
                if e.get_attribute('type')=='checkbox':e.set_checked(bool(x))
                else:e.fill(str(x))
        r=[pg.locator('[data-t=%s]'%cs[i]).first.inner_text() for i in range(len(vals))];print(n,r,exp,'' if [x.split()[0].replace('−','-') for x in r]==[str(e) for e in exp] else '<<<<<')
    chk('Ark Nova',[dict(ap=70,lo=59),dict(ap=40,lo=52)],[11,-12])
    chk('Brass: Birmingham',[dict(cl=10,ci=20,rl=30,ri=40,mb=4,ls=2)],[102])
    chk('Carcassonne',[dict(trk=50,ro=3,ci=4,mo=6,fa=2,gd=2,pg=1)],[50+3+4+6+6+20+4],['2. Traders & Builders'])
    chk('Concordia',[dict(vec=1,mo=57,juc=3,ho=8,sac=2,pr=7,mec=2,gd=4,mac=2,co=5,m1=2,m5=3,cc=1)],[5+24+14+16+20+6+15+7])
    chk('Dune: Imperium',[dict(trk=9,ei=1)],[10])
    chk('Hansa Teutonica: Big Box',[dict(trk=15,sk=2,ct=3,of=6,ky=3,me=15,bm=5)],[15+8+6+18+15+6])
    chk('Power Grid',[dict(ct=15,mo=20),dict(ct=15,mo=31)],[15,15]);print('  tie',pg.locator('#rk .res').inner_text())
    chk('Puerto Rico',[dict(vp=33,bd=20,gl=3,gs=2,re=10,fo=14,cu=1,ch=6)],[33+20+8+5+4+8+6])
    chk('The Quacks of Quedlinburg',[dict(trk=40,co=23,ru=5)],[46])
    chk('Terraforming Mars',[dict(tr=38,ms=2,a1=1,a2=1,gr=5,ct=4,cd=22)],[38+10+5+2+5+4+22])
    chk('Wingspan',[dict(bi=40,bo=5,go=12,eg=15,ca=4,tu=6,nf=3,ng=2,nw=0),dict(nf=3,ng=5),dict(nf=1,ng=0,nw=2)],[82+3+2,3+5,0+5],['Oceania Expansion'])
    pg.locator('.sv .g[data-n="Wingspan"]').screenshot(path='/tmp/q2.png')
    # rounds
    g=game('Hearts','score');[fill(x,'p',v) for x,v in zip(['red','blue','green','yellow'],[5,13,8,1])];print('Hearts chk',pg.locator('#ck').inner_text());fill('red','p',4);print('ok:',repr(pg.locator('#ck').inner_text()));pg.click('#sr')
    [fill(x,'p',v) for x,v in zip(['red','blue','green','yellow'],[0,26,26,26])];print('moon:',repr(pg.locator('#ck').inner_text()));pg.click('#sr');print(pg.locator('#rk').inner_text().replace('\n',' '));g.screenshot(path='/tmp/q3.png')
    pg.click('#ul');print('undone',pg.locator('[data-t=blue]').inner_text(),pg.locator('input[data-c=blue]').input_value())
    g=game('Plump','score');[fill(x,'b',v) for x,v in zip(['red','blue','green','yellow'],[3,3,2,2])];print('Plump',pg.locator('#ck').inner_text());fill('yellow','b',0);[fill(x,'t',v) for x,v in zip(['red','blue','green'],[3,4,3])];print(pg.locator('#ck').inner_text());g.screenshot(path='/tmp/q4.png');pg.click('#sr');print([pg.locator('[data-t]').nth(i).inner_text() for i in range(4)],pg.locator('#pk .ph2').first.inner_text())
    g=game('Chicago','score');fill('red','p',47);pg.click('#sr');print('Chicago',pg.locator('[data-t=red]').inner_text());fill('red','p',15);pg.locator('button[data-n=f-red-p]').click();print('neg',pg.locator('input[data-c=red]').input_value());pg.click('#sr');print(pg.locator('[data-t=red]').inner_text())
    g=game('Canasta','score');fill('red','me',300);fill('red','nc',1);fill('red','r3',4);pg.locator('[data-f=go][data-o="1"]').click();fill('red','hd',0);pg.click('#sr');print('Canasta',pg.locator('[data-t=red]').inner_text(),300+500+800+100)
    # every tab in every game: overflow + errors, both languages
    for lg in('sv','en'):
        pg.locator('[for=%s]'%lg).click();bad=[];n=0
        for i in range(pg.locator('.%s .w'%lg).count()):
            pg.evaluate("([l,i])=>{let w=document.querySelectorAll('.'+l+' .w')[i];if(w.closest('.g'))w.closest('.g').open=true;w.open=true}",[lg,i]);pg.wait_for_function("([l,i])=>document.querySelectorAll('.'+l+' .w')[i].contains(document.getElementById('pk'))",arg=[lg,i])
            for k in range(pg.locator('.mt button').count()):
                pg.locator('.mt button').nth(k).click();n+=1
                t=pg.locator('#pk').inner_text()
                o=pg.evaluate("()=>{let p=document.getElementById('pk').getBoundingClientRect(),b=[...document.querySelectorAll('#pk *')].filter(e=>!e.closest('svg')&&!e.closest('.tw')&&e.getBoundingClientRect().right>p.right+2);return [document.documentElement.scrollWidth,b.slice(0,2).map(e=>e.className+e.textContent.slice(0,20))]}")
                if o[0]>390 or o[1] or 'undefined' in t or 'NaN' in t:bad.append((pg.evaluate("document.getElementById('pk').parentNode.dataset.g"),k,o,'undefined' in t))
        print(lg,'views',n,'problems',bad)
    print('errors',err)

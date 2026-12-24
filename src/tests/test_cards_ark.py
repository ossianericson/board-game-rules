# Card lookup, Ark Nova: the card files against facts_ark.txt, then every number on two phone sizes in both languages, language switch and offline
import os,re,subprocess,sys,time
from pw import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..'))
import cards
U='file://'+os.path.abspath(os.path.join(H,'../../Board game rules.html')).replace(' ','%20')
fail=0
def ck(n,a,w=True):
    global fail
    if a!=w: fail+=1
    print(n,'ok' if a==w else ['FAIL',a if not isinstance(a,list) else a[:8],'want',w if not isinstance(w,list) else w[:8]])
def rows(f): return [l.rstrip('\n').split('|') for l in open(os.path.join(H,f),encoding='utf8') if l.strip() and l[0] not in '#@']
facts=rows('facts_ark.txt');EN=rows('../cards/ark_en.txt');SV=rows('../cards/ark_sv.txt');en,sv=[r for r in EN if r[5]=='base'],[s for r,s in zip(EN,SV) if r[5]=='base']
W=['%03d'%i for i in [*range(1,12),*range(101,133),*range(201,265),*range(401,529)]]
ck('235 numbers',len(W),235)
for l,x in(('en',en),('sv',sv),('facts',facts)): ck('all numbers in order, '+l,[r[0] for r in x],W)
ck('number, name, type, cost, icons and set as in the source',[r[:6] for r in en],[r[:6] for r in facts])
ck('nothing left in English',[r[0] for r,s in zip(EN,SV) for a,b in zip(r[6:],s[2:]) if a and a==b and not re.fullmatch(r'(\{\w+\} ?)+',a)],[])
# --- the texts read back to the code form of the facts, in each language
IC={'predator':'rovdjurs','herbivore':'växtätar','primate':'primat','reptile':'reptil','bird':'fågel','bear':'björn','africa':'afrika','asia':'asien','americas':'amerika','europe':'europa','australia':'australien','science':'research|forsknings','water':'vatten','rock':'sten'}
def need(t):
    r=[]
    for k,p in(('size',r'(?:size|storlek) (\d)'),('reptile-house',r'(\d) (?:places? in the reptile|plats(?:er)? i reptil)'),('aviary',r'(\d) (?:places? in the large bird|plats(?:er)? i stora fågel)'),('petting-zoo',r'(\d) (?:place in the petting|plats i klapp)'),
      ('by-rock',r'(\d) (?:rock space|stenrut)'),('by-water',r'(\d) (?:water space|vattenrut)'),('border',r'(\d) (?:border|kantrut)'),('rep',r'(\d) (?:reputation|rykte)'),('max',r'(?:At most|Högst) (\d+) '),('partner',r'(\d) partner')):
        r+=[f'{k}:{v}' for v in re.findall(p,t)]
    for k,p in IC.items(): r+=[f'{k}:{v}' for v in re.findall(rf'(\d) (?:{k}|{p}) ?(?:icon|symbol)',t,re.I)]
    if re.search(r'partner zoo in|partnerzoot i',t,re.I): r.append('partner')
    for k in('Animals','Sponsors'):
        if re.search(rf'{k} (?:card on side|på sida) II',t): r.append(k.lower()+'2')
    return sorted(r)
def points(t): return ','.join(f'{k}:{v}' for k,p in(('appeal','appeal|attraktion'),('cons','conservation|naturvård'),('rep','reputation|rykte')) for v in re.findall(rf'(\d+) (?:{p})',t))
def steps(t): # "5 conservation points with 5 Africa icons // 3 with 4"
    return ' '.join(f'{b}:{a}' for a,b in re.findall(r'(\d+)(?: [a-zåäö]+)*? (?:with|med) (\d+)',t))
AB={'pilfering':'pilfering','sunbathing':'sunbathing'}
def abil(t):
    r=[]
    for p in t.split(' // '):
        m=re.match(r"([A-Z][a-zA-Z-]*(?: [A-Z][a-z]+)*)(?: (\d))?(?: \((\w+)\))?: (.*)",p)
        if not m or m[1] in('Solo','Ensam'): continue
        n,v,o,x=m[1].lower(),m[2],m[3],m[4];a=n+(f'({o.lower()})' if o else '')+(' '+v if v else '')
        if n=='inventive': a+='(bear)' if re.search('bear|björn',x) else '(primary)' if 'prima' in x else ''
        # the number after the name is the number in the explanation
        if v and not(v=='1' and n in('hunter','sprint') or n in('hypnosis','pilfering','snapping')) and not re.search(r'(?<!\d)'+v+r'(?!\d)',x): a+=' ?'
        if o and n!='iconic animal' and o not in x or n=='iconic animal' and not re.search(IC[o.lower()]+'|'+o,x,re.I): a+=' ??'
        r.append(a)
    return ', '.join(r)
def N(s): return sorted(map(int,re.findall(r'\d+',s)))
for l,x,a in(('en',en,6),('sv',sv,2)):
    R=[(f,r[a:]) for f,r in zip(facts,x)];bad=[]
    def cmp(what,got): ck(f'{what}, {l}',got,[])
    an=[q for q in R if q[0][2]=='a'];sp=[q for q in R if q[0][2]=='s'];pr=[q for q in R if q[0][2] in 'bk'];fi=[q for q in R if q[0][2]=='f']
    cmp('128 animals: enclosure and requirements',[(f[0],need(t[0]),f[6]) for f,t in an if need(t[0])!=sorted(f[6].split(','))]+[len(an)][128==len(an):])
    cmp('animals: appeal, conservation, reputation',[(f[0],points(t[1]),f[7]) for f,t in an if points(t[1])!=f[7]])
    cmp('animals: abilities and their numbers',[(f[0],abil(t[2]),f[8]) for f,t in an if abil(t[2])!=f[8]])
    cmp('64 sponsors: requirements',[(f[0],need(t[0]),f[6]) for f,t in sp if need(t[0])!=sorted(filter(None,f[6].split(',')))]+[len(sp)][64==len(sp):])
    END=r'(?:At the end|I slutet): (.*)'
    cmp('sponsors: points',[(f[0],points(re.sub(END,'',t[1])),f[7]) for f,t in sp if points(re.sub(END,'',t[1]))!=f[7]])
    cmp('sponsors: numbers at the end of the game',[(f[0],m,f[8]) for f,t in sp for m in [N(''.join(re.findall(END,t[1])))] if m!=N(f[8].split('/')[1])])
    cmp('sponsors: numbers in the effect',[(f[0],m,f[8]) for f,t in sp for m in [N(re.sub(r'\((?:Pouch|Perception|Sunbathing) \d\)|\(113 \w+ 122\)|, (?:not|inte) 5,','',t[2]))] if m!=N(f[8].split('/')[0])])
    REL=lambda t:' '.join([f'{"".join(re.findall(chr(92)+"d",b))}:{b0}' for b0,b in re.findall(r'(\d) [^/]*?((?:size|storlek) [^/]*)',t)]+['rep:'+v for v in re.findall(r'(\d) (?:reputation|rykte) (?:when|när)',t)])
    def lv(f,t): i=int(f[0]);return REL(t) if 113<=i<=122 else ' '.join('+'.join(re.findall(r'\d',p)) for p in t.split(' // ')) if 123<=i<=127 else steps(t)
    cmp('32 projects: levels',[(f[0],lv(f,t[1]),f[7]) for f,t in pr if lv(f,t[1])!=f[7]]+[len(pr)][32==len(pr):])
    cmp('projects: the right icon',[f[0] for f,t in pr if f[4] and not re.search(f[4]+'|'+IC[f[4]]+({'bird':'|fågel','primate':'|primat'}.get(f[4],'')),t[0],re.I) and not re.search({'predator':'rovdjur','herbivore':'växtätare'}.get(f[4],'§'),t[0])])
    cmp('11 final scoring cards',[(f[0],t[1]) for f,t in fi if (' '.join(map(str,re.findall(r'\d+',t[1]))) if f[0] in('004','009') else steps(t[1]))!=f[7]]+[len(fi)][11==len(fi):])
import cards_ark_mw
cards_ark_mw.run([r for r in EN if r[5]=='mw'],[s for r,s in zip(EN,SV) if r[5]=='mw'],rows('facts_ark_mw.txt'),en,rows,ck)
RPL=[q[0] for q in rows('facts_ark_replaced.txt')]
K=cards.load()['Ark Nova'];ck('numbers, notes and lines alike in both languages',len(K['c']),314)
# --- the search box
g='Ark Nova'
def go(pg,l,u=U,g=g):
    pg.goto(u);pg.locator(f'[for={l}]').click();pg.locator(f'.{l} .g[data-n="{g}"]>summary').click();return pg.locator(f'.{l} .g[data-n="{g}"] .kx')
def shown(k): return [' '.join(t.split()) for t in k.locator('.kx-c h4').all_inner_texts()]
WIDE="k=>[document.documentElement.scrollWidth-innerWidth,[...k.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>k.getBoundingClientRect().right+.5||e.tagName!=='INPUT'&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.className+':'+e.textContent.slice(0,40))]"
SPLIT="k=>[...k.querySelectorAll('.kx-c h4 b')].some(b=>{b.style.overflowWrap='normal';const r=b.scrollWidth>b.clientWidth;b.style.overflowWrap='';return r})"
def head(r,l): return ' '.join(filter(None,[r[0],r[1],r[3] and {'a':f'{r[3]} '+('pengar' if l=='sv' else 'money'),'s':('Nivå ' if l=='sv' else 'Level ')+r[3]}[r[2]]]))
def full(r,l,x): # the whole text of the card, notes written out
    a=x[2:] if l=='sv' else x[6:];return [' '.join(re.sub(r'\{(\w+)\}',lambda m:K['note'][m[1]][l=='sv'],s).replace(' // ',' ').split()) for s in a if s]
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    for w,h in((390,664),(320,568)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)))
        for l in('en','sv'):
            k=go(pg,l);i=k.locator('input');wrong=[];wide=[];split=[];ck(f'{w} {l}: digit keypad',i.get_attribute('inputmode'),'numeric')
            for n in sorted({r[0] for r in EN}):
                i.fill(n);q=shown(k);t=' '.join(k.locator('.kx-r').inner_text().split());G=[(r,s) for r,s in zip(EN,SV) if r[0]==n]
                if q!=[head(r,l) for r,s in G] or '{' in t or 'undefined' in t: wrong.append((n,q))
                for r,s in G:
                    for f in full(r,l,s if l=='sv' else r):
                        if f not in t: wrong.append((n,f))
                b2=[' '.join(x.split()) for x in k.locator('.kx-q').all_inner_texts()]
                if b2!=(([ 'Byts ut mot ett nytt kort i Marine Worlds','Ersätter kortet i grundspelet'] if l=='sv' else ['Replaced by a new card in Marine Worlds','Replaces the card in the base game']) if n in RPL else []): wrong.append((n,b2))
                if pg.evaluate(SPLIT,k.element_handle()): split.append(G[-1][0][1])
                z=pg.evaluate(WIDE,k.element_handle())
                if z!=[0,[]]: wide.append((n,z))
                if n in('009','113','227','401','469','483','137','543','552'): k.screenshot(path=f'/tmp/ark_{w}_{l}_{n}.png')
            ck(f'{w} {l}: all numbers give the right cards, the whole text and what is replaced',wrong,[]);ck(f'{w} {l}: nothing sticks out',wide[:3],[]);ck(f'{w} {l}: no name is split inside a word',split,[])
        c.close()
    c=b.new_context(viewport={'width':390,'height':664});pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));k=go(pg,'sv');i=k.locator('input')
    ck('hint','001–017' in k.inner_text() and '401–560' in k.inner_text());ck('list of replaced cards',k.locator('.kx-rl').inner_text(),'Marine Worlds byter ut 18 kort i grundspelet: '+', '.join(RPL)+'.');k.screenshot(path='/tmp/ark_hint.png')
    for v in('1','01','001'): i.fill(v);ck(v+' is 001, old and new',shown(k),['001 Large Animal Zoo']*2)
    for v in('18','140','281','400','561'): i.fill(v);ck(v+' is unknown',k.locator('.kx-no').inner_text(),f'Inget kort har nummer {v}. Här finns 001–017, 101–139, 201–280, 401–560.')
    i.fill('482');k2=pg.locator(f'.en .g[data-n="{g}"] .kx');ck('Swedish','vattenruta' in k.inner_text())
    pg.locator('[for=en]').click();ck('language switch keeps the card',[k2.is_visible(),k2.locator('input').input_value(),shown(k2),'water space' in k2.inner_text()],[True,'482',['482 Anaconda 13 money'],True])
    pg.locator('[for=sv]').click();ck('and back',[shown(k),'vattenruta' in k.inner_text()],[['482 Anaconda 13 pengar'],True]);pg.locator('[for=en]').click()
    k2.locator('[data-m=t]').click();i=k2.locator('input')
    for v,w0 in(('galapagos','481'),('waza small','228'),('naturalists','006'),('grevys','429'),('lion','402'),('new world','264'),('bird of paradise','518')): i.fill(v);ck('name '+v,shown(k2)[0][:3],w0)
    ck('Terraforming Mars has its own box',pg.locator('.en .g[data-n="Terraforming Mars"] .kx input').input_value(),'')
    c.close();c=b.new_context(java_script_enabled=False);pg=c.new_page();pg.goto(U);ck('hidden without JavaScript',pg.locator('.kx:visible').count(),0);c.close()
    srv=subprocess.Popen(['python3','-m','http.server','8131','--bind','127.0.0.1','-d',os.path.abspath(os.path.join(H,'../..'))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        c=b.new_context(viewport={'width':390,'height':664});pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.goto('http://127.0.0.1:8131/');pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.wait_for_timeout(500);srv.terminate();srv.wait()
        for l,x in(('sv',sv),('en',en)):
            k=go(pg,l,'http://127.0.0.1:8131/');bad=[]
            for r in EN[::9]:
                k.locator('input').fill(r[0])
                if head(r,l) not in shown(k): bad.append(r[0])
            ck('offline '+l,bad,[])
    finally: srv.poll() is None and srv.terminate()
    ck('no script errors',er,[])
print('FAIL' if fail else 'all ok',fail);sys.exit(1 if fail else 0)

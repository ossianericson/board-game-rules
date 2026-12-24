# Card lookup: the card files against the facts from the source, then the search box on phones, both languages, offline
import os,re,subprocess,sys,time
from pw import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..'))
import cards
F=os.path.join(H,'../../Board game rules.html');U='file://'+os.path.abspath(F).replace(' ','%20')
fail=0
def ck(n,a,w=True):
    global fail
    if a!=w: fail+=1
    print(n,'ok' if a==w else ['FAIL',a,'want',w])
def rows(f): return [l.rstrip('\n').split('|') for l in open(os.path.join(H,f),encoding='utf8') if l.strip() and l[0] not in '#@']
# --- Terraforming Mars: cost, tags, set, requirement and points read back from the texts in each language and compared with facts_tm.txt and facts_tm_exp.txt
facts=rows('facts_tm.txt')+(rows('facts_tm_exp.txt') if os.path.exists(os.path.join(H,'facts_tm_exp.txt')) else []);en=rows('../cards/tm_en.txt');sv=rows('../cards/tm_sv.txt')
R=lambda p,a,b,w:[p+str(i).zfill(w) for i in range(a,b+1)]
# the cards of each set: numbers in order, how many corporations
SETS=[(('base','ce'),R('',1,208,3),13),(('pr',),R('P',1,42,2),5),(('vn',),R('',213,261,3),5),(('co',),R('C',1,49,2),5),(('tu',),R('T',1,16,2),5),(('p2',),R('P',43,91,2),5)]
HAVE={r[5] for r in en};SETS=[q for q in SETS if q[0][0] in HAVE];ck('tm: no unknown set',HAVE-{k for q in SETS for k in q[0]},set())
for l,x in(('en',en),('sv',sv)):
    for k,W,c in SETS:
        q=[r for r,e in zip(x,en) if e[5] in k];ck(f'tm {k[0]}: numbers in order, '+l,[r[0] for r in q if r[0]!='-'],W);co=[r[1].lower() for r in q if r[0]=='-'];ck(f'tm {k[0]}: corporations, '+l,len(co),c)
ck('tm: number, name, color, cost, tags, set as in the source',[(r[:6],f[:6]) for r,f in zip(en,facts) if r[:6]!=f[:6]]+[len(en)-len(facts)],[0]);ck('tm: 71 Corporate Era projects',sum(r[5]=='ce' and r[0]!='-' for r in en),71)
ck('tm: nothing left in English',[r[0]+r[1] for r,z in zip(en,sv) for a,b in zip(r[6:],z[2:]) if a and a==b and re.search('[a-zåäö]{2}',re.sub(r'\{\w+\}','',a))],[])
def n0(s): return s.replace('−','-').replace('+','')
TG={'science':'science|vetenskap','power':'power|energi','jovian':'jovian|jupiter','earth':'earth|jord','venus':'venus','plant':'plant|växt','animal':'animal|djur','microbe':'microbe|mikrob'}
PA='reds|unity|scientists|greens|kelvinists|mars first'
def req(t):
    t=n0(t.lower());m=re.match(f'({PA}) (?:rules?|styr), (?:or you have 2 delegates there|eller så har du 2 delegater där)',t)
    if m: return 'party:'+m[1].split()[0]
    if re.fullmatch('you are chairman|du är ordförande',t): return 'chairman:true'
    m=re.match(r'(?:you lead at least|du leder minst) (\d+) part',t)
    if m: return 'partyleader:'+m[1]
    t=re.split(r', and |, och ',t)[0];mx=',max' if re.search('at most|högst',t) else '';m=re.search(r'-?\d+',t);v=m and m.group()
    if not t: return ''
    if t.count('1 ')>1: return ','.join('tag:'+k for k in('plant','animal','microbe','venus','earth','jovian') if re.search('1 ('+TG[k]+')',t))
    if t.startswith('tr '): return 'tr:'+v
    if '%' in t: return ('venus' if 'venus' in t else 'oxygen' if re.search('oxygen|syre',t) else '?')+f':{v}{mx}'
    if '°c' in t: return f'temperature:{v}{mx}'
    if re.search(r'\d (oceans|hav)',t): return f'oceans:{v}{mx}'
    if 'produ' in t: return 'production:'+('titanium' if 'titan' in t else 'steel')+',count:1'
    if re.search('floaters|svävare',t): return f'floaters:{v}{mx}'
    if re.search('colony|koloni',t): return f'colonies:{v or 1}{mx}'+(',cities:1' if re.search('city|stad',t) else '')
    if re.search('greenery|grönyta',t): return 'greeneries:1'
    if re.search('cities|städer',t): return f'cities:{v},all'
    for k,r in TG.items():
        if re.search(r'\d ('+r+')',t): return f'tag:{k}'+('' if v=='1' else f',count:{v}')
    return '?'
def pts(t):
    t=n0(t.lower());m=re.findall(r'-?\d+',t)
    if re.fullmatch(r'-?\d*',t): return t
    if re.search(' if | om ',t): return 'special'
    if re.search('colonies in play|kolonier i spel',t): return '{colonies:{colonies:{}},all:true,per:%s}'%m[1]
    if re.search('next to|intill',t): return ('{oceans:{}' if re.search('ocean|hav',t) else '{cities:{}')+',nexttothis:{}}'
    if 'jupiter' in t or 'jovian' in t: return '{tag:jovian}'
    if re.search('cities|städer',t): return '{cities:{},all:true,per:%s}'%m[1]
    return '{resourceshere:{}'+(',per:'+m[1] if len(m)>1 else '')+(',each:'+m[0] if m[0]!='1' else '')+'}'
for l,x,a in(('en',en,6),('sv',sv,2)):
    ck('tm: requirements, '+l,[(f[0],f[1],req(r[a]),f[6]) for r,f in zip(x,facts) if req(r[a])!=f[6]],[]);ck('tm: points, '+l,[(f[0],f[1],pts(r[a+1]),f[7]) for r,f in zip(x,facts) if pts(r[a+1])!=f[7]],[])
K=cards.load();ck('numbers, notes and lines alike in both languages',True)
# --- the search box
g='Terraforming Mars'
def go(pg,l,u=U):
    pg.goto(u);pg.locator(f'[for={l}]').click();pg.locator(f'.{l} .g[data-n="{g}"]>summary').click();return pg.locator(f'.{l} .g[data-n="{g}"] .kx')
def shown(k): return [' '.join(t.split()) for t in k.locator('.kx-c h4').all_inner_texts()]
WIDE="k=>[document.documentElement.scrollWidth-innerWidth,[...k.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>k.getBoundingClientRect().right+.5||e.tagName!=='INPUT'&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.className+':'+e.textContent.slice(0,40))]"
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    for w,h in((390,664),(320,568)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)))
        for l in('en','sv'):
            k=go(pg,l);i=k.locator('input');wrong=[];wide=[]
            ck(f'{w} {l}: digit keypad',i.get_attribute('inputmode'),'numeric')
            SN={a:v[l=='sv'] for a,v in K['Terraforming Mars']['set'].items()}
            head=lambda r:' '.join(filter(None,[r[0].replace('-',''),r[1],r[3] and ('Start ' if r[2]=='c' else '')+r[3]+' M€']));num=lambda n:re.fullmatch(r'([A-Z]*)0*(\d+)',n).groups()
            NUM=[r for r in en if r[0]!='-']
            for d0 in sorted({num(r[0])[1] for r in NUM},key=int):
                i.fill(d0);G=sorted((r for r in NUM if num(r[0])[1]==d0),key=lambda r:num(r[0])[0]);q=shown(k);t=' '.join(k.locator('.kx-r').inner_text().split())
                if q!=[head(r) for r in G] or '{' in t or 'undefined' in t: wrong.append((d0,q))
                for r in G:
                    z=sv[en.index(r)][2:] if l=='sv' else r[6:]
                    for f in z:
                        f=' '.join(re.sub(r'\{(\w+)\}',lambda m:K['Terraforming Mars']['note'][m[1]][l=='sv'],f).replace(' // ',' ').split())
                        if f not in t: wrong.append((r[0],f))
                if [x for x in k.locator('.kx-s').all_inner_texts()]!=[SN[r[5]] for r in G]: wrong.append((d0,'set'))
                z=pg.evaluate(WIDE,k.element_handle())
                if z!=[0,[]]: wide.append((d0,z))
                if d0 in('1','88','43'): k.screenshot(path=f'/tmp/tm_{w}_{l}_{d0}.png')
            ck(f'{w} {l}: all {len(NUM)} numbers give the right cards, costs, sets and whole texts',wrong,[]);ck(f'{w} {l}: nothing sticks out',wide[:3],[])
            k.locator('[data-m=t]').click();ck(f'{w} {l}: letters after the switch',i.get_attribute('inputmode'),'text');wrong=[];wide=[]
            for r in [r for r in en if r[0]=='-']:
                i.fill(r[1].lower());s=shown(k)
                if not s or not s[0].startswith(r[1]) or f'{r[3]} M€' not in s[0] or not k.locator('.kx-b').first.is_visible(): wrong.append((r[1],s))
                if pg.evaluate(WIDE,k.element_handle())!=[0,[]]: wide.append(r[1])
            ck(f'{w} {l}: corporations by name',wrong,[]);ck(f'{w} {l}: corporations fit',wide,[]);k.screenshot(path=f'/tmp/cards_{w}_{l}.png')
        c.close()
    c=b.new_context(viewport={'width':390,'height':664});pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));k=go(pg,'sv');i=k.locator('input')
    a=[]
    for v in('1','01','001','#001',' 1 '): i.fill(v);a+=[shown(k)[0]]
    ck('1, 01, 001 are the same',a,['001 Colonizer Training Camp 8 M€']*5)
    for v in('0','00'): i.fill(v);ck(v+' waits for more',[shown(k),k.locator('.kx-no').count()],[[],0])
    RN=('001–208, 213–261' if 'vn' in HAVE else '001–208')
    for v in('209','000','999'): i.fill(v);ck(v+' is unknown',k.locator('.kx-no').inner_text(),f'Inget kort har nummer {v}. Här finns {RN}.')
    i.fill('088');ck('088',shown(k)[0],'088 Heather 6 M€');t=k.inner_text();ck('Swedish text','Temperatur minst −14 °C' in t)
    pg.locator('[for=en]').click();k2=pg.locator(f'.en .g[data-n="{g}"] .kx');ck('language switch keeps the card',[k2.is_visible(),k2.locator('input').input_value(),shown(k2)[0],'Temperature at least −14 °C' in k2.inner_text()],[True,'088','088 Heather 6 M€',True])
    k2.locator('[data-m=t]').click();i=k2.locator('input')
    for v,w0 in(('micro mills','164 Micro-Mills'),('micromills','164 Micro-Mills'),('CEOs fav',"149 CEO's Favorite"),('inventors guild',"006 Inventors' Guild"),('ants','035 Ants'),('trans-nep','084 Trans-Neptune'),('research','090 Research 11')): i.fill(v);ck('name '+v,shown(k2)[0].startswith(w0))
    i.fill('mining');ck('several hits are a list',[len(shown(k2))>5,k2.locator('.kx-b').count()],[True,0]);x=k2.locator('.kx-c button').nth(1);nm=x.inner_text();x.click();ck('a tap opens one',[k2.locator('.kx-b').count(),x.get_attribute('aria-expanded'),x.inner_text()==nm],[1,'true',True]);x.click();ck('and closes it',k2.locator('.kx-b').count(),0)
    i.fill('a');ck('one letter waits',shown(k2),[]);i.fill('xyzzy');ck('no such name',k2.locator('.kx-no').count(),1);i.fill('<b>x');ck('typed code is only text',k2.locator('.kx-r b').count(),0)
    k2.locator('.kx-x').click();ck('clear',[i.input_value(),k2.locator('.kx-x').is_visible()],['',False])
    pg.fill('.en>input[type=search]','heather');ck('cards give no hits on the front page',[pg.locator('.en .g:visible').count(),pg.locator('.en .none').is_visible()],[0,True]);pg.fill('.en>input[type=search]','')
    # numbers with letters, for expansions: a copy of the page with three made-up cards
    s=open(F,encoding='utf8').read();j='"c":[["001","Colonizer';assert s.count(j)==1
    T=''.join('["%s","Made up %s","g","5","","base","","","","","Text","Text","",""],'%(n,n) for n in('Q01','D01','X12B'))
    open('/tmp/cards_letters.html','w',encoding='utf8').write(s.replace(j,'"c":['+T+'["001","Colonizer'));k=go(pg,'en','file:///tmp/cards_letters.html');i=k.locator('input')
    i.fill('1');N1=[x[:3] for x in shown(k)];ck('1 shows 001 first, then every letter A-Z',[N1[0],N1==sorted(N1),{'D01','Q01'}<=set(N1)],['001',True,True]);ck('and all are open',k.locator('.kx-b').count(),len(N1));i.fill('209');ck('range leaves out letters',RN+'.' in k.locator('.kx-no').inner_text())
    k.locator('[data-m=t]').click()
    for v,w0 in(('Q01','Q01'),('q1','Q01'),('d01','D01'),('x12b','X12B'))+((('P01','P01'),) if 'pr' in HAVE else ()): i.fill(v);ck('letters '+v,[x.split()[0] for x in shown(k)],[w0])
    c.close();c=b.new_context(java_script_enabled=False);pg=c.new_page();pg.goto(U);ck('hidden without JavaScript',pg.locator('.kx:visible').count(),0);c.close()
    srv=subprocess.Popen(['python3','-m','http.server','8129','--bind','127.0.0.1','-d',os.path.abspath(os.path.join(H,'../..'))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        c=b.new_context(viewport={'width':390,'height':664});pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.goto('http://127.0.0.1:8129/');pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.wait_for_timeout(500);srv.terminate();srv.wait()
        for l,w0 in(('sv','Lägg ett hav'),('en','Place an ocean')): k=go(pg,l,'http://127.0.0.1:8129/');k.locator('input').fill('127');ck('offline '+l,[shown(k)[0],w0 in k.inner_text()],['127 Subterranean Reservoir 11 M€',True])
    finally: srv.poll() is None and srv.terminate()
    ck('no script errors',er,[])
print('FAIL' if fail else 'all ok',fail);sys.exit(1 if fail else 0)

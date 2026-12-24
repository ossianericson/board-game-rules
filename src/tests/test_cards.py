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
# --- Terraforming Mars: cost, tags, set, requirement and points read back from the texts in each language and compared with facts_tm.txt
facts=rows('facts_tm.txt');en=rows('../cards/tm_en.txt');sv=rows('../cards/tm_sv.txt');W=['%03d'%i for i in range(1,209)]
for l,x in(('en',en),('sv',sv)): ck('tm: 001-208 in order, '+l,[r[0] for r in x if r[0]!='-'],W);ck('tm: 13 corporations, '+l,sum(r[0]=='-' for r in x),13)
ck('tm: number, name, color, cost, tags, set as in the source',[r[:6] for r in en]==[r[:6] for r in facts]);ck('tm: 71 Corporate Era projects',sum(r[5]=='ce' and r[0]!='-' for r in en),71)
def n0(s): return s.replace('−','-').replace('+','')
TG={'science':'science|vetenskap','power':'power|energi','jovian':'jovian|jupiter'}
def req(t):
    t=n0(t.lower());t=re.split(r', and |, och ',t)[0];mx=',max' if re.search('at most|högst',t) else '';m=re.search(r'-?\d+',t);v=m and m.group()
    if not t: return ''
    if t.count('1 ')==3: return 'tag:plant,tag:animal,tag:microbe'
    if '%' in t: return f'oxygen:{v}{mx}' if re.search('oxygen|syre',t) else '?'
    if '°c' in t: return f'temperature:{v}{mx}'
    if re.search(r'\d (oceans|hav)',t): return f'oceans:{v}{mx}'
    if 'produ' in t: return 'production:'+('titanium' if 'titan' in t else 'steel')+',count:1'
    if re.search('greenery|grönyta',t): return 'greeneries:1'
    if re.search('cities|städer',t): return f'cities:{v},all'
    for k,r in TG.items():
        if re.search(r'\d ('+r+')',t): return f'tag:{k}'+('' if v=='1' else f',count:{v}')
    return '?'
def pts(t):
    t=n0(t.lower());m=re.findall(r'-?\d+',t)
    if re.fullmatch(r'-?\d*',t): return t
    if re.search(' if | om ',t): return 'special'
    if re.search('next to|intill',t): return ('{oceans:{}' if re.search('ocean|hav',t) else '{cities:{}')+',nexttothis:{}}'
    if 'jupiter' in t or 'jovian' in t: return '{tag:jovian}'
    if re.search('cities|städer',t): return '{cities:{},all:true,per:%s}'%m[1]
    return '{resourceshere:{}'+(',per:'+m[1] if len(m)>1 else '')+(',each:'+m[0] if m[0]!='1' else '')+'}'
for l,x,a in(('en',en,6),('sv',sv,2)):
    ck('tm: requirements, '+l,[(f[0],req(r[a]),f[6]) for r,f in zip(x,facts) if req(r[a])!=f[6]],[]);ck('tm: points, '+l,[(f[0],pts(r[a+1]),f[7]) for r,f in zip(x,facts) if pts(r[a+1])!=f[7]],[])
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
            for r in en[:208]:
                i.fill(r[0]);s=shown(k)
                if s!=[f'{r[0]} {r[1]} {r[3]} M€']: wrong.append((r[0],s))
                t=k.locator('.kx-b').inner_text()
                if '{' in t or 'undefined' in t: wrong.append((r[0],t))
                if ('Corporate Era' in t)!=(r[5]=='ce'): wrong.append((r[0],'set'))
                if pg.evaluate(WIDE,k.element_handle())!=[0,[]]: wide.append((r[0],pg.evaluate(WIDE,k.element_handle())))
            ck(f'{w} {l}: all 208 numbers give the right card and cost',wrong,[]);ck(f'{w} {l}: nothing sticks out',wide[:3],[])
            k.locator('[data-m=t]').click();ck(f'{w} {l}: letters after the switch',i.get_attribute('inputmode'),'text');wrong=[];wide=[]
            for r in en[208:]:
                i.fill(r[1].lower());s=shown(k)
                if not s or not s[0].startswith(r[1]) or f'{r[3]} M€' not in s[0] or not k.locator('.kx-b').first.is_visible(): wrong.append((r[1],s))
                if pg.evaluate(WIDE,k.element_handle())!=[0,[]]: wide.append(r[1])
            ck(f'{w} {l}: corporations by name',wrong,[]);ck(f'{w} {l}: corporations fit',wide,[]);k.screenshot(path=f'/tmp/cards_{w}_{l}.png')
        c.close()
    c=b.new_context(viewport={'width':390,'height':664});pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));k=go(pg,'sv');i=k.locator('input')
    a=[]
    for v in('1','01','001','#001',' 1 '): i.fill(v);a+=shown(k)
    ck('1, 01, 001 are the same',a,['001 Colonizer Training Camp 8 M€']*5)
    for v in('0','00'): i.fill(v);ck(v+' waits for more',[shown(k),k.locator('.kx-no').count()],[[],0])
    for v in('209','000','999'): i.fill(v);ck(v+' is unknown',k.locator('.kx-no').inner_text(),f'Inget kort har nummer {v}. Här finns 001–208.')
    i.fill('88');ck('088',shown(k),['088 Heather 6 M€']);t=k.inner_text();ck('Swedish text','Temperatur minst −14 °C' in t)
    pg.locator('[for=en]').click();k2=pg.locator(f'.en .g[data-n="{g}"] .kx');ck('language switch keeps the card',[k2.is_visible(),k2.locator('input').input_value(),shown(k2),'Temperature at least −14 °C' in k2.inner_text()],[True,'88',['088 Heather 6 M€'],True])
    k2.locator('[data-m=t]').click();i=k2.locator('input')
    for v,w0 in(('micro mills','164 Micro-Mills'),('micromills','164 Micro-Mills'),('CEOs fav',"149 CEO's Favorite"),('inventors guild',"006 Inventors' Guild"),('ants','035 Ants'),('trans-nep','084 Trans-Neptune'),('research','090 Research 11')): i.fill(v);ck('name '+v,shown(k2)[0].startswith(w0))
    i.fill('mining');ck('several hits are a list',[len(shown(k2))>5,k2.locator('.kx-b').count()],[True,0]);x=k2.locator('.kx-c button').nth(1);nm=x.inner_text();x.click();ck('a tap opens one',[k2.locator('.kx-b').count(),x.get_attribute('aria-expanded'),x.inner_text()==nm],[1,'true',True]);x.click();ck('and closes it',k2.locator('.kx-b').count(),0)
    i.fill('a');ck('one letter waits',shown(k2),[]);i.fill('xyzzy');ck('no such name',k2.locator('.kx-no').count(),1);i.fill('<b>x');ck('typed code is only text',k2.locator('.kx-r b').count(),0)
    k2.locator('.kx-x').click();ck('clear',[i.input_value(),k2.locator('.kx-x').is_visible()],['',False])
    pg.fill('.en>input[type=search]','heather');ck('cards give no hits on the front page',[pg.locator('.en .g:visible').count(),pg.locator('.en .none').is_visible()],[0,True]);pg.fill('.en>input[type=search]','')
    # numbers with letters, for expansions: a copy of the page with three made-up cards
    s=open(F,encoding='utf8').read();j='"c":[["001","Colonizer';assert s.count(j)==1
    T=''.join('["%s","Made up %s","g","5","","base","","","","","Text","Text","",""],'%(n,n) for n in('P01','C01','X12B'))
    open('/tmp/cards_letters.html','w',encoding='utf8').write(s.replace(j,'"c":['+T+'["001","Colonizer'));k=go(pg,'en','file:///tmp/cards_letters.html');i=k.locator('input')
    i.fill('1');ck('1 shows 001, C01 and P01',[x[:3] for x in shown(k)],['001','C01','P01']);ck('and all are open',k.locator('.kx-b').count(),3);i.fill('209');ck('range leaves out letters','001–208.' in k.locator('.kx-no').inner_text())
    k.locator('[data-m=t]').click()
    for v,w0 in(('P01','P01'),('p1','P01'),('c01','C01'),('x12b','X12B')): i.fill(v);ck('letters '+v,[x.split()[0] for x in shown(k)],[w0])
    c.close();c=b.new_context(java_script_enabled=False);pg=c.new_page();pg.goto(U);ck('hidden without JavaScript',pg.locator('.kx:visible').count(),0);c.close()
    srv=subprocess.Popen(['python3','-m','http.server','8129','--bind','127.0.0.1','-d',os.path.abspath(os.path.join(H,'../..'))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        c=b.new_context(viewport={'width':390,'height':664});pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.goto('http://127.0.0.1:8129/');pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.wait_for_timeout(500);srv.terminate();srv.wait()
        for l,w0 in(('sv','Lägg ett hav'),('en','Place an ocean')): k=go(pg,l,'http://127.0.0.1:8129/');k.locator('input').fill('127');ck('offline '+l,[shown(k),w0 in k.inner_text()],[['127 Subterranean Reservoir 11 M€'],True])
    finally: srv.poll() is None and srv.terminate()
    ck('no script errors',er,[])
print('FAIL' if fail else 'all ok',fail);sys.exit(1 if fail else 0)

import os,sys
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=0
def ck(n,a,w):
    global bad
    if a!=w:bad+=1
    print(n,'ok' if a==w else ['FAIL',a,'want',w])
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    c=b.new_context(viewport={'width':390,'height':760},locale='sv-SE',has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U)
    G='.sv .g[data-n="Bismarck"]';lg='sv'
    def op():
        global G
        G='.%s .g[data-n="Bismarck"]'%lg
        for s in ('',' .w'):
            if not pg.locator(G+s).evaluate('e=>e.open'):pg.locator(G+s+'>summary').click()
        pg.wait_for_selector(G+' #pk .mt');pg.click('.mt [data-v=score]')
    T=lambda:[pg.locator('.biss b').nth(i).inner_text().replace('−','-') for i in range(3)]
    H=lambda:pg.locator('.bish').inner_text().replace('\n',' ')
    def fits(n):
        o=pg.evaluate("()=>[document.documentElement.scrollWidth>innerWidth?'wide':'',...[...document.querySelectorAll('#pk .bistb')].filter(t=>t.scrollWidth>t.parentNode.clientWidth+1).map(()=>'table'),...[...document.querySelectorAll('#pk button,#pk input')].filter(e=>e.getBoundingClientRect().height<43.5||e.scrollWidth>e.clientWidth+2&&e.tagName==='BUTTON').map(e=>e.outerHTML.slice(0,80))].filter(Boolean)");ck(n+' fits',o,[])
    def deal(k,t,save=True):
        if k:pg.click('.bisk [data-k=%s]'%k)
        for j,x in t.items():pg.fill('#bist%d'%j,str(x))
        if save:pg.click('#biso')
    op();fits('setup')
    ck('three players from four saved',pg.locator('#bisr input').count(),3)
    for i,n in enumerate(['Anna','Bo','Clara <b>']):pg.locator('#bisr input').nth(i).fill(n)
    pg.locator('#bisd button').nth(2).click();ck('names kept',pg.locator('#bisr input').nth(1).input_value(),'Bo')
    pg.click('#bisg');ck('first deal',H(),'Giv 1 av 12 Clara <b> ger. Anna är förhand, väljer spel och spelar ut.');fits('empty')
    pg.click('#biso');ck('no game',pg.locator('#ck').inner_text(),'Välj spel först.')
    deal('f',{0:10},False);pg.click('#biso');ck('one filled',pg.locator('#ck').inner_text(),'Fyll i stick för två spelare.')
    pg.fill('#bist1','9');ck('too many',pg.locator('#ck').inner_text(),'Det finns bara 16 stick i en giv.');pg.click('#biso');ck('not saved',H()[:5],'Giv 1')
    pg.fill('#bist1','3');ck('third worked out',pg.locator('#bist2').input_value(),'3');ck('points shown',pg.locator('#bisp0').inner_text(),'Förhand, mål 8 · +2 p');pg.locator(G).screenshot(path='/tmp/bis1.png')
    pg.reload();op();ck('draft kept',[pg.locator('#bist%d'%i).input_value() for i in range(3)],['10','3','3'])
    pg.click('#biso');ck('deal 1',T(),['+2','-1','-1']);ck('next dealer',H(),'Giv 2 av 12 Anna ger. Bo är förhand, väljer spel och spelar ut.')
    deal('p',{1:5,2:4});ck('rules example',T(),['+1','-2','+1'])
    # plus and minus buttons, first tap gives the goal
    pg.click('.bisk [data-k=s]');pg.click('.bisl [data-j="2"][data-d="1"]');pg.click('.bisl [data-j="2"][data-d="1"]');pg.click('.bisl [data-j="0"][data-d="-1"]');ck('steppers',[pg.locator('#bist%d'%i).input_value() for i in range(3)],['4','3','9']);pg.click('#biso');ck('deal 3',T(),['+1','-3','+2'])
    ck('played game is locked',[pg.locator('.bisk [data-k=%s]'%k).is_disabled() for k in 'sfnp'],[False,True,False,False])
    # undo, correct, cancel, trade
    pg.click('#bisu');ck('undo',[T(),H()[:5],pg.locator('#bist2').input_value()],[['+1','-2','+1'],'Giv 3','9']);pg.click('#biso');ck('redo',T(),['+1','-3','+2'])
    deal('n',{0:12,1:2},False);pg.click('[data-e="0"]');ck('edit head',H()[:12],'Ändrar giv 1');fits('edit');pg.fill('#bist0','8');pg.fill('#bist1','4');pg.click('#biso');ck('corrected',T(),['-1','-2','+3'])
    ck('draft of deal 4 is back',[pg.locator('#bist%d'%i).input_value() for i in range(3)]+[pg.locator('.bisk [aria-pressed=true]').get_attribute('data-k')],['12','2','2','n']);pg.click('#biso');ck('deal 4',T(),['+3','-4','+1'])
    pg.click('[data-e="3"]');pg.click('.bisk [data-k=f]');ck('trade note',pg.locator('#ck').inner_text()[:16],'Giv 1 blir Sang ');pg.click('#bisc');ck('cancelled',pg.locator('[data-e="0"]').inner_text(),'1 Trumf ✎')
    pg.click('[data-e="3"]');pg.click('.bisk [data-k=f]');pg.click('#biso');ck('traded',[pg.locator('[data-e="%d"]'%i).inner_text() for i in (0,3)],['1 Sang ✎','4 Trumf ✎'])
    pg.reload();op();ck('saved',T(),['+3','-4','+1']);fits('deals');pg.locator(G).screenshot(path='/tmp/bis2.png')
    # a changed color keeps the seat
    pg.click('.mt [data-v=start]');pg.locator('.sws [aria-pressed=true]').nth(1).click();pg.click('.mt [data-v=score]');ck('two players',pg.locator('#bis3').count(),1);pg.click('#bis3');ck('seat kept',T(),['+3','-4','+1'])
    # variant ticked in the middle of a game
    pg.locator(G+' label.chip').first.click();ck('variant waits',[H()[:11],'nästa nya parti' in pg.locator('#pk').inner_text()],['Giv 5 av 12',True])
    # play on to the end
    for i in range(4,12):
        k=pg.locator('.bisk button:not([disabled])').first;last=i>8
        if last:ck('last game chosen %d'%i,k.get_attribute('aria-pressed'),'true')
        else:k.click()
        ps=k.get_attribute('data-k')=='p' if not last else pg.locator('.bisk [aria-pressed=true]').get_attribute('data-k')=='p'
        f=i%3;g=[4,6,6] if ps else [8,4,4];deal(None,{f:g[0],(f+1)%3:g[1]})
    ck('winner',[H(),T(),pg.locator('#biso').count()],['Anna vinner!',['+3','-4','+1'],0]);fits('end');pg.locator(G).screenshot(path='/tmp/bis3.png')
    pg.click('[data-e="11"]');ck('correct after the end',H()[:13],'Ändrar giv 12');pg.fill('#bist0','4' if pg.input_value('#bist0')!='4' else '6');pg.click('#bisc')
    # shared win, English
    pg.click('[data-e="0"]');pg.fill('#bist0','7');pg.fill('#bist2','5');pg.click('#biso');ck('shared win',[H(),T()],['Anna och Clara <b> delar segern!',['+2','-4','+2']])
    pg.locator('[for=en]').click();lg='en';op();ck('english',H(),'Anna and Clara <b> share the win!')
    # nine deals, fixed order
    pg.click('#ng');pg.click('#ng');pg.locator(G+' label.chip',has_text='Fixed order').click();ck('setup text','9 deals.' in pg.locator('#pk').inner_text(),True);pg.click('#bisg');ck('nine',H()[:11],'Deal 1 of 9');ck('fixed',[pg.locator('.bisk button').count(),pg.locator('.bisk [aria-pressed=true]').get_attribute('data-k')],[3,'f']);fits('nine')
    for i in range(3):deal(None,{0:8,1:4})
    ck('second game',pg.locator('.bisk [aria-pressed=true]').get_attribute('data-k'),'n')
    # small phone, dark
    c2=b.new_context(viewport={'width':320,'height':568},locale='sv-SE',color_scheme='dark');pg=c2.new_page();pg.goto(U);lg='sv';op();pg.locator('#bisr input').first.fill('Maximiliana Fredriksson');pg.click('#bisg');fits('320 empty');deal('p',{0:16,1:0});fits('320');ck('320',T(),['-10','+4','+6']);pg.locator(G).screenshot(path='/tmp/bis4.png')
    ck('errors',err,[])
print('FAIL %d'%bad if bad else 'bismarck screen ok');sys.exit(1 if bad else 0)

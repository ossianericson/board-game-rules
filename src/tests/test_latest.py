# "Senast" at the top of the front page: the four games and rules pages that were opened last, and which games are in progress
import os,json
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20')
bad=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(w=390,h=664,l='sv-SE',**s):
        c=b.new_context(viewport={'width':w,'height':h},locale=l,has_touch=True,reduced_motion='reduce')
        if s:c.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;%s}"%''.join('localStorage.setItem(%s,%s);'%(json.dumps(k),json.dumps(v)) for k,v in s.items()))
        pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);return pg
    row=lambda pg,l='sv':pg.evaluate("l=>[...document.querySelectorAll('.'+l+' .snt')].map(e=>[e.querySelector('b').textContent,e.querySelector('span').textContent,!!e.querySelector('i')])",l)
    def game(pg,g,start=True):
        pg.locator('.sv .pti[data-play=%s]'%g).click();pg.wait_for_timeout(60)
        if start and pg.locator('#pgo').count():pg.click('#pgo');pg.wait_for_timeout(60)
        pg.click('#px');pg.wait_for_timeout(60)
    def rules(pg,n,l='sv'):
        g=pg.locator('.%s .g[data-n="%s"]'%(l,n))
        if g.locator('xpath=ancestor::details[1]').get_attribute('open') is None:g.locator('xpath=ancestor::details[1]').locator('>summary').click()
        g.locator('>summary').click();pg.wait_for_timeout(40);return g
    pg=new();ok('nothing from the start',not pg.locator('.sv .sen').is_visible() and row(pg)==[])
    game(pg,'yatzy',False);ok('a game that was only looked at',row(pg)==[['Yatzy','1–6, personer eller datorn',False]],row(pg))
    game(pg,'backgammon');ok('newest first, in progress',row(pg)==[['Backgammon','pågår',True],['Yatzy','1–6, personer eller datorn',False]],row(pg))
    ok('dots on the tiles',pg.evaluate("()=>[...document.querySelectorAll('.sv .on_')].map(e=>e.dataset.play)")==['backgammon'])
    game(pg,'yatzy');game(pg,'klondike');g=rules(pg,'Ark Nova');ok('nothing moves while a page is read',len(row(pg))==3);g.locator('>summary').click();pg.wait_for_timeout(60);ok('four at most, rules too',[r[0] for r in row(pg)]==['Ark Nova','Harpan','Yatzy','Backgammon'] and row(pg)[0][1]=='regler',row(pg))
    game(pg,'dam');ok('the oldest goes',[r[0] for r in row(pg)]==['Damspel','Ark Nova','Harpan','Yatzy']);pg.evaluate('()=>scrollTo(0,0)');pg.screenshot(path='/tmp/latest.png')
    pg.reload();ok('remembered',[r[0] for r in row(pg)]==['Damspel','Ark Nova','Harpan','Yatzy']);ok('English too',row(pg,'en')==[['Checkers','in progress',True],['Ark Nova','rules',False],['Klondike','in progress',True],['Yatzy','in progress',True]],row(pg,'en'))
    pg.click('.sv .snt >> nth=2');pg.wait_for_timeout(60);ok('a tap opens the game where it was',pg.locator('#pv header b').inner_text()=='Harpan' and pg.locator('.kc').count()==52);pg.click('#px');pg.wait_for_timeout(60);ok('and puts it first',row(pg)[0][0]=='Harpan')
    pg.click('.sv [data-sen="r:Ark Nova"]');pg.wait_for_timeout(120);y=pg.evaluate("()=>{let g=document.querySelector('.sv .g[data-n=\"Ark Nova\"]');return [g.open,Math.round(g.getBoundingClientRect().top)]}");ok('a tap opens the rules at the top of the screen',y[0] and -2<=y[1]<=30,y)
    q=pg.locator('.sv>input[type=search]');pg.evaluate('()=>scrollTo(0,0)');q.fill('wingspan');ok('hidden while searching',not pg.locator('.sv .sen').is_visible());ok('a search is not a visit','r:Wingspan' not in pg.evaluate("()=>localStorage.senast"))
    pg.locator('.sv .g[data-n="Wingspan"] .s:visible>summary').first.click();ok('but a tap in the page is',pg.evaluate("()=>JSON.parse(localStorage.senast)[0]")=='r:Wingspan');q.fill('');ok('shown again',pg.locator('.sv .sen').is_visible());pg.context.close()
    # the page stays where it was when the row appears above it
    pg=new();t=pg.locator('.sv .pti[data-play=whist]');t.scroll_into_view_if_needed();pg.wait_for_timeout(50);a=t.bounding_box()['y'];t.click();pg.wait_for_timeout(60);pg.click('#px');pg.wait_for_timeout(80);c=t.bounding_box()['y'];ok('the page does not jump',abs(a-c)<2 and pg.locator('.sv .snt').count()==1,a,c);pg.context.close()
    # rubbish and things that no longer exist do not stop the page
    pg=new(senast=json.dumps(['p:whist','p:nosuchgame','r:No such page',7,None,'p:gin']),play=json.dumps({'gin':{'x':1}}));ok('unknown entries are skipped',row(pg)==[['Whist','i par, med datorn',False],['Gin rummy','pågår',True]],row(pg));pg.context.close()
    pg=new(senast='{"a":1}');ok('rubbish',row(pg)==[]);game(pg,'uno');ok('works after rubbish',[r[0] for r in row(pg)]==['Uno']);pg.context.close()
    L=['p:skc','p:chinese','r:Dune: Imperium – Uprising','r:Robo Rally: 30th Anniversary']
    for w in(320,375,390,430):
        for l in('sv','en'):
            pg=new(w,664,{'sv':'sv-SE','en':'en-GB'}[l],senast=json.dumps(L),play=json.dumps({'skc':{'x':1},'chinese':{'x':1}}));pg.click('[for=%s]'%l);r=pg.evaluate("l=>[...document.querySelectorAll('.'+l+' .snt')].map(e=>{let r=e.getBoundingClientRect(),i=e.querySelector('i');return [r.left>=0&&r.right<=innerWidth,Math.round(r.height),!i||i.getBoundingClientRect().right<=r.right-6]})",l)
            if len(r)!=4 or any(not x[0] or not x[2] or x[1]>98 for x in r):ok('size %d %s'%(w,l),False,r)
            if w==320:pg.screenshot(path='/tmp/latest_320_%s.png'%l)
            pg.context.close()
    ok('sizes looked at',True)
print('latest problems',bad,'errors',err);raise SystemExit(1 if bad or err else 0)

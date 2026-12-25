# The games speak the same way: Start is always in sight in the start panel and every choice can be reached, the levels have one set of names, and one person at the table is "you"
import re,sys
from pw import sync_playwright
from pathlib import Path
U='file://'+str(Path(__file__).resolve().parents[2]/'index.html');bad=[];errs=[]
def ok(n,v,x=''):
    print('ok' if v else 'FAIL',n,'' if v else x)
    if not v:bad.append(n)
# where Start is, and whether it hides a choice when the panel is rolled so that the choice is in the middle
SEE="""()=>{let b=document.querySelector('#pgo'),r=b.getBoundingClientRect(),p=document.querySelector('#pp'),hid=[];
if(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)!==b)hid.push('Start is covered');
document.querySelectorAll('.pc .chs button,.pc input,.pc summary').forEach(e=>{e.scrollIntoView({block:'center'});let q=e.getBoundingClientRect(),t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(!t||!(t===e||e.contains(t)))hid.push(e.textContent.slice(0,20)||'name')});
let n=document.querySelector('.pgs').classList.contains('up');p.scrollTop=1e5;p.dispatchEvent(new Event('scroll'));let s=document.querySelector('.pgs').classList.contains('up');p.scrollTop=0;
return [r.top>=0&&r.bottom<=innerHeight,hid,s]}"""
LEV="()=>['l','p0','p1','p2'].map(k=>[...document.querySelectorAll('.pc [data-c='+k+'] button')].map(b=>b.textContent))"
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(w=390,h=664,m='reduce',lang='sv'):
        pg=b.new_context(viewport={'width':w,'height':h},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U)
        if lang=='en':pg.locator('[for=en]').click()
        return pg
    def op(pg,g,l='sv'):pg.evaluate("a=>document.querySelector('.'+a[1]+' .pti[data-play='+a[0]+']').click()",[g,l])
    pg=page();G=pg.evaluate("()=>[...new Set([...document.querySelectorAll('.sv .pti')].map(b=>b.dataset.play))]");ok('games',len(G)>60,len(G))
    # 1. the start panel on four phones
    for w,h in((320,568),(375,553),(390,664),(440,764)):
        t=page(w,h);low=[];hid=[];sh=[]
        for g in G:
            op(t,g)
            if t.locator('#pgo').count():
                v,x,s=t.evaluate(SEE)
                if not v:low.append(g)
                if x:hid.append((g,x))
                if s:sh.append(g)
            t.click('#px')
        ok('%d x %d: Start in sight in every game'%(w,h),not low,low);ok('%d x %d: every choice can be reached'%(w,h),not hid,hid);ok('%d x %d: no shadow when nothing is left below'%(w,h),not sh,sh);t.context.close()
    t=page(375,553);op(t,'fia');up=lambda:'up' in t.get_attribute('.pgs','class');ok('a shadow while there is more below',up());t.locator('[data-c=o] button').last.scroll_into_view_if_needed();y=t.evaluate("()=>document.querySelector('#pp').scrollTop");t.locator('[data-c=o] button').last.click();ok('a choice does not send you to the top',y>0 and abs(t.evaluate("()=>document.querySelector('#pp').scrollTop")-y)<3,y);t.click('#pgo');t.click('#pn');ok('two buttons when a game is on',t.locator('.pgs button').all_inner_texts()==['Starta nytt','Fortsätt spela']);t.context.close()
    # 2. one set of names for the levels, in both languages
    for lang,N,S in(('sv',['Lätt','Normal','Svår'],['Person','Dator lätt','Dator normal']),('en',['Easy','Normal','Hard'],['Person','Computer easy','Computer normal'])):
        t=page(lang=lang);odd=[];n=0
        for g in G:
            op(t,g,lang)
            if t.locator('#pgo').count():
                l,*q=t.evaluate(LEV)
                if l:n+=1
                if l and l!=N[:len(l)]:odd.append((g,l))
                for x in q:
                    if x and x!=S:odd.append((g,x))
            t.click('#px')
        ok(lang+': one set of names for the levels (%d games)'%n,not odd and n>25,odd);t.context.close()
    # 3. one person against the computer: "Din tur" when it is your turn, never a color or a number for you, and "tänker" for the others
    MSG="()=>document.querySelector('#pm').innerText.replace(/\\s+/g,' ').trim()"
    ONE=re.compile(r'\b(Spelare \d|Player \d|Ljus|Mörk|Vit|Svart|Röd|Light|Dark|White|Black|Red)\b')
    ALONE=set('klondike freecell spider canfield rovare golfpat idioten pyramid skorpion tripeaks yukon koden blackjack roulette baccarat craps sicbo'.split())
    for lang,me in(('sv',('Din tur','Du börjar')),('en',('Your turn','You start'))):
        t=page(lang=lang);seen=[];col=[];two=[]
        for g in G:
            if g in ALONE:continue
            op(t,g,lang)
            # a person in the first seat, computers in the others
            for c in('m] button:nth-child(2)','c] button:nth-child(2)')if g!='hearts' else():
                if t.locator('.pc [data-c='+c).count():t.click('.pc [data-c='+c)
            if g in('pairs','golf'):t.click('.pc [data-c=n] button');[t.click('.pc [data-c=c] button:nth-child(2)') for _ in(1,) if t.locator('.pc [data-c=c]').count()]
            for k in range(6):
                if t.locator('.pc [data-c=p%d]'%k).count():t.locator('.pc [data-c=p%d] button'%k).nth(1 if k else 0).click()
            t.click('#pgo')
            for i in range(80):
                m=t.evaluate(MSG)
                if ONE.search(m) and not t.evaluate("()=>document.querySelectorAll('#pv .dot').length>2"):col.append((g,m));break
                if m.startswith(me):seen.append(g);break
                t.wait_for_timeout(50)
            t.click('#px')
        ok(lang+': never a color or a number for you',not col,col);ok(lang+': "%s" in %d games'%(me[0],len(seen)),len(seen)>28,sorted(set(G)-ALONE-set(seen)));t.context.close()
    # 4. two people on the same phone go by their names or colors
    t=page();op(t,'fyra');t.click('.pc [data-c=m] button');t.fill('[data-n="0"]','Anna <b>');t.click('#pgo');ok('the name, and what to do',t.evaluate(MSG)=='Anna <b> · släpp en bricka',t.evaluate(MSG));t.locator('#db [data-i="3"]').first.click();ok('the other goes by a number without a name',t.evaluate(MSG)=='Spelare 2 · släpp en bricka',t.evaluate(MSG));t.context.close()
    print('same problems',bad,'errors',errs[:3])
sys.exit(1 if bad or errs else 0)

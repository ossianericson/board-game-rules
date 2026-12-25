# Full screen: a button where the browser can, and on iPhone how to put the page on the Home Screen
import os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../Board game rules.html')).replace(' ','%20');bad=0
def eq(n,a,b):
    global bad
    if a!=b:bad+=1;print('FAIL',n,a,'want',b)
    else:print('ok',n)
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    def new(**k):
        g=b.new_context(viewport={'width':390,'height':664},locale='sv-SE',has_touch=True,**k).new_page();g.on('pageerror',lambda e:err.append(str(e)));return g
    g=new();g.goto(U);g.click('.sv .pti[data-play=klondike]');g.wait_for_timeout(150);g.click('#pn');eq('button',g.locator('#fsb').inner_text(),'Helskärm');eq('no instructions',g.locator('#fsx').count(),0);g.click('#fsb');g.wait_for_timeout(400);eq('full screen, and back in the game',[g.evaluate("()=>!!document.fullscreenElement"),g.locator('#pp').is_hidden()],[True,True]);g.click('#pn');eq('leave',g.locator('#fsb').inner_text(),'Avsluta helskärm');g.click('#fsb');g.wait_for_timeout(400);eq('left',g.evaluate("()=>!!document.fullscreenElement"),False);eq('button follows',g.locator('#fsb').inner_text(),'Helskärm');g.click('#fsb');g.wait_for_timeout(300);g.click('#px');g.wait_for_timeout(400);eq('closing the game leaves full screen',g.evaluate("()=>!!document.fullscreenElement"),False)
    NO="for(const k of['fullscreenEnabled','webkitFullscreenEnabled'])Object.defineProperty(Document.prototype,k,{get:()=>undefined});"
    g=new(user_agent=IP);g.add_init_script(NO);g.goto(U);g.click('.sv .pti[data-play=reversi]');eq('iPhone: no button',g.locator('#fsb').count(),0);g.click('#fsx summary');eq('says how','Lägg till på hemskärmen' in g.locator('#fsx').inner_text(),True);g.screenshot(path='/tmp/full_iphone.png')
    g=new(user_agent=IP);g.add_init_script(NO+"Object.defineProperty(navigator,'standalone',{get:()=>true});");g.goto(U);g.click('.sv .pti[data-play=reversi]');eq('from the Home Screen: nothing',[g.locator('#fsb').count(),g.locator('#fsx').count()],[0,0]);eq('page errors',err,[])
print('full problems',bad);raise SystemExit(1 if bad else 0)

# Pieces glide to their new place in chess, checkers, morris and backgammon: a copy moves, the piece itself is hidden meanwhile and seen afterwards, and nothing is left behind
import json,os
from pw import sync_playwright
U='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'../../index.html'));bad=[];err=[]
def ok(n,v,*x):
    print('ok' if v else 'FAIL',n,*x)
    if not v:bad.append(n)
# follows a movement, looking right after each picture has been painted: how many frames with a copy, the longest step between two frames, how far from the goal it starts and ends, frames where the piece is seen twice
WATCH="""([goal,moved])=>{window.__w={n:0,step:0,first:null,last:null,twice:0,most:0};let p=null;const t0=performance.now(),my=window.__id=(window.__id||0)+1;(function f(){if(my!==window.__id)return;if(performance.now()-t0<1500)requestAnimationFrame(f);setTimeout(()=>{if(my!==window.__id)return;const G=[...document.querySelectorAll('.gli')],e=document.querySelector(goal);if(G.length){const r=G[0].getBoundingClientRect(),q=e?e.getBoundingClientRect():null,c=[r.left+r.width/2,r.top+r.height/2],w=window.__w;w.n++;w.most=Math.max(w.most,G.length);if(e&&getComputedStyle(e).visibility!=='hidden')w.twice++;if(q){const D=Math.hypot(c[0]-q.left-q.width/2,c[1]-q.top-q.height/2);if(w.first===null)w.first=D;w.last=D}if(p)w.step=Math.max(w.step,Math.hypot(c[0]-p[0],c[1]-p[1]));p=c}},0)})()}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(m='no-preference'):
        pg=b.new_context(viewport={'width':390,'height':664},locale='sv-SE',has_touch=True,reduced_motion=m).new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(U);return pg
    def op(pg,g):pg.evaluate("g=>document.querySelector('.sv .pti[data-play='+g+']').click()",g)
    def two(pg,g):
        op(pg,g)
        if not pg.locator('#pgo').count():pg.click('#pn')
        pg.click('.pc [data-c=m] button');pg.click('#pgo');pg.wait_for_timeout(60)
    def put(pg,g,f):# change the saved game and open it again
        pg.click('#px');pg.wait_for_timeout(30);z=json.loads(pg.evaluate('()=>localStorage.play'));f(z[g]);pg.evaluate('z=>{localStorage.play=z}',json.dumps(z));pg.reload();op(pg,g);pg.wait_for_timeout(80)
    def glide(pg,n,goal,act,far=20,most=1):
        pg.evaluate(WATCH,[goal,1]);act();pg.wait_for_timeout(700);w=pg.evaluate('()=>window.__w');v=pg.evaluate("g=>{let e=document.querySelector(g);return !!e&&getComputedStyle(e).visibility}",goal)
        ok(n,w['n']>4 and w['twice']==0 and w['first'] and w['first']>far and w['last']<w['first'] and w['most']==most and v=='visible' and not pg.locator('.gli').count(),w,v)
    sq=lambda i:'#cb [data-i="%d"]'%i
    pg=page();two(pg,'chess');glide(pg,'a pawn two steps',sq(36)+' svg',lambda:(pg.click(sq(52)),pg.click(sq(36))),60)
    def rook(z):z['g'].update(b='r...k..r'+'p'*8+'.'*32+'P'*8+'R...K..R' if isinstance(z['g']['b'],str) else list('r...k..r'+'p'*8+'.'*32+'P'*8+'R...K..R'),w=True);z['l']=None;z['h']=[];z['seen']=[]
    put(pg,'chess',rook);glide(pg,'castling: the king and the rook',sq(62)+' svg',lambda:(pg.click(sq(60)),pg.click(sq(62))),60,2);ok('the rook is there',pg.locator(sq(61)+' svg').count()==1 and pg.locator(sq(63)+' svg').count()==0);pg.click('#px')
    # the board turns for each move: the piece comes from where it stood, seen from the new side
    op(pg,'chess')
    if not pg.locator('#pgo').count():pg.click('#pn')
    pg.click('.pc [data-c=m] button');pg.locator('.pc [data-c=v] button').nth(2).click();pg.click('#pgo');pg.wait_for_timeout(60);glide(pg,'with a board that turns',sq(36)+' svg',lambda:(pg.click(sq(52)),pg.click(sq(36))),60);pg.click('#px')
    db=lambda i:'#db [data-i="%d"]'%i
    two(pg,'dam');i=pg.evaluate("()=>+document.querySelector('#db .do').dataset.i");pg.locator(db(i)).click();t=min(pg.evaluate("()=>[...document.querySelectorAll('#db .do')].map(e=>+e.dataset.i)"));glide(pg,'checkers',db(t)+' .pce',lambda:pg.locator(db(t)).click())
    def jumps(z):
        B=[0]*64;B[56]=1;B[49]=2;B[35]=2;B[33]=2;B[7]=2;z['g'].update(b=B,t=0,q=0,ps=[]);z['l']=None;z['h']=[]
    put(pg,'dam',jumps);pg.locator(db(56)).click();glide(pg,'checkers: the first jump of two',db(42)+' .pce',lambda:pg.locator(db(42)).click())
    glide(pg,'checkers: the second goes on from there',db(28)+' .pce',lambda:pg.locator(db(28)).click())
    def whole(z):
        B=[0]*64;B[56]=1;B[49]=2;B[35]=2;B[7]=2;z['g'].update(b=B,t=0,q=0,ps=[]);z['l']=None;z['h']=[]
    two(pg,'dam');put(pg,'dam',whole);pg.locator(db(56)).click();glide(pg,'checkers: two jumps in one go when there is only one way',db(28)+' .pce',lambda:pg.locator(db(42)).click(),100);pg.click('#px');two(pg,'kvarn')
    def men(z):
        B=[0]*24
        for k,v in((0,1),(4,1),(9,1),(16,1),(2,2),(11,2),(20,2),(13,2)):B[k]=v
        z['g'].update(b=B,h=[0,0],c=[4,4],q=0,ps=[],t=0);z['l']=None;z['h']=[]
    put(pg,'kvarn',men);pg.locator(db(0)).click();glide(pg,"nine men's morris",db(1)+'.pce,'+db(1)+' .pce',lambda:pg.locator(db(1)).click());pg.click('#px')
    # backgammon: from a point to a point, and off the board
    two(pg,'backgammon')
    def bg(z):
        B=[0]*25;B[13]=2;B[6]=3;B[1]=-2;z['g'].update(b=B,r=[0,0],o=[10,13]);z.update(t=0,f='m',d=[2,3],q=[2,3],u=[],l=[])
    put(pg,'backgammon',bg);glide(pg,'backgammon: 13 to 11','[data-tc="11"]',lambda:(pg.locator('[data-x="13"]').click(),pg.locator('[data-x="11"]').click()))
    def off(z):
        B=[0]*25;B[6]=2;B[5]=3;B[24]=-2;z['g'].update(b=B,r=[0,0],o=[10,13]);z.update(t=0,f='m',d=[6,1],q=[6],u=[],l=[])
    put(pg,'backgammon',off);glide(pg,'backgammon: off the board','[data-tc="0"]',lambda:pg.locator('[data-x="6"]').click());pg.click('#px')
    # leaving in the middle, and undo right after
    two(pg,'chess');pg.click('#pn');pg.locator('.pc [data-c=v] button').first.click();pg.click('#pgo');pg.wait_for_timeout(60);pg.click(sq(52));pg.click(sq(36));pg.wait_for_timeout(50);n=pg.locator('.gli').count();pg.click('#px');pg.wait_for_timeout(80);ok('leaving in the middle leaves nothing behind',n==1 and pg.locator('.gli').count()==0);op(pg,'chess');ok('the piece is where it should be',pg.locator(sq(36)+' svg').count()==1 and pg.evaluate("s=>getComputedStyle(document.querySelector(s)).visibility",sq(36)+' svg')=='visible')
    pg.click(sq(12));pg.click(sq(28));pg.click('#cu_');pg.wait_for_timeout(500);ok('undo while it glides',pg.locator(sq(12)+' svg').count()==1 and pg.locator('.gli').count()==0 and pg.evaluate("()=>[...document.querySelectorAll('#cb svg')].every(e=>getComputedStyle(e).visibility==='visible')"));pg.context.close()
    # a person who wants less motion sees no movement
    pg=page('reduce');two(pg,'chess');pg.click(sq(52));pg.click(sq(36));ok('no movement when less motion is wanted',pg.locator('.gli').count()==0 and pg.locator(sq(36)+' svg').count()==1);pg.context.close()
print('glide problems',bad,'errors',err[:3]);raise SystemExit(1 if bad or err else 0)

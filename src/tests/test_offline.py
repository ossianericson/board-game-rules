import os
import subprocess,time
from playwright.sync_api import sync_playwright
s=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d',os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
    with sync_playwright() as p:
        b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844});pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
        pg.goto('http://127.0.0.1:8123/');pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.wait_for_timeout(500)
        s.terminate();s.wait()
        pg.reload();print('server stopped, games:',pg.locator('.en .g').count())
        pg.fill('main:visible input[type=search]','nectar');print('search:',pg.locator('.g:visible .t').all_inner_texts(),er)
finally: s.poll() is None and s.terminate()

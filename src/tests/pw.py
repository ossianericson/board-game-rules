# sync_playwright for the tests. The rules are folded on the front page, so every page a test opens unfolds them first.
# Tests of the front page itself (test_order.py) use the real one. Without JavaScript a test has to tap the heading
from playwright.sync_api import sync_playwright as real
from playwright.sync_api import Browser
# the line at the top of a game as text, without the button for tips
def pmt(pg):return pg.evaluate("()=>{let b=document.querySelector('#pm .tipb'),t;if(b)b.style.display='none';t=document.querySelector('#pm').innerText;if(b)b.style.display='';return t.trimEnd()}")
JS="document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.cat').forEach(c=>c.open=true))"
_ctx=Browser.new_context
def new_context(self,**k):
    c=_ctx(self,**k);c.add_init_script(JS);return c
def new_page(self,**k):return new_context(self,**k).new_page()
def sync_playwright():
    Browser.new_context=new_context;Browser.new_page=new_page;return real()

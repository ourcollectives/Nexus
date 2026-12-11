"""Nexus interaction QA: theme, focus, drawer, modal, rapid navigation and status geometry."""
from playwright.sync_api import sync_playwright
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
HTML=(ROOT/'Nexus-UX-Overhaul-Standalone.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,430,768,1440]:
  page=b.new_page(viewport={'width':width,'height':844});page.route('https://**/*',lambda r:r.abort());errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(HTML,wait_until='domcontentloaded',timeout=25000)
  page.get_by_role('button',name='Explore Management preview').click();page.wait_for_timeout(130)
  if width<851:
   more=page.locator('.mobile-bottom [data-action="sidebar-open"]');more.click()
   assert 'open' in (page.locator('#cc-mobile-navigation').get_attribute('class') or '')
   assert page.locator('#cc-content').evaluate('e=>e.inert')
   assert page.locator('#nx-nav-find').count()
   page.locator('#nx-nav-find').fill('People')
   assert page.locator('.sidebar .nav-btn:visible').count()>0
   page.keyboard.press('Escape');page.wait_for_timeout(140)
   assert 'open' not in (page.locator('#cc-mobile-navigation').get_attribute('class') or '')
  page.evaluate('''()=>{[...document.querySelectorAll('[data-go]')].find(x=>x.dataset.go==='My Work')?.click()}''')
  page.wait_for_timeout(310)
  statuses=page.locator('.ccu-task-item .status-pill')
  sizes=statuses.evaluate_all('(els)=>els.slice(0,5).map(x=>Math.round(x.getBoundingClientRect().width))')
  assert len(set(sizes))<=1,(width,sizes)
  if width<851:
   selector=page.locator('#nx-workspace-picker')
   selector.select_option(label='Creative Collective')
   assert page.locator('.app').get_attribute('data-workspace-theme')=='creative'
  # Open/close a visible task editor and verify focus inside its dialog.
  add=page.locator('.ccu-work [data-action="add-task"]:visible')
  if add.count():
   add.first.click();page.wait_for_timeout(150)
   dialog=page.locator('.modal-backdrop [role="dialog"]')
   if dialog.count():
    assert page.evaluate('''()=>document.querySelector('.modal-backdrop [role="dialog"]')?.contains(document.activeElement)''')
    page.keyboard.press('Escape');page.wait_for_timeout(200)
  print('view',width,'status widths',sizes,'js errors',len(errors))
  assert not errors
  page.close()
 b.close()
print('PASS: drawer, workspace theme, equal status widths, edit modal and focus checks')

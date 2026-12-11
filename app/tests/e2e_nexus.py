"""Browser QA for the self-contained, fictional-data Nexus preview.
Run: python nexus-saas/tests/e2e_nexus.py
Requires Playwright and a local Chromium executable.
No live accounts or confidential data are used.
"""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright,TimeoutError
ROOT=Path(__file__).resolve().parents[2]
HTML=(ROOT/'Nexus-UX-Overhaul-Standalone.html').read_text()
OUT=ROOT/'tests-output';OUT.mkdir(exist_ok=True)
TARGETS=['Overview','My Work','My Shift','Projects','Connected Operations','People & HR','Scheduling & Leave','Inbox','Approval Center','Job Postings','Clients','Billing','Organization Access','Security & Settings','Integration Health']
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path=os.getenv('NEXUS_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,430,768,1024,1440]:
  page=b.new_page(viewport={'width':width,'height':850},device_scale_factor=1)
  page.route('https://**/*',lambda route:route.abort()) # browser QA is offline by design
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(HTML,wait_until='domcontentloaded',timeout=30000)
  page.get_by_role('button',name='Explore Management preview').click(timeout=7000)
  page.wait_for_timeout(240)
  routes=[t for t in TARGETS if page.locator(f'[data-go="{t}"]').count()]
  routechecks={}
  for route in routes:
   page.evaluate('r=>{let b=[...document.querySelectorAll("[data-go]")].find(x=>x.dataset.go===r);if(b)b.click()}',route)
   page.wait_for_timeout(80)
   result=page.evaluate('''() => ({route:document.querySelector('#cc-content')?.dataset.route,
     horizontalOverflow:Math.max(0, document.documentElement.scrollWidth-innerWidth),
     dockItems:document.querySelectorAll('.nx-center-dock .nx-dock-tab').length,
     heading:document.querySelector('#cc-content .hero h1')?.textContent.trim().slice(0,70)})''')
   routechecks[route]=result
  page.evaluate('''() => {let b=[...document.querySelectorAll('[data-go]')].find(x=>x.dataset.go==='Overview');if(b)b.click()}''')
  page.wait_for_timeout(150)
  if width in [390,1440]:page.screenshot(path=str(OUT/f'overview-{width}.png'))
  if width==390:
   for route in ['My Work','My Shift','Connected Operations','Inbox']:
    page.evaluate('r=>{let b=[...document.querySelectorAll("[data-go]")].find(x=>x.dataset.go===r);if(b)b.click()}',route)
    page.wait_for_timeout(130)
    page.screenshot(path=str(OUT/f'{route.lower().replace(" ","-")}-390.png'))
   if page.locator('#nx-workspace-picker').count():
    page.locator('#nx-workspace-picker').select_option(label='Creative Collective')
    page.wait_for_timeout(150)
    creative=page.locator('.app').get_attribute('data-workspace-theme')
   else:creative='not offered'
   print('Creative workspace theme:',creative)
  print('viewport',width,'routes',len(routechecks),'errors',len(errors),'max overflow',max([v['horizontalOverflow'] for v in routechecks.values()] or [0]))
  results.append(dict(width=width,routes=routechecks,errors=errors))
  page.close()
 b.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2))
assert all(len(r['errors'])==0 for r in results), 'Runtime errors found'
assert all(v['horizontalOverflow']==0 for r in results for v in r['routes'].values()),'Horizontal overflow found'
print('PASS: browser-based role Management routes, no JS errors, no page overflow')

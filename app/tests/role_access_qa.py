"""Role-aware navigation and mobile interaction QA for fictional Nexus previews.
Never substitutes for database Row Level Security or live authorization tests.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
ROOT=Path(__file__).resolve().parents[2]
S=(ROOT/'Nexus-UX-Overhaul-Standalone.html').read_text()
record=[]
roles=['Management','Human Resources','Client','Partner / VA']
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [390,1024]:
  for role in roles:
   page=b.new_page(viewport={'width':width,'height':844});page.route('https://**/*',lambda r:r.abort());errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.emulate_media(reduced_motion='reduce')
   page.set_content(S,wait_until='domcontentloaded',timeout=30000)
   page.get_by_role('button',name=role,exact=True).click()
   page.locator('[data-action="cc12-enter-preview"]').click()
   page.wait_for_timeout(130)
   routes=page.locator('.sidebar [data-go]').evaluate_all('(items)=>[...new Set(items.map(x=>x.dataset.go))].filter(Boolean)')
   tested=[]
   for route in routes:
    page.evaluate('r=>{const b=[...document.querySelectorAll(".sidebar [data-go]")].find(x=>x.dataset.go===r);b?.click()}',route)
    page.wait_for_timeout(35)
    got=page.locator('#cc-content').get_attribute('data-route')
    overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
    if got != route or overflow>1: print('FAIL',role,width,route,got,overflow)
    tested.append(dict(route=route,active=got,overflow=overflow))
   if role=='Client':
    assert not any(r in routes for r in ['Billing','People & HR','Payroll Preparation']), 'Client navigation isolation regression'
   if role=='Partner / VA':
    assert 'Billing' not in routes and 'Clients' not in routes, 'Partner navigation isolation regression'
   if width==390:
    more=page.locator('.mobile-bottom [data-action="sidebar-open"]')
    if more.count():more.click();page.wait_for_timeout(80)
    sidebar_open=page.locator('#cc-mobile-navigation').get_attribute('class')
    menu_filter=page.locator('#nx-nav-find');menu_has_find=menu_filter.count()>0
    if menu_has_find:
     menu_filter.fill('Inbox');page.wait_for_timeout(60)
     visible=page.locator('.side-nav .nav-btn:visible').count()
    else:visible=0
    page.keyboard.press('Escape');page.wait_for_timeout(70)
    menu_after=page.locator('#cc-mobile-navigation').get_attribute('class')
   else:sidebar_open=menu_after='not tested';menu_has_find=False;visible=0
   datum=dict(role=role,width=width,routes=len(routes),tests=tested,errors=errors,menu_open=sidebar_open,menu_closed=menu_after,filter_exists=menu_has_find,filter_results=visible)
   record.append(datum)
   print('role',role,'width',width,'routes',len(routes),'errors',len(errors),'filter',menu_has_find,'visible filtered',visible)
   if width==390 and role in ['Client','Human Resources']:
    page.screenshot(path=str(ROOT/'tests-output'/f'role-{role.replace(" ","-").replace("/", "-").lower()}-390.png'))
   page.close()
 b.close()
(ROOT/'tests-output'/'roles.json').write_text(json.dumps(record,indent=2))
assert not any(d['errors'] for d in record)
assert all(t['route']==t['active'] and t['overflow']<=1 for d in record for t in d['tests'])
print('PASS: All role menus work in preview mode. Live backend isolation still unverified.')

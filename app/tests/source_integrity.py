from pathlib import Path
from bs4 import BeautifulSoup
import subprocess,tinycss2,re
APP=Path(__file__).resolve().parents[1]
for page in [APP/'preview.html',APP/'index.html']:
 s=BeautifulSoup(page.read_text(),'html.parser')
 refs=[]
 for node in s.select('script[src], link[href]'):
  key='src' if node.name=='script' else 'href'
  url=node.get(key,'')
  if url and not re.match(r'^(https?:|data:|#)',url):refs.append(url)
 missing=[x for x in refs if not (APP/x).exists()]
 assert not missing,(page.name,missing)
 assert len(s.select('style'))==0, 'Inline legacy style blocks remain'
 assert len(s.select('script[type=module][src]'))==1, 'Expected one external application module'
 print(page.name,len(refs),'local source references OK')
for js in (APP/'scripts').glob('*.js'):
 r=subprocess.run(['node','--check',str(js)],capture_output=True,text=True)
 assert r.returncode==0,(js.name,r.stderr)
print('JS files:',len(list((APP/'scripts').glob('*.js'))),'syntax OK')
for css in (APP/'styles').glob('*.css'):
 issues=[x for x in tinycss2.parse_stylesheet(css.read_text(),skip_comments=True,skip_whitespace=True) if x.type=='error']
 assert not issues,(css,issues)
print('CSS files:',len(list((APP/'styles').glob('*.css'))),'syntax OK')

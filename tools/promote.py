"""개발판(dev/index.html)을 본판(index.html)으로 옮겨요.
<!--DEV-->…<!--/DEV--> 부분은 빼고, <!--PROD … PROD--> 로 막아 둔 부분은 다시 살려요.
쓰는 법: python3 tools/promote.py"""
import re,sys,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
s=(root/'dev'/'index.html').read_text()
s=re.sub(r'\n?<!--DEV-->.*?<!--/DEV-->','',s,flags=re.S)
s=s.replace('href="../icon-192.png"','href="icon-192.png"').replace('href="../manifest.webmanifest"','href="manifest.webmanifest"')
s=s.replace('<!--PROD\n','').replace('\nPROD-->','')
assert 'mockfb' not in s and 'devbar' not in s and 'firebase-app-compat.js' in s,'옮기기 실패'
(root/'index.html').write_text(s);print('index.html 갱신 완료')

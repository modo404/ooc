"""개발판(dev/index.html)을 본판(index.html)으로 옮겨요.
<!--DEV-->…<!--/DEV--> 부분은 빼고, <!--PROD … PROD--> 로 막아 둔 부분은 다시 살려요.
반영할 때마다 버전 가운데 자리를 올려요 (새 기능). 버그 수정만이면 --patch.
쓰는 법: python3 tools/promote.py [--patch]"""
import re,sys,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'tools'));from bump import bump
bump('patch' if '--patch' in sys.argv else 'minor',files=('dev/index.html',))
s=(root/'dev'/'index.html').read_text()
s=re.sub(r'\n?<!--DEV-->.*?<!--/DEV-->','',s,flags=re.S)
s=s.replace('href="../icon-192.png"','href="icon-192.png"').replace('href="../manifest.webmanifest"','href="manifest.webmanifest"')
s=s.replace('<!--PROD\n','').replace('\nPROD-->','')
assert 'mockfb' not in s and 'devbar' not in s and 'firebase-app-compat.js' in s,'옮기기 실패'
(root/'index.html').write_text(s);print('index.html 갱신 완료')

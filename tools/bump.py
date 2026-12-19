"""앱 버전(APPV)을 올려요. 본판(index.html)과 개발판(dev/index.html)을 같이 맞춰요.
쓰는 법: python3 tools/bump.py          끝자리 (버그 수정)  1.4.2 → 1.4.3
        python3 tools/bump.py minor    가운데 (새 기능)    1.4.2 → 1.5.0
        python3 tools/bump.py major    앞자리 (크게 바뀜)  1.4.2 → 2.0.0
promote.py 는 반영할 때 알아서 가운데 자리를 올려요."""
import re,sys,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
RX=re.compile(r"const APPV='(\d+)\.(\d+)\.(\d+)'")
def bump(part='patch',files=('index.html','dev/index.html')):
    vs=[]
    for f in ('index.html','dev/index.html'): # 둘 중 높은 쪽 기준
        m=RX.search((root/f).read_text())
        if m:vs.append(tuple(map(int,m.groups())))
        else:assert f not in files,f+' 에 APPV 없음'
    a,b,c=max(vs)
    a,b,c={'major':(a+1,0,0),'minor':(a,b+1,0),'patch':(a,b,c+1)}[part]
    v=f'{a}.{b}.{c}'
    for f in files:
        p=root/f;p.write_text(RX.sub(f"const APPV='{v}'",p.read_text(),count=1))
    print('버전',v);return v
if __name__=='__main__':bump(sys.argv[1] if len(sys.argv)>1 else 'patch')

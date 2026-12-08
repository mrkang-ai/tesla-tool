"""에셋 캐시버스트 버전 자동 증가.

사용법:
    python build/asset_versions.py core.css tailwind.css cards.css

동작:
  - 루트 이하 *.html 의 `파일명?v=N` 을 모두 N+1 로 올린다.
  - 파일이 바뀌었는데 ?v= 를 안 올리면 브라우저/CDN 캐시에 옛 CSS 가 남는다.
  - _headers 로 immutable 캐시되는 이미지(OG 등)는 파일명 자체를 -v2 로 올려야 한다.
"""
import io, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def bump(names):
    seen = {}
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in {'.git', 'node_modules', 'build'}]
        for fn in filenames:
            if not fn.endswith('.html'):
                continue
            p = os.path.join(dirpath, fn)
            s = io.open(p, encoding='utf-8').read()
            orig = s
            for name in names:
                pat = re.compile(r'(' + re.escape(name) + r'\?v=)(\d+)')

                def rep(m):
                    nv = int(m.group(2)) + 1
                    seen[name] = max(seen.get(name, 0), nv)
                    return m.group(1) + str(nv)
                s = pat.sub(rep, s)
            if s != orig:
                io.open(p, 'w', encoding='utf-8', newline='').write(s)
    for name in names:
        print(f'{name}: -> v{seen.get(name, "?")}')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    bump(sys.argv[1:])

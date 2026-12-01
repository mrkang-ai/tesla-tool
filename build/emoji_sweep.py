# -*- coding: utf-8 -*-
"""이모지 전면 교체 스윕.

- HTML: 태그 바깥(텍스트 노드)만 치환 → `<span class="mi" aria-hidden="true">이름</span>`
         <script>/<style> 내부는 이모지 제거(코드 안전).
- JS  : 문자열 안 이모지 제거(문법 안전). innerHTML 로 들어가는 곳은 HTML 쪽에서 아이콘 처리.
- 매핑에 없는 이모지는 제거하고 리포트.

사용: python3 build/emoji_sweep.py [--dry] [파일...]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAP = {k.replace('\ufe0f', ''): v for k, v in json.load(open(ROOT / 'build/emoji-map.json', encoding='utf-8')).items()}
EMOJI = re.compile('[' + ''.join(re.escape(k) for k in MAP) + ']|\ufe0f|[\U0001F300-\U0001FAFF\u2600-\u27BF]')
RAW = re.compile(r'[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]')


def icon(ch):
    name = MAP.get(ch)
    if not name:
        return None
    return '<span class="mi" aria-hidden="true">%s</span>' % name


def sweep_html(text, stats):
    out = []
    parts = re.split(r'(<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>)', text, flags=re.S | re.I)
    for i, part in enumerate(parts):
        if i % 2 == 1:  # script/style: 이모지만 제거
            n = len(RAW.findall(part))
            if n:
                stats['script_removed'] += n
                part = RAW.sub('', part)
            out.append(part)
            continue
        # 태그와 텍스트 분리
        for tok in re.split(r'(<[^>]*>)', part):
            if tok.startswith('<'):
                if RAW.search(tok):
                    n = len(RAW.findall(tok))
                    stats['attr_removed'] += n
                    tok = RAW.sub('', tok)
                out.append(tok)
                continue
            if not RAW.search(tok):
                out.append(tok)
                continue
            buf = []
            for ch in tok:
                if ch == '\ufe0f':
                    continue
                if RAW.match(ch):
                    html = icon(ch)
                    if html:
                        buf.append(html)
                        stats['icons'] += 1
                    else:
                        buf.append('')
                        stats['unmapped'].append(ch)
                    continue
                buf.append(ch)
            out.append(''.join(buf))
    return ''.join(out)


def sweep_js(text, stats):
    n = len(RAW.findall(text))
    if n:
        stats['js_removed'] += n
    return RAW.sub('', text)


def main(argv):
    dry = '--dry' in argv
    targets = [a for a in argv if not a.startswith('--')]
    files = []
    if targets:
        files = [ROOT / t for t in targets]
    else:
        for pat in ('**/*.html', '**/*.js'):
            for f in ROOT.glob(pat):
                s = str(f).replace('\\', '/')
                if '/node_modules/' in s or '/build/' in s or '/assets/fonts/' in s:
                    continue
                files.append(f)
    stats = {'icons': 0, 'unmapped': [], 'script_removed': 0, 'js_removed': 0, 'attr_removed': 0, 'changed': []}
    for f in files:
        try:
            text = f.read_text(encoding='utf-8')
        except Exception:
            continue
        if not RAW.search(text):
            continue
        before_u, before_j = len(stats['unmapped']), stats['js_removed']
        before_s = stats['script_removed']
        new = sweep_html(text, stats) if f.suffix == '.html' else sweep_js(text, stats)
        if new != text:
            stats['changed'].append(str(f.relative_to(ROOT)))
            if not dry:
                f.write_text(new, encoding='utf-8', newline='')
    print('files changed :', len(stats['changed']))
    print('icons inserted:', stats['icons'])
    print('html script emoji removed:', stats['script_removed'])
    print('js emoji removed:', stats['js_removed'])
    print('attr/comment emoji removed:', stats['attr_removed'])
    from collections import Counter
    c = Counter(stats['unmapped'])
    print('unmapped distinct:', len(c), '| total', sum(c.values()))
    print('top unmapped:', ' '.join(k + ':' + str(v) for k, v in c.most_common(20)))
    if dry:
        print('(dry run)')


if __name__ == '__main__':
    main(sys.argv[1:])

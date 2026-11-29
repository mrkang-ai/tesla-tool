#!/usr/bin/env node
/**
 * check-links.mjs — 내부 링크·자산 경로 검사기
 *
 * 목적: 158개 HTML 페이지가 참조하는 내부 경로(href="/...", src="/...")가
 *       실제 파일로 존재하는지 확인한다. 배포 전 필수 실행.
 *
 * 사용: npm run check
 * 종료코드: 문제 0건 = 0, 1건 이상 = 1
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname, posix } from 'node:path';

const ROOT = process.cwd();
const SKIP_DIRS = new Set(['.git', 'node_modules', '.wrangler', 'build', 'docs']);

/** 재귀적으로 .html 파일 수집 */
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (extname(name) === '.html') out.push(full);
  }
  return out;
}

const pages = walk(ROOT);
const missing = new Map(); // url -> [페이지...]
let checked = 0;

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const re = /(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const raw = m[1];
    if (!raw.startsWith('/') || raw.startsWith('//')) continue;
    const url = raw.split('?')[0].split('#')[0];
    if (!url) continue;
    checked++;

    const cands = [url];
    if (url.endsWith('/')) cands.push(posix.join(url, 'index.html'));
    else if (!extname(url)) cands.push(`${url}.html`, posix.join(url, 'index.html'));

    const ok = cands.some((c) => existsSync(join(ROOT, c.replace(/^\//, ''))));
    if (!ok) {
      const rel = relative(ROOT, page).replace(/\\/g, '/');
      if (!missing.has(url)) missing.set(url, []);
      missing.get(url).push(rel);
    }
  }
}

console.log(`검사한 페이지: ${pages.length}개 / 내부 참조: ${checked}건`);

if (missing.size === 0) {
  console.log('✅ 깨진 내부 링크 없음');
  process.exit(0);
}

console.error(`\n❌ 없는 경로 ${missing.size}종`);
for (const [url, files] of [...missing.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.error(`  ${url}  ← ${files.length}개 페이지 (예: ${files[0]})`);
}
process.exit(1);

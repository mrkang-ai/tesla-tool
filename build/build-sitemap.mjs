#!/usr/bin/env node
/**
 * sitemap.xml 자동 생성기
 * -------------------------------------------------------------
 * 실제 파일 시스템을 기준으로 색인 가능한 페이지만 수집한다.
 * - 리다이렉트 전용 스텁, 404, 템플릿, 검증 파일은 제외
 * - lastmod 는 git 최종 커밋 날짜(없으면 파일 mtime)
 * - URL 은 배포 후 실제 200 응답이 나오는 "확장자 없는" 주소로 통일
 *
 * 사용법: npm run sitemap
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join, relative, sep, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const ORIGIN = 'https://tossgpt.online';

// 색인 대상에서 제외할 경로 (정확/접두사)
const EXCLUDE_EXACT = new Set([
  'index.html', // 홈은 별도로 맨 앞에 넣는다
  '404.html',
  'sitemap.html',
  'header.html',
  'footer.html',
  'naver417b2da851feacf659bb569a0d29f73c.html',
]);
const EXCLUDE_PREFIX = [
  '.git/',
  'node_modules/',
  'docs/',
  'build/',
  'framework/tool-template.html',
  'locales/',
];

// _redirects 로 301 되는 레거시 루트 스텁 (중복 색인 방지)
const LEGACY_STUBS = new Set([
  'eat', 'ladder', 'lotto', 'TextCount', 'Rock-paper-scissors', 'roulette',
  'stairs', 'keycap', 'carrot-dodger', 'meme-generator', 'lotto-simulator',
]);

const toPosix = (p) => p.split(sep).join('/');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = toPosix(relative(ROOT, full));
    if (EXCLUDE_PREFIX.some((p) => rel.startsWith(p) || rel === p)) continue;
    const st = statSync(full);
    if (st.isDirectory()) {
      if (LEGACY_STUBS.has(rel)) continue;
      walk(full, out);
    } else if (name.endsWith('.html') && !EXCLUDE_EXACT.has(rel)) {
      const content = readFileSync(full, 'utf8');
      if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(content)) continue;
      out.push(rel);
    }
  }
  return out;
}

/** 파일 경로 → 실제 서비스되는 깔끔한 URL */
function toUrl(rel) {
  // 디렉터리 index → 끝에 / 유지 (Workers 가 /about → /about/ 308 처리)
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  if (rel === 'index.html') return '/';
  // 단일 .html → 확장자 없는 주소. 끝 슬래시를 붙이면 308 이 나므로 금지
  return '/' + rel.slice(0, -5);
}

function classify(url) {
  if (url === '/') return { priority: '1.0', changefreq: 'daily' };
  if (/^\/category\//.test(url)) return { priority: '0.9', changefreq: 'weekly' };
  if (/^\/tools\//.test(url)) return { priority: '0.8', changefreq: 'weekly' };
  if (/^\/tests\//.test(url)) return { priority: '0.7', changefreq: 'monthly' };
  if (/^\/guides\//.test(url)) return { priority: '0.7', changefreq: 'monthly' };
  return { priority: '0.4', changefreq: 'yearly' };
}

/** git 최종 커밋 날짜 (YYYY-MM-DD) */
function lastCommitDate(rel) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', rel], {
      cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch { /* git 없는 환경 */ }
  return new Date(statSync(join(ROOT, rel)).mtime).toISOString().slice(0, 10);
}

const files = walk(ROOT);
const entries = [{ rel: 'index.html', url: '/', dir: true },
  ...files.map((rel) => ({ rel, url: toUrl(rel), dir: rel.endsWith('/index.html') }))];

// URL 중복 제거 (예: /about 와 /about/index 둘 다 있는 경우)
const seen = new Set();
const rows = [];
for (const e of entries) {
  if (seen.has(e.url)) continue;
  seen.add(e.url);
  const { priority, changefreq } = classify(e.url);
  rows.push({ ...e, priority, changefreq, lastmod: lastCommitDate(e.rel) });
}
rows.sort((a, b) => a.url.localeCompare(b.url, 'en'));

const body = rows.map((r) => [
  '  <url>',
  `    <loc>${ORIGIN}${r.url === '/' ? '/' : r.dir ? posix.normalize(r.url).replace(/\/+$/, '') + '/' : posix.normalize(r.url).replace(/\/+$/, '')}</loc>`,
  `    <lastmod>${r.lastmod}</lastmod>`,
  `    <changefreq>${r.changefreq}</changefreq>`,
  `    <priority>${r.priority}</priority>`,
  '  </url>',
].join('\n')).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
writeFileSync(join(ROOT, 'sitemap.xml'), xml, 'utf8');

const count = {};
for (const r of rows) { const k = r.url.split('/')[1] || 'home'; count[k] = (count[k] || 0) + 1; }
console.log(`sitemap.xml: ${rows.length} URLs`);
console.log(count);
if (process.argv.includes('--verbose')) console.log(rows.map((r) => `${r.lastmod} ${r.url}`).join('\n'));

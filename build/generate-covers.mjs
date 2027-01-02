#!/usr/bin/env node
/**
 * generate-covers.mjs
 *
 * Generates unified, high-contrast, editorial Product Cover Cards (640x400)
 * for ALL 126 tools, games, tests, and guides in ToolBox — eliminating
 * noisy shrunk-down white webpage screenshots and baked-in PWA popups.
 *
 * Saves PNGs to build/tmp-covers/ -> convert-covers.py encodes to images/previews/*.webp
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(process.cwd());
const TMP_DIR = path.join(ROOT, 'build', 'tmp-covers');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

fs.mkdirSync(TMP_DIR, { recursive: true });

// Curated high-contrast editorial palettes (pop cleanly on Light #F6F8FB AND Dark #141923)
const PALETTES = {
  cat01: { label: 'K-직장인', bg: 'linear-gradient(135deg, #064e3b 0%, #0f766e 100%)', glow: 'rgba(52, 211, 153, 0.35)', accent: '#6ee7b7', glyph: 'briefcase' },
  cat02: { label: '공직·행정', bg: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)', glow: 'rgba(96, 165, 250, 0.32)', accent: '#93c5fd', glyph: 'doc' },
  cat03: { label: '캠퍼스·Z', bg: 'linear-gradient(135deg, #1e1b4b 0%, #2563eb 100%)', glow: 'rgba(129, 140, 248, 0.38)', accent: '#a5b4fc', glyph: 'cap' },
  cat04: { label: '밀리터리', bg: 'linear-gradient(135deg, #1c2416 0%, #3f5230 100%)', glow: 'rgba(163, 230, 53, 0.25)', accent: '#bef264', glyph: 'shield' },
  cat05: { label: 'SNS·크리에이터', bg: 'linear-gradient(135deg, #500724 0%, #be185d 100%)', glow: 'rgba(244, 114, 182, 0.38)', accent: '#f9a8d4', glyph: 'spark' },
  cat06: { label: 'AI·미래테크', bg: 'linear-gradient(135deg, #071320 0%, #0e7490 100%)', glow: 'rgba(34, 211, 238, 0.35)', accent: '#67e8f9', glyph: 'chip' },
  cat07: { label: '심리·운명', bg: 'linear-gradient(135deg, #2e1065 0%, #6d28d9 100%)', glow: 'rgba(192, 132, 252, 0.38)', accent: '#d8b4fe', glyph: 'mind' },
  cat08: { label: 'SF·우주', bg: 'linear-gradient(135deg, #06101f 0%, #1d4ed8 100%)', glow: 'rgba(56, 189, 248, 0.40)', accent: '#7dd3fc', glyph: 'orbit' },
  cat09: { label: '일상 유틸', bg: 'linear-gradient(135deg, #271c12 0%, #b45309 100%)', glow: 'rgba(251, 191, 36, 0.32)', accent: '#fcd34d', glyph: 'tool' },
  cat10: { label: '감각 토이', bg: 'linear-gradient(135deg, #0c2633 0%, #0891b2 100%)', glow: 'rgba(45, 212, 191, 0.36)', accent: '#5eead4', glyph: 'wave' },
  classic: { label: '실용 유틸', bg: 'linear-gradient(135deg, #0c2d48 0%, #0284c7 100%)', glow: 'rgba(56, 189, 248, 0.40)', accent: '#7dd3fc', glyph: 'tool' },
  games: { label: '미니 게임', bg: 'linear-gradient(135deg, #1e1b4b 0%, #7c3aed 100%)', glow: 'rgba(167, 139, 250, 0.40)', accent: '#c4b5fd', glyph: 'game' },
  tests: { label: '심리 테스트', bg: 'linear-gradient(135deg, #3b0764 0%, #a21caf 100%)', glow: 'rgba(232, 121, 249, 0.35)', accent: '#f0abfc', glyph: 'mind' },
  guides: { label: '심층 가이드', bg: 'linear-gradient(135deg, #18181b 0%, #334155 100%)', glow: 'rgba(250, 204, 21, 0.24)', accent: '#fde047', glyph: 'book' },
};

// Crisp minimal geometric SVG watermarks (single consistent stroke weight, 100% vector)
const GLYPHS = {
  briefcase: `<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>`,
  doc: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>`,
  cap: `<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>`,
  shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>`,
  spark: `<path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.5 5.7 21 8 13.8 2 9.2h7.6z"/>`,
  chip: `<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>`,
  mind: `<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 15c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2"/>`,
  orbit: `<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)"/>`,
  tool: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>`,
  wave: `<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0 4 4 4 0"/>`,
  game: `<rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4"/><circle cx="15" cy="11" r="1"/><circle cx="17.5" cy="13.5" r="1"/>`,
  book: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>`,
};

// Gather ALL items from locales/ko/tools.json + tests + guides + classic/games
const items = [];

// 1. 100 tools from locales/ko/tools.json
const toolsJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/ko/tools.json'), 'utf8'));
for (const [slug, info] of Object.entries(toolsJson)) {
  if (!info.url) continue;
  const catMatch = info.url.match(/\/tools\/(cat\d\d)-[^/]+\//);
  if (catMatch) {
    items.push({ key: slug, title: info.name, catKey: catMatch[1] });
  }
}

// 2. Classic tools (exact existing filenames)
const classics = [
  { key: 'lotto', title: '로또 번호 생성기', catKey: 'classic' },
  { key: 'meme', title: '밈 생성기', catKey: 'classic' },
  { key: 'textcount', title: '글자 수 세기', catKey: 'classic' },
];
items.push(...classics);

// 3. Games (exact existing filenames — eat gets real photo collage!)
const games = [
  { key: 'eat', title: '오늘 뭐 먹지?', catKey: 'games', isFoodCollage: true },
  { key: 'ladder', title: '사다리 게임', catKey: 'games' },
  { key: 'roulette', title: '원판 돌리기', catKey: 'games' },
  { key: 'carrot', title: '당근 피하기', catKey: 'games' },
  { key: 'rps', title: '가위바위보 승률 대결', catKey: 'games' },
  { key: 'keycap', title: '기계식 키캡 ASMR', catKey: 'games' },
  { key: 'stairs', title: '무한의 계단', catKey: 'games' },
  { key: 'lotto_sim', title: '로또 1등 수령 시뮬레이터', catKey: 'games' },
];
items.push(...games);

// 4. Tests (read titles directly from HTML <title> or <h1>)
const testsDir = path.join(ROOT, 'tests');
for (const f of fs.readdirSync(testsDir).sort()) {
  if (!f.endsWith('.html')) continue;
  const slug = f.replace(/\.html$/, '');
  const h = fs.readFileSync(path.join(testsDir, f), 'utf8');
  const m = h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || h.match(/<title[^>]*>([\s\S]*?)<\/title>/);
  let title = m ? m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s*[-|].*$/, '').trim() : slug;
  items.push({ key: `test-${slug}`, title, catKey: 'tests' });
}

// 5. Guides (read titles directly from HTML <h1>)
const guidesDir = path.join(ROOT, 'guides');
const GUIDE_SHORT = {
  'lotto-mathematics': '로또 6/45 확률의 수학적 진실',
  'korean-byte-character-guide': '한글 바이트와 글자 수 계산 원리',
  'game-theory-and-psychology': '가위바위보 게임이론과 심리전',
  'mechanical-keyboard-guide': '기계식 키보드 스위치 완벽 가이드',
  'decision-making-tools': '결정 피로와 랜덤 의사결정 심리학',
};
for (const f of fs.readdirSync(guidesDir).sort()) {
  if (!f.endsWith('.html')) continue;
  const slug = f.replace(/\.html$/, '');
  items.push({ key: `guide-${slug}`, title: GUIDE_SHORT[slug] || slug, catKey: 'guides' });
}

console.log(`Generating ${items.length} crisp editorial cover cards...`);

// Encode 4 real Korean dishes as base64 data URIs for eat.webp collage
function foodDataUri(name) {
  const fp = path.join(ROOT, 'tools/games/eat/images', `${name}.webp`);
  if (!fs.existsSync(fp)) return '';
  return 'data:image/webp;base64,' + fs.readFileSync(fp).toString('base64');
}

const FOOD_PHOTOS = ['김치찌개', '비빔밥', '삼겹살', '불고기'].map(foodDataUri).filter(Boolean);

function buildHtml(item, idx) {
  if (item.isFoodCollage && FOOD_PHOTOS.length === 4) {
    return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700;900&display=swap" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:640px;height:400px;overflow:hidden;position:relative;font-family:'Noto Sans KR',sans-serif;background:#0f172a}
  .grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr;width:100%;height:100%;gap:3px}
  .grid img{width:100%;height:100%;object-fit:cover;object-position:center}
  .scrim{position:absolute;inset:0;background:linear-gradient(to top, rgba(10,14,22,0.88) 0%, rgba(10,14,22,0.38) 52%, rgba(10,14,22,0.18) 100%)}
  .content{position:absolute;inset:0;padding:34px 38px;display:flex;flex-direction:column;justify-content:flex-end}
  .cat{font-size:16px;font-weight:700;color:#fcd34d;letter-spacing:0.04em;margin-bottom:8px}
  .title{font-size:52px;font-weight:900;color:#fff;line-height:1.12;letter-spacing:-0.03em;text-shadow:0 4px 24px rgba(0,0,0,0.55)}
</style></head><body>
  <div class="grid">${FOOD_PHOTOS.slice(0, 2).map((s) => `<img src="${s}">`).join('')}</div>
  <div class="scrim"></div>
  <div class="content">
    <div class="cat">결정 · 메뉴 추천</div>
    <div class="title">오늘 뭐 먹지?</div>
  </div>
</body></html>`;
  }

  const pal = PALETTES[item.catKey] || PALETTES.classic;
  const glyph = GLYPHS[pal.glyph] || GLYPHS.tool;
  // Clean title & dynamic font size so 100% of titles fit cleanly in 2–3 balanced lines
  const rawTitle = String(item.title || '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const len = rawTitle.length;
  const fontSize = len <= 8 ? 50 : len <= 13 ? 44 : len <= 18 ? 38 : len <= 24 ? 33 : 29;
  const patternType = idx % 3;
  const patternCss =
    patternType === 0
      ? `background-image:radial-gradient(rgba(255,255,255,0.11) 1.5px, transparent 1.5px);background-size:24px 24px;`
      : patternType === 1
      ? `background-image:linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px);background-size:48px 48px;`
      : `background-image:repeating-linear-gradient(-35deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 22px);`;

  // Subtle shift of glow position for organic variety
  const glowX = ['82%', '75%', '88%', '20%'][idx % 4];
  const glowY = ['20%', '80%', '50%', '18%'][idx % 4];

  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700;900&display=swap" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{
    width:640px;height:400px;overflow:hidden;position:relative;
    font-family:'Noto Sans KR',sans-serif;
    background:${pal.bg};
    color:#fff;
  }
  .pattern{position:absolute;inset:0;${patternCss}opacity:0.75}
  .glow{
    position:absolute;inset:0;
    background:radial-gradient(circle at ${glowX} ${glowY}, ${pal.glow} 0%, transparent 56%);
  }
  .watermark{
    position:absolute;right:-18px;bottom:-22px;width:230px;height:230px;
    color:${pal.accent};opacity:0.16;transform:rotate(-8deg);
  }
  .ring{
    position:absolute;right:-90px;top:-90px;width:280px;height:280px;
    border-radius:9999px;border:1px solid rgba(255,255,255,0.12);
  }
  .wrap{
    position:relative;z-index:2;width:100%;height:100%;
    padding:36px 40px 40px;
    display:flex;flex-direction:column;justify-content:space-between;
  }
  .cat{
    display:inline-flex;align-items:center;gap:8px;width:fit-content;
    font-size:15px;font-weight:700;letter-spacing:0.03em;
    color:${pal.accent};
  }
  .dot{width:8px;height:8px;border-radius:9999px;background:${pal.accent}}
  .title{
    font-size:${fontSize}px;font-weight:900;line-height:1.22;
    letter-spacing:-0.03em;word-break:keep-all;max-width:490px;
    text-shadow:0 4px 24px rgba(0,0,0,0.28);
  }
</style></head><body>
  <div class="pattern"></div>
  <div class="glow"></div>
  <div class="ring"></div>
  <svg class="watermark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${glyph}</svg>
  <div class="wrap">
    <div class="cat"><span class="dot"></span>${pal.label}</div>
    <div class="title">${rawTitle.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>
  </div>
</body></html>`;
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  defaultViewport: { width: 640, height: 400, deviceScaleFactor: 1 },
  args: ['--no-first-run', '--no-default-browser-check', '--disable-gpu-sandbox'],
});

const page = await browser.newPage();
// Wait once for Noto Sans KR font load via first item
let done = 0;
for (let i = 0; i < items.length; i++) {
  const item = items[i];
  const html = buildHtml(item, i);
  await page.setContent(html, { waitUntil: i === 0 ? 'networkidle0' : 'domcontentloaded' });
  if (i === 0) await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(TMP_DIR, `${item.key}.png`), type: 'png' });
  done++;
  if (done % 25 === 0 || done === items.length) {
    console.log(`[${done}/${items.length}] Rendered ${item.key}`);
  }
}

await browser.close();
console.log(`\nDone! Rendered ${done} editorial cover PNGs to build/tmp-covers/`);

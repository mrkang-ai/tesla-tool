#!/usr/bin/env node
/**
 * inject-previews.mjs
 *
 * Injects real live-captured WebP preview thumbnails (.tb-preview-wrap)
 * with motion-graphic CSS hover effects into:
 *   1. index.html (all 100 cat01..cat10 tools, 10 tests, 5 guides, curated hub, + sheen on 10 existing cards)
 *   2. category/cat01-work/index.html .. cat10-toy/index.html (all 100 tool cards)
 *
 * Idempotent: skips cards that already contain .tb-preview-wrap.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const PREVIEWS_DIR = path.join(ROOT, 'images', 'previews');

// Known mapping for classic / games / existing previews
const EXISTING_MAP = {
  '/tools/classic/lotto/': 'lotto.webp',
  '/tools/classic/meme-generator/': 'meme.webp',
  '/tools/classic/TextCount/': 'textcount.webp',
  '/tools/games/eat/': 'eat.webp',
  '/tools/games/ladder/': 'ladder.webp',
  '/tools/games/roulette/': 'roulette.webp',
  '/tools/games/carrot-dodger/': 'carrot.webp',
  '/tools/games/Rock-paper-scissors/': 'rps.webp',
  '/tools/games/keycap/': 'keycap.webp',
  '/tools/games/stair-game/': 'stairs.webp',
  '/tools/games/lotto-simulator/': 'lotto_sim.webp',
};

function resolvePreviewFile(href) {
  const clean = href.split('?')[0].split('#')[0];
  const withSlash = clean.endsWith('/') ? clean : clean + '/';
  if (EXISTING_MAP[withSlash]) return EXISTING_MAP[withSlash];

  // /tools/catXX-*/slug/
  const toolMatch = withSlash.match(/^\/tools\/cat\d\d-[^/]+\/([^/]+)\/$/);
  if (toolMatch) {
    const file = `${toolMatch[1]}.webp`;
    if (fs.existsSync(path.join(PREVIEWS_DIR, file))) return file;
  }

  // /tests/slug.html or /tests/slug
  const testMatch = clean.match(/^\/tests\/([^/]+?)(?:\.html)?$/);
  if (testMatch) {
    const file = `test-${testMatch[1]}.webp`;
    if (fs.existsSync(path.join(PREVIEWS_DIR, file))) return file;
  }

  // /guides/slug.html or /guides/slug
  const guideMatch = clean.match(/^\/guides\/([^/]+?)(?:\.html)?$/);
  if (guideMatch) {
    const file = `guide-${guideMatch[1]}.webp`;
    if (fs.existsSync(path.join(PREVIEWS_DIR, file))) return file;
  }

  return null;
}

function buildPreviewHtml(previewFile, altText, numLabel = '', flush = false) {
  const numHtml = numLabel ? `<span class="tb-preview-num">${numLabel}</span>` : '';
  return `<div class="tb-preview-wrap${flush ? ' is-flush' : ''}" aria-hidden="true">
<img alt="${altText.replace(/"/g, '&quot;')} 실행 화면" class="tb-preview-img" loading="lazy" decoding="async" width="640" height="400" src="/images/previews/${previewFile}"/>
<div class="tb-preview-vignette"></div>
<div class="tb-preview-sheen"></div>
<span class="tb-preview-dots"><i></i><i></i><i></i></span>
${numHtml}
<span class="tb-preview-live">LIVE</span>
</div>`;
}

// =========================================================================
// 1. Update index.html
// =========================================================================
const indexPath = path.join(ROOT, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
let stats = { tools100: 0, tests: 0, guides: 0, curated: 0, existingUpgraded: 0 };

// 1a. All .portal-card links
indexHtml = indexHtml.replace(
  /<a\b([^>]*class="[^"]*portal-card[^"]*"[^>]*href="([^"]+)"[^>]*)>([\s\S]*?)<\/a>/g,
  (full, attrs, href, inner) => {
    // Already upgraded?
    if (inner.includes('tb-preview-wrap')) return full;

    // Upgrade existing 10 preview cards (classic/games) with sheen + LIVE badge
    if (inner.includes('images/previews/')) {
      let updatedInner = inner.replace(
        /<div class="relative w-full aspect-\[16\/10\][^"]*">\s*(<img[^>]*>)/,
        `<div class="relative w-full aspect-[16/10] bg-slate-100 dark:bg-slate-900 overflow-hidden tb-preview-wrap is-flush">\n$1\n<div class="tb-preview-sheen"></div>\n<span class="tb-preview-live">LIVE</span>`
      );
      if (updatedInner !== inner) {
        stats.existingUpgraded++;
        return `<a${attrs}>${updatedInner}</a>`;
      }
      return full;
    }

    const previewFile = resolvePreviewFile(href);
    if (!previewFile) return full;

    // Extract title for alt text
    const titleMatch = inner.match(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/) || inner.match(/<p[^>]*font-bold[^>]*>([\s\S]*?)<\/p>/);
    const altText = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : 'ToolBox';

    // Extract #XX number badge if present (cat01..cat10) — omitted on thumbnail so star button never overlaps
    const numLabel = '';

    // Case A: cat01..cat10 tool cards
    if (/^\/tools\/cat\d\d-/.test(href)) {
      const preview = buildPreviewHtml(previewFile, altText, numLabel, false);
      const updatedInner = inner.replace(/^\s*<div>/, `\n<div>\n${preview}`);
      if (updatedInner !== inner) {
        stats.tools100++;
        return `<a${attrs}>${updatedInner}</a>`;
      }
    }

    // Case B: /tests/ cards (switch sm:flex-row -> flex-col so 16:10 thumbnail spans cleanly)
    if (href.startsWith('/tests/')) {
      const preview = buildPreviewHtml(previewFile, altText, 'TEST', false);
      const newAttrs = attrs.replace('sm:flex-row ', '').replace('p-6', 'p-4 sm:p-5');
      const updatedInner = `\n${preview}${inner}`;
      stats.tests++;
      return `<a${newAttrs}>${updatedInner}</a>`;
    }

    // Case C: /guides/ cards
    if (href.startsWith('/guides/')) {
      const preview = buildPreviewHtml(previewFile, altText, 'GUIDE', false);
      const updatedInner = inner.replace(/^\s*<div>/, `\n<div>\n${preview}`);
      if (updatedInner !== inner) {
        stats.guides++;
        return `<a${attrs}>${updatedInner}</a>`;
      }
    }

    return full;
  }
);

// 1b. Curated hub cards inside "핵심 실용 도구 & 심층 가이드"
const hubMarker = '핵심 실용 도구 &amp; 심층 가이드';
const hubStart = indexHtml.indexOf(hubMarker);
if (hubStart >= 0) {
  const sectionEnd = indexHtml.indexOf('</section>', hubStart);
  if (sectionEnd > hubStart) {
    let hubChunk = indexHtml.slice(hubStart, sectionEnd);
    hubChunk = hubChunk.replace(
      /<a href="([^"]+)" class="block rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800\/60 p-3\.5 hover:border-sky-500 transition-colors">([\s\S]*?)<\/a>/g,
      (full, href, inner) => {
        if (inner.includes('tb-preview-wrap')) return full;
        const previewFile = resolvePreviewFile(href);
        if (!previewFile) return full;
        const tm = inner.match(/font-bold[^>]*>([\s\S]*?)<\/div>/);
        const altText = tm ? tm[1].replace(/<[^>]+>/g, '').trim() : 'ToolBox';
        const preview = buildPreviewHtml(previewFile, altText, '', false);
        stats.curated++;
        return `<a href="${href}" class="group block rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 hover:border-sky-500 hover:shadow-md transition-all">${preview}${inner}</a>`;
      }
    );
    indexHtml = indexHtml.slice(0, hubStart) + hubChunk + indexHtml.slice(sectionEnd);
  }
}

// Bust core.css cache version in index.html
indexHtml = indexHtml.replace(/core\.css\?v=\d+/g, 'core.css?v=445');
fs.writeFileSync(indexPath, indexHtml, 'utf8');

// =========================================================================
// 2. Update all 10 category/catXX-*/index.html pages
// =========================================================================
const catRoot = path.join(ROOT, 'category');
let catCardsUpdated = 0;
let catFilesUpdated = 0;

for (const catDir of fs.readdirSync(catRoot).sort()) {
  if (!/^cat\d\d-/.test(catDir)) continue;
  const catFile = path.join(catRoot, catDir, 'index.html');
  if (!fs.existsSync(catFile)) continue;

  let html = fs.readFileSync(catFile, 'utf8');
  let localCount = 0;

  html = html.replace(
    /<div class="fw-card fw-card-hover flex flex-col justify-between group">([\s\S]*?)<a href="(\/tools\/cat\d\d-[^/]+\/[^/]+\/)"/g,
    (full, cardInner, href) => {
      if (cardInner.includes('tb-preview-wrap')) return full;
      const previewFile = resolvePreviewFile(href);
      if (!previewFile) return full;
      const tm = cardInner.match(/<h3[^>]*>([\s\S]*?)<\/h3>/);
      const altText = tm ? tm[1].replace(/<[^>]+>/g, '').trim() : 'ToolBox';
      const preview = buildPreviewHtml(previewFile, altText, '', false);
      localCount++;
      return `<div class="fw-card fw-card-hover flex flex-col justify-between group">\n${preview}${cardInner}<a href="${href}"`;
    }
  );

  // Bust core.css cache version
  html = html.replace(/core\.css\?v=\d+/g, 'core.css?v=445');

  if (localCount > 0) {
    fs.writeFileSync(catFile, html, 'utf8');
    catCardsUpdated += localCount;
    catFilesUpdated++;
  }
}

// =========================================================================
// 3. Bump Service Worker cache version
// =========================================================================
const swPath = path.join(ROOT, 'sw.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace(/toolbox-pwa-v\d+/, 'toolbox-pwa-v13');
  fs.writeFileSync(swPath, sw, 'utf8');
}

console.log('=== Injection Summary ===');
console.log('index.html:', stats);
console.log(`category pages updated: ${catFilesUpdated} files / ${catCardsUpdated} cards`);
console.log('sw.js bumped to toolbox-pwa-v13');
console.log('core.css bumped to ?v=445');

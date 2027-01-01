#!/usr/bin/env node
/**
 * capture-previews.mjs
 *
 * Captures real running screenshots of all 100 tools, 10 tests, and 5 guides
 * using local HTTP server + puppeteer-core + Chrome, then saves PNGs to a
 * temp folder for Pillow WebP compression into images/previews/.
 *
 * Usage:
 *   node build/capture-previews.mjs [--only=slug1,slug2] [--concurrency=4]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(process.cwd());
const TMP_DIR = path.join(ROOT, 'build', 'tmp-previews');
const OUT_DIR = path.join(ROOT, 'images', 'previews');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0].split('#')[0];
      let filePath = path.join(ROOT, decodeURIComponent(urlPath));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
        if (fs.existsSync(filePath + '.html')) filePath += '.html';
        else if (fs.existsSync(path.join(filePath, 'index.html'))) filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

function collectTargets() {
  const targets = [];

  // 100 tools under cat01..cat10
  const toolsRoot = path.join(ROOT, 'tools');
  for (const cat of fs.readdirSync(toolsRoot).sort()) {
    if (!/^cat\d\d-/.test(cat)) continue;
    const catDir = path.join(toolsRoot, cat);
    if (!fs.statSync(catDir).isDirectory()) continue;
    for (const slug of fs.readdirSync(catDir).sort()) {
      const idx = path.join(catDir, slug, 'index.html');
      if (fs.existsSync(idx)) {
        targets.push({
          key: slug,
          urlPath: `/tools/${cat}/${slug}/`,
          group: cat,
        });
      }
    }
  }

  // 10 tests
  const testsRoot = path.join(ROOT, 'tests');
  if (fs.existsSync(testsRoot)) {
    for (const file of fs.readdirSync(testsRoot).sort()) {
      if (!file.endsWith('.html')) continue;
      const slug = file.replace(/\.html$/, '');
      targets.push({
        key: `test-${slug}`,
        urlPath: `/tests/${file}`,
        group: 'tests',
      });
    }
  }

  // 5 guides
  const guidesRoot = path.join(ROOT, 'guides');
  if (fs.existsSync(guidesRoot)) {
    for (const file of fs.readdirSync(guidesRoot).sort()) {
      if (!file.endsWith('.html')) continue;
      const slug = file.replace(/\.html$/, '');
      targets.push({
        key: `guide-${slug}`,
        urlPath: `/guides/${file}`,
        group: 'guides',
      });
    }
  }

  return targets;
}

const args = process.argv.slice(2);
const onlyArg = args.find((a) => a.startsWith('--only='));
const onlySet = onlyArg ? new Set(onlyArg.slice(7).split(',').map((s) => s.trim())) : null;
const concArg = args.find((a) => a.startsWith('--concurrency='));
const CONCURRENCY = concArg ? Math.max(1, parseInt(concArg.slice(14), 10) || 4) : 4;
const SKIP_EXISTING = args.includes('--skip-existing');

const allTargets = collectTargets().filter((t) => (!onlySet || onlySet.has(t.key)));
const targets = SKIP_EXISTING
  ? allTargets.filter((t) => !fs.existsSync(path.join(OUT_DIR, `${t.key}.webp`)) && !fs.existsSync(path.join(TMP_DIR, `${t.key}.png`)))
  : allTargets;

console.log(`Targets to capture: ${targets.length} (total available: ${allTargets.length}, concurrency: ${CONCURRENCY})`);

if (targets.length === 0) {
  console.log('Nothing to capture.');
  process.exit(0);
}

const { server, port } = await startServer();
const BASE = `http://127.0.0.1:${port}`;
console.log(`Local server running at ${BASE}`);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: [
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--disable-gpu-sandbox',
    '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required',
    '--mute-audio',
  ],
  defaultViewport: { width: 1024, height: 640, deviceScaleFactor: 1 },
});

// Block external slow resources (ads, analytics, external fonts optional)
async function setupPage(page) {
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    if (
      url.includes('googlesyndication') ||
      url.includes('doubleclick') ||
      url.includes('googletagmanager') ||
      url.includes('google-analytics') ||
      url.includes('adservice.google') ||
      url.includes('pagead2')
    ) {
      req.abort();
      return;
    }
    req.continue();
  });
}

let done = 0;
let failed = [];

async function captureOne(page, target) {
  const outPng = path.join(TMP_DIR, `${target.key}.png`);
  try {
    await page.goto(BASE + target.urlPath, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 350));
    // Wait briefly for network/fonts/images without stalling forever
    await Promise.race([
      page.waitForNetworkIdle({ idleTime: 200, timeout: 2500 }).catch(() => {}),
      new Promise((r) => setTimeout(r, 2500)),
    ]);

    // Clean framing: hide site-wide fixed headers/navbars/floating widgets/cookie banners
    // so the actual running tool interface shines cleanly in the 16:10 thumbnail.
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
      const style = document.createElement('style');
      style.textContent = `
        #header-placeholder, #footer-placeholder, header#site-header, footer#site-footer,
        #fw-related-strip, #fw-floating-trigger, #fw-drawer-backdrop, #fw-side-drawer,
        #fw-fullscreen-exit-pill, #tbs-root, #tbs-toast,
        .fw-subnav, .fw-cat-strip, .fw-floating, #tb-retention-bar,
        #tb-bottom-nav, #tb-share-fab, #tb-related-fab, #tb-floating-bar,
        #tb-mobile-dock, #tb-toast, #tb-feedback-fab,
        .floating-btn, .floating-share, [id*="cookie"], [id*="feedback-modal"],
        .adsbygoogle, ins.adsbygoogle, .container-guide, #seo-guide {
          display: none !important;
        }
        /* Hide only top-level injected site chrome */
        body > header, body > footer {
          display: none !important;
        }
        body {
          padding-top: 0 !important;
          margin-top: 0 !important;
        }
        main {
          padding-top: 16px !important;
          padding-bottom: 16px !important;
          margin-top: 0 !important;
        }
        html, body {
          overflow: hidden !important;
        }
      `;
      document.head.appendChild(style);
      window.scrollTo(0, 0);
    });

    await new Promise((r) => setTimeout(r, 180));
    await page.screenshot({ path: outPng, type: 'png', clip: { x: 0, y: 0, width: 1024, height: 640 } });
    done++;
    if (done % 10 === 0 || done === targets.length) {
      console.log(`[${done}/${targets.length}] Captured ${target.key}`);
    }
  } catch (err) {
    failed.push({ key: target.key, url: target.urlPath, error: String(err).slice(0, 120) });
    console.warn(`FAIL ${target.key}: ${String(err).slice(0, 100)}`);
  }
}

let idx = 0;
async function worker() {
  const page = await browser.newPage();
  await setupPage(page);
  while (idx < targets.length) {
    const t = targets[idx++];
    await captureOne(page, t);
  }
  await page.close();
}

const workers = Array.from({ length: CONCURRENCY }, () => worker());
await Promise.all(workers);

await browser.close();
server.close();

console.log(`\nDone! Captured: ${done}/${targets.length}, Failed: ${failed.length}`);
if (failed.length) {
  console.log('Failed list:', JSON.stringify(failed, null, 2));
}

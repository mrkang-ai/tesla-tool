/**
 * 전/후 성능 측정: CDN 판(3457) vs 정적 CSS 판(3456)
 *
 * 매 실행마다 새 시크릿 컨텍스트(= 캐시 없음)로 열고, LCP·FCP·DCL·load·전송량을 수집한다.
 * 로컬 서버라 네트워크 지연은 없지만, CDN 판은 cdn.tailwindcss.com 에서 JS 를 받아
 * 브라우저에서 CSS 를 생성하는 비용이 그대로 드러난다.
 *
 * 실행: node build/measure-perf.mjs [반복횟수]
 */
import puppeteer from "puppeteer-core";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TARGETS = [
  ["home", "/"],
  ["cat01", "/category/cat01-work/"],
  ["tool", "/tools/cat01-work/stealth-excel/"],
];
const SERVERS = [
  ["전(CDN)", "http://127.0.0.1:3457"],
  ["후(정적)", "http://127.0.0.1:3456"],
];
const RUNS = Number(process.argv[2] || 3);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-first-run", "--no-default-browser-check", "--hide-scrollbars"],
  defaultViewport: { width: 1440, height: 900 },
});

const results = {};

for (const [label, base] of SERVERS) {
  for (const [pageName, path] of TARGETS) {
    const samples = [];
    for (let i = 0; i < RUNS; i++) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.evaluateOnNewDocument(() => {
        window.__lcp = 0;
        window.__fcp = 0;
        try {
          new PerformanceObserver((l) => {
            for (const e of l.getEntries()) window.__lcp = Math.max(window.__lcp, e.startTime);
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((l) => {
            for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__fcp = e.startTime;
          }).observe({ type: "paint", buffered: true });
          window.__transfers = [];
          new PerformanceObserver((l) => {
            for (const e of l.getEntries()) {
              const t = e.transferSize || 0;
              const isJs = e.initiatorType === "script" || /\.js(\?|$)/.test(e.name);
              window.__transfers.push({ name: e.name, size: t, isJs });
            }
          }).observe({ type: "resource", buffered: true });
        } catch {}
      });
      const t0 = Date.now();
      await page.goto(base + path, { waitUntil: "load", timeout: 60000 });
      // LCP 는 상호작용/스크롤로 확정되므로 잠시 대기
      await new Promise((r) => setTimeout(r, 2500));
      const m = await page.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0] || {};
        const tr = window.__transfers || [];
        const total = tr.reduce((a, b) => a + b.size, 0);
        const js = tr.filter((t) => t.isJs).reduce((a, b) => a + b.size, 0);
        return {
          ttfb: Math.round(nav.responseStart || 0),
          dcl: Math.round(nav.domContentLoadedEventEnd || 0),
          load: Math.round(nav.loadEventEnd || 0),
          fcp: Math.round(window.__fcp || 0),
          lcp: Math.round(window.__lcp || 0),
          requests: tr.length,
          kb: Math.round(total / 1024),
          jsKb: Math.round(js / 1024),
          wall: 0,
        };
      });
      m.wall = Date.now() - t0;
      samples.push(m);
      await ctx.close();
    }
    results[`${label} ${pageName}`] = {
      ttfb: Math.round(samples.reduce((a, b) => a + b.ttfb, 0) / samples.length),
      dcl: Math.round(samples.reduce((a, b) => a + b.dcl, 0) / samples.length),
      load: Math.round(samples.reduce((a, b) => a + b.load, 0) / samples.length),
      fcp: Math.round(samples.reduce((a, b) => a + b.fcp, 0) / samples.length),
      lcp: Math.round(samples.reduce((a, b) => a + b.lcp, 0) / samples.length),
      requests: Math.round(samples.reduce((a, b) => a + b.requests, 0) / samples.length),
      kb: Math.round(samples.reduce((a, b) => a + b.kb, 0) / samples.length),
      jsKb: Math.round(samples.reduce((a, b) => a + b.jsKb, 0) / samples.length),
    };
  }
}

await browser.close();

const keys = ["ttfb", "fcp", "lcp", "dcl", "load", "requests", "kb", "jsKb"];
for (const [pageName] of TARGETS) {
  const before = results[`전(CDN) ${pageName}`];
  const after = results[`후(정적) ${pageName}`];
  console.log(`\n=== ${pageName} ===`);
  console.log("항목        전(CDN)   후(정적)   변화");
  for (const k of keys) {
    const d = after[k] - before[k];
    const pct = before[k] ? Math.round((d / before[k]) * 100) : 0;
    const unit = ["requests", "kb", "jsKb"].includes(k) ? "" : "ms";
    console.log(`${k.padEnd(10)} ${String(before[k]).padStart(6)}  ${String(after[k]).padStart(7)}   ${d > 0 ? "+" : ""}${d}${unit}${pct ? ` (${pct}%)` : ""}`);
  }
}
console.log("\n" + JSON.stringify(results, null, 1));

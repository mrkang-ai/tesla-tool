import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = "https://tossgpt.online";
const TARGETS = [["home","/"],["tool","/tools/cat06-tech/json-beautifier/"],["cat01","/category/cat01-work/"]];
const RUNS = 3;
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", defaultViewport: { width: 1440, height: 900 } });
for (const [name, p] of TARGETS) {
  const s = [];
  for (let i = 0; i < RUNS; i++) {
    const ctx = await b.createBrowserContext();
    const page = await ctx.newPage();
    await page.evaluateOnNewDocument(() => {
      window.__lcp = 0; window.__fcp = 0; window.__tr = [];
      try {
        new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = Math.max(window.__lcp, e.startTime); }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__fcp = e.startTime; }).observe({ type: "paint", buffered: true });
        new PerformanceObserver(l => { for (const e of l.getEntries()) window.__tr.push(e.transferSize || 0); }).observe({ type: "resource", buffered: true });
      } catch {}
    });
    await page.goto(BASE + p, { waitUntil: "load", timeout: 60000 });
    await new Promise(r => setTimeout(r, 2500));
    s.push(await page.evaluate(() => {
      const n = performance.getEntriesByType("navigation")[0] || {};
      return { ttfb: Math.round(n.responseStart||0), dcl: Math.round(n.domContentLoadedEventEnd||0), load: Math.round(n.loadEventEnd||0), fcp: Math.round(window.__fcp||0), lcp: Math.round(window.__lcp||0), kb: Math.round((window.__tr||[]).reduce((a,c)=>a+c,0)/1024) };
    }));
    await ctx.close();
  }
  const avg = k => Math.round(s.reduce((a,x)=>a+x[k],0)/s.length);
  console.log(`${name.padEnd(6)} ttfb=${avg("ttfb")} fcp=${avg("fcp")} lcp=${avg("lcp")} dcl=${avg("dcl")} load=${avg("load")} 전송=${avg("kb")}KB`);
}
await b.close();

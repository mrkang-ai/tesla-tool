import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const pages = ["/", "/tools/cat06-tech/json-beautifier/", "/tools/games/carrot-dodger/", "/category/cat01-work/", "/guides/decision-making-tools"];
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", defaultViewport: { width: 1280, height: 800 } });
for (const p of pages) {
  const page = await b.newPage();
  const errs = [];
  page.on("console", m => { if (m.type() === "error") errs.push("CONSOLE: " + m.text().slice(0, 120)); });
  page.on("pageerror", e => errs.push("PAGEERROR: " + String(e).slice(0, 120)));
  page.on("requestfailed", r => errs.push("REQFAIL: " + r.url().slice(0, 100)));
  await page.goto("https://tossgpt.online" + p, { waitUntil: "load", timeout: 60000 });
  await new Promise(r => setTimeout(r, 2000));
  const t = await page.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; return { load: Math.round(n.loadEventEnd), dcl: Math.round(n.domContentLoadedEventEnd) }; });
  console.log(`${p.padEnd(42)} load=${t.load}ms dcl=${t.dcl}ms 오류=${errs.length}`);
  errs.slice(0, 3).forEach(e => console.log("   " + e));
  await page.close();
}
await b.close();

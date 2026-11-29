// 분석 로더·공유 이벤트 검증
import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = "http://127.0.0.1:3456";
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", defaultViewport: { width: 1280, height: 860 } });

async function probe(path, click) {
  const p = await b.newPage();
  const reqs = [];
  p.on("request", (r) => { if (r.url().includes("googletagmanager")) reqs.push(r.url().slice(0, 70)); });
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 80)));
  await p.goto(BASE + path, { waitUntil: "load", timeout: 30000 });
  await new Promise((r) => setTimeout(r, 2500));
  if (click) {
    await p.click("#tbs-fab");
    await new Promise((r) => setTimeout(r, 200));
    await p.click('[data-act="copy"]');
    await new Promise((r) => setTimeout(r, 500));
  }
  const info = await p.evaluate(() => {
    const dl = (window.dataLayer || []).map((a) => Array.from(a));
    return {
      gtagScripts: document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').length,
      ready: !!window.__tbGaReady,
      cfgs: dl.filter((x) => x[0] === "config").map((x) => x[1]),
      events: dl.filter((x) => x[0] === "event").map((x) => x[1] + ":" + (x[2] && (x[2].method || "") ))
    };
  });
  console.log(path.padEnd(42), JSON.stringify(info), "| gtm요청", reqs.length, errs.length ? "| 오류 " + errs[0] : "");
  await p.close();
}

await probe("/tools/cat06-tech/json-beautifier/", true);
await probe("/tests/meme-level.html", true);
await probe("/category/cat02-public/", false);
await probe("/", false);
await probe("/about.html", false);
await b.close();

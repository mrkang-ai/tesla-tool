// 1024~1920 전체 폭 스윕 (한/영) — 페이지 1장 재사용으로 안정화
import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = (process.argv[2] || "http://127.0.0.1:8787").replace(/\/$/, "");
const PATHS = (process.argv[3] || "/tools/cat10-toy/fidget-spinner/").split(",");
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
const page = await b.newPage();
let fails = 0;

async function check(path, w, lang) {
  await page.setViewport({ width: w, height: 900 });
  await page.goto(BASE + path, { waitUntil: "load", timeout: 60000 });
  await page.evaluate((l) => { try { localStorage.setItem("language", l); } catch (e) {} }, lang);
  await page.reload({ waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => {
    const h = document.querySelector("#header-placeholder header");
    return h && h.querySelector("#header-search-btn") && h.classList.contains("site-header");
  }, { timeout: 20000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 500));
  return page.evaluate(() => {
    const iw = innerWidth;
    window.scrollTo(0, 0);
    const header = document.querySelector("#header-placeholder header");
    if (!header) return { noHeader: true };
    const cont = header.firstElementChild;
    const left = cont.children[0], right = cont.children[cont.children.length - 1];
    const lr = left.getBoundingClientRect(), rr = right.getBoundingClientRect();
    const els = [...header.querySelectorAll("button,a,span,svg,kbd")].filter(el => {
      const x = el.getBoundingClientRect(), s = getComputedStyle(el);
      return x.width > 0 && x.height > 0 && s.visibility !== "hidden";
    });
    const maxRight = Math.max(...els.map(e => e.getBoundingClientRect().right));
    const over = els.filter(e => e.getBoundingClientRect().right > iw + 0.5).length;
    const rc = [...right.children].filter(e => e.getBoundingClientRect().width > 0);
    const last = rc[rc.length - 1];
    const lx = last.getBoundingClientRect();
    const cx = Math.min(iw - 1, (lx.left + lx.right) / 2), cy = (lx.top + lx.bottom) / 2;
    const hit = document.elementFromPoint(cx, cy);
    return {
      iw, gapGroups: Math.round(rr.left - lr.right), leftW: Math.round(lr.width), rightW: Math.round(rr.width),
      maxRight: Math.round(maxRight), slack: Math.round(iw - maxRight), over, docOx: document.documentElement.scrollWidth - iw,
      lastHit: !!(hit && (hit === last || last.contains(hit) || hit.contains(last))),
      headerH: Math.round(header.getBoundingClientRect().height),
      labelsHidden: [...header.querySelectorAll(".hdr-label")].every(e => getComputedStyle(e).display === "none"),
      lang: document.documentElement.lang,
    };
  });
}

const widths = [1920, 1600, 1536, 1440, 1366, 1280, 1200, 1100, 1024];
for (const p of PATHS) {
  for (const w of widths) {
    for (const lang of ["ko", "en"]) {
      const r = await check(p, w, lang);
      const ok = !r.noHeader && r.over === 0 && r.docOx === 0 && r.lastHit && r.slack >= 8 && (w < 1024 || r.labelsHidden);
      if (!ok) fails++;
      console.log(`${ok ? "OK  " : "FAIL"} ${p} @${w} ${lang} gap=${r.gapGroups} L=${r.leftW} R=${r.rightW} maxRight=${r.maxRight} slack=${r.slack} over=${r.over} docOx=${r.docOx} hit=${r.lastHit} hdrH=${r.headerH} labelsHidden=${r.labelsHidden} lang=${r.lang}`);
    }
  }
}
await b.close();
console.log("FAILS:", fails);
process.exit(fails ? 1 : 0);

// 최종 증거: 폭별 헤더 실측 + 스크린샷 (증거 폴더로 저장)
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = (process.argv[2] || "http://127.0.0.1:8787").replace(/\/$/, "");
const OUTDIR = process.argv[3] || "build/out";
const PATHS = ["/tools/cat10-toy/fidget-spinner/", "/tools/cat10-toy/invisible-cow/", "/", "/category/cat01-work/"];
const SIZES = [[1920, 0], [1600, 1], [1536, 1], [1440, 1], [1366, 1], [1280, 1]];
fs.mkdirSync(OUTDIR, { recursive: true });
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
const page = await b.newPage();
const rows = [];
async function load(p) {
  await page.goto(BASE + p, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => { const h = document.querySelector("#header-placeholder header"); return h && h.classList.contains("site-header") && h.querySelector("#header-search-btn"); }, { timeout: 20000 });
  for (let i = 0; i < 30; i++) { if (await page.evaluate(() => document.fonts.check('24px "Material Symbols Outlined"'))) break; await new Promise(r => setTimeout(r, 400)); }
  await new Promise(r => setTimeout(r, 400));
  await page.evaluate(() => window.scrollTo(0, 0));
}
for (const p of PATHS) {
  for (const [w, shot] of SIZES) {
    await page.setViewport({ width: w, height: 900 });
    await load(p);
    const m = await page.evaluate(() => {
      window.scrollTo(0, 0);
      const iw = innerWidth;
      const header = document.querySelector("#header-placeholder header");
      const els = [...header.querySelectorAll("button,a,span,svg,kbd")].filter(el => { const x = el.getBoundingClientRect(), s = getComputedStyle(el); return x.width > 0 && x.height > 0 && s.visibility !== "hidden"; });
      const maxRight = Math.max(...els.map(e => e.getBoundingClientRect().right));
      const overCount = els.filter(e => e.getBoundingClientRect().right > iw + 0.5).length;
      // 우측 클러스터 마지막 보이는 자식
      const right = header.firstElementChild.children[header.firstElementChild.children.length - 1];
      const rc = [...right.children].filter(e => e.getBoundingClientRect().width > 0);
      const lastEl = rc[rc.length - 1];
      const r = lastEl.getBoundingClientRect();
      const hit = document.elementFromPoint(Math.min(iw - 1, (r.left + r.right) / 2), (r.top + r.bottom) / 2);
      return {
        iw, maxRight: Math.round(maxRight), overflowCount: overCount, docOverflowX: document.documentElement.scrollWidth - iw,
        lastControl: (lastEl.id || lastEl.className.split(" ")[0]), lastRight: Math.round(r.right), lastHitOk: !!(hit && (hit === lastEl || lastEl.contains(hit) || hit.contains(lastEl))),
        headerChildMaxRight: Math.round(Math.max(...[...header.querySelectorAll(":scope > div > div")].map(e => e.getBoundingClientRect().right))),
        themeIcon: (() => { const t = header.querySelector(".theme-toggle-icon"); return t ? { w: Math.round(t.getBoundingClientRect().width), html: t.innerHTML.slice(0, 60) } : null; })(),
        labelsHidden: [...header.querySelectorAll(".hdr-label")].every(e => getComputedStyle(e).display === "none"),
      };
    });
    rows.push({ path: p, w, ...m });
    if (shot) {
      const name = `${p === "/" ? "home" : p.includes("category") ? "category" : p.split("/")[3]}-${w}.png`;
      await page.screenshot({ path: `${OUTDIR}/${name}`, clip: { x: 0, y: 0, width: w, height: 96 } });
    }
  }
}
await b.close();
console.log("path".padEnd(34), "w".padEnd(5), "maxRight", "over", "docOx", "lastRight", "hit", "labels", "themeIcon");
for (const r of rows) console.log(r.path.padEnd(34), String(r.w).padEnd(5), String(r.maxRight).padEnd(8), String(r.overflowCount).padEnd(4), String(r.docOverflowX).padEnd(5), String(r.lastRight).padEnd(9), String(r.lastHitOk).padEnd(5), String(r.labelsHidden).padEnd(6), JSON.stringify(r.themeIcon));
const bad = rows.filter(r => r.overflowCount > 0 || r.docOverflowX > 0 || !r.lastHitOk || r.maxRight > r.iw);
console.log("BAD ROWS:", bad.length);
fs.writeFileSync(`${OUTDIR}/header-measure.json`, JSON.stringify(rows, null, 1));
process.exit(bad.length ? 1 : 0);

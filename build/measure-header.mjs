// 헤더 우측 컨트롤 잘림 측정 (읽기 전용)
// 사용법: node build/measure-header.mjs <baseUrl> [path1,path2] [w1,w2,...]
import puppeteer from "puppeteer-core";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = (process.argv[2] || "https://tossgpt.online").replace(/\/$/, "");
const PATHS = (process.argv[3] || "/tools/cat10-toy/fidget-spinner/,/tools/cat10-toy/invisible-cow/").split(",");
const WIDTHS = (process.argv[4] || "1920,1600,1440,1366,1280,1100,1024,900,768,390").split(",").map(Number);

const b = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  defaultViewport: { width: 1440, height: 900 },
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

let failed = 0;
for (const path of PATHS) {
  for (const w of WIDTHS) {
    const ctx = await b.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: w, height: 900 });
    await page.goto(BASE + path, { waitUntil: "load", timeout: 60000 });
    // 헤더 마운트 대기
    await page.waitForFunction(() => {
      const h = document.querySelector("#header-placeholder header") || document.querySelector("header");
      return h && h.querySelector("#header-search-btn");
    }, { timeout: 20000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 800));
    const m = await page.evaluate(() => {
      const iw = window.innerWidth;
      const de = document.documentElement;
      const header = document.querySelector("#header-placeholder header") || document.querySelector("header");
      const out = { iw, scrollW: de.scrollWidth, bodyScrollW: document.body.scrollWidth, overflowX: de.scrollWidth - iw };
      if (!header) return { ...out, error: "no header" };
      const container = header.firstElementChild;
      const cs = getComputedStyle(header);
      const ccs = getComputedStyle(container);
      out.header = { left: Math.round(header.getBoundingClientRect().left), right: Math.round(header.getBoundingClientRect().right), pos: cs.position, overflow: cs.overflowX };
      out.container = { left: Math.round(container.getBoundingClientRect().left), right: Math.round(container.getBoundingClientRect().right), w: Math.round(container.getBoundingClientRect().width), maxW: ccs.maxWidth, padding: ccs.paddingLeft };
      const groups = [...container.children];
      out.groups = groups.map(g => {
        const r = g.getBoundingClientRect();
        return { cls: g.className.slice(0, 40), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width) };
      });
      // 헤더 내 모든 요소 중 뷰포트를 넘는 것
      const over = [...header.querySelectorAll("*")].map(el => {
        const r = el.getBoundingClientRect();
        return { el, r };
      }).filter(({ el, r }) => r.width > 0 && r.height > 0 && r.right > iw + 0.5 && getComputedStyle(el).visibility !== "hidden");
      // 헤더 최우측 (보이는 요소 기준)
      const vis = [...header.querySelectorAll("button, a, input, kbd, #current-language-text, svg")].filter(el => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
      });
      out.maxRight = Math.round(Math.max(0, ...vis.map(el => el.getBoundingClientRect().right)));
      out.maxRightEl = (() => {
        let best = null, br = -1e9;
        for (const el of vis) { const r = el.getBoundingClientRect(); if (r.right > br) { br = r.right; best = el; } }
        return best ? { tag: best.tagName, id: best.id, text: (best.innerText || best.getAttribute("title") || "").trim().slice(0, 24), right: Math.round(br) } : null;
      })();
      out.overflowCount = over.length;
      out.overflowTop = over.slice(0, 12).map(({ el, r }) => ({ tag: el.tagName, id: el.id, cls: String(el.className).slice(0, 50), right: Math.round(r.right) }));
      // 우측 클러스터 자식들 상태
      const right = groups[groups.length - 1];
      out.rightChildren = right ? [...right.children].map(el => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        const hidden = s.display === "none" || r.width === 0;
        return { id: el.id || el.className.slice(0, 28), hidden, left: Math.round(r.left), right: Math.round(r.right), text: (el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 20) };
      }) : [];
      // 마지막으로 보이는 우측 컨트롤 클릭 가능 여부
      const shown = out.rightChildren.filter(c => !c.hidden);
      const last = shown[shown.length - 1];
      if (last) {
        const el = [...right.children][out.rightChildren.indexOf(last)];
        const r = el.getBoundingClientRect();
        const cx = Math.min(iw - 1, Math.max(0, (r.left + r.right) / 2));
        const cy = Math.max(0, (r.top + r.bottom) / 2);
        const hit = document.elementFromPoint(cx, cy);
        out.lastControl = {
          id: last.id, center: [Math.round(cx), Math.round(cy)], inside: r.right <= iw && r.left >= 0,
          hitOk: !!(hit && (hit === el || el.contains(hit) || hit.contains(el))), hitTag: hit ? hit.tagName + (hit.id ? "#" + hit.id : "") : null,
        };
      }
      // 헤더가 sticky 하면서 헤더 자체가 넘치는지: 헤더 내부 가로 넘침
      out.headerScrollW = header.scrollWidth; out.headerClientW = header.clientWidth;
      return out;
    });
    const bad = (m.maxRight > m.iw) || (m.overflowX > 0) || (m.lastControl && !m.lastControl.hitOk) || m.overflowCount > 0;
    if (bad) failed++;
    console.log(`\n=== ${path} @ ${w} === ${bad ? "FAIL" : "OK"}`);
    console.log(JSON.stringify({ iw: m.iw, maxRight: m.maxRight, overflowX: m.overflowX, headerScrollW: m.headerScrollW, headerClientW: m.headerClientW, overflowCount: m.overflowCount, maxRightEl: m.maxRightEl, lastControl: m.lastControl }, null, 0));
    if (bad) {
      console.log("groups:", JSON.stringify(m.groups));
      console.log("overflowTop:", JSON.stringify(m.overflowTop));
      console.log("right:", JSON.stringify(m.rightChildren));
    }
    await ctx.close();
  }
}
await b.close();
console.log(`\nTOTAL FAIL: ${failed}`);
process.exit(failed ? 1 : 0);

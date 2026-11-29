/**
 * Tailwind 전환 전/후 레이아웃·색 비교 검증
 *
 * 같은 페이지를 두 서버(전=CDN판, 후=정적 CSS판)에서 열어
 * 주요 요소의 위치·크기·색·타이포를 수치로 뽑아 비교한다.
 * 스크린샷 픽셀 비교와 달리 애니메이션 타이밍에 흔들리지 않는다.
 *
 * 실행: node build/verify-visual.mjs
 *   전제: 3456 = 현재 작업본, 3457 = HEAD(전환 전) 서버
 */
import puppeteer from "puppeteer-core";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BEFORE = "http://127.0.0.1:3457";
const AFTER = "http://127.0.0.1:3456";

const PAGES = [
  ["home", "/"],
  ["cat01", "/category/cat01-work/"],
  ["test", "/tests/office-survival"],
  ["json(dark)", "/tools/cat06-tech/json-beautifier/"],
  ["carrot(orange)", "/tools/games/carrot-dodger/"],
  ["roulette(purple)", "/tools/games/roulette/"],
  ["guide", "/guides/lotto-mathematics"],
  ["unit(no-config)", "/tools/cat09-life/unit-converter/"],
  ["tool-work", "/tools/cat01-work/stealth-excel/"],
];

const SELECTORS = [
  "header", "h1", "h2", ".card", ".badge", "a.bg-primary", "button.bg-primary",
  ".category-btn", "nav a", "footer", "main", "input", ".prose",
];

const PROPS = [
  "display", "position", "width", "height", "color", "backgroundColor",
  "fontSize", "fontWeight", "paddingTop", "paddingLeft", "marginTop",
  "borderTopWidth", "borderRadius", "lineHeight", "opacity", "visibility",
];

async function collect(page, url) {
  await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 });
  await new Promise((r) => setTimeout(r, 1200));
  return await page.evaluate((sels, props) => {
    const out = {};
    for (const sel of sels) {
      const els = [...document.querySelectorAll(sel)].slice(0, 3);
      if (!els.length) continue;
      out[sel] = els.map((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const rec = { rect: [Math.round(r.x), Math.round(r.y + window.scrollY), Math.round(r.width), Math.round(r.height)] };
        for (const p of props) rec[p] = cs[p];
        return rec;
      });
    }
    out.__meta = {
      docHeight: document.documentElement.scrollHeight,
      docWidth: document.documentElement.scrollWidth,
      elementCount: document.querySelectorAll("*").length,
      sheets: [...document.styleSheets].map((s) => {
        try { return (s.href || "inline").split("/").slice(-1)[0]; } catch { return "blocked"; }
      }),
      inlineClass: document.documentElement.className,
      htmlStyle: document.documentElement.getAttribute("style") || "",
    };
    return out;
  }, SELECTORS, PROPS);
}

function compare(a, b) {
  const diffs = [];
  for (const sel of Object.keys(a)) {
    if (sel === "__meta") continue;
    if (!b[sel]) { diffs.push(`${sel}: 후 버전에 요소 없음`); continue; }
    const n = Math.min(a[sel].length, b[sel].length);
    for (let i = 0; i < n; i++) {
      const ea = a[sel][i], eb = b[sel][i];
      for (const key of Object.keys(ea)) {
        let va = ea[key], vb = eb[key];
        if (key === "rect") {
          const d = va.map((v, k) => Math.abs(v - vb[k]));
          if (Math.max(...d) > 2) diffs.push(`${sel}[${i}] rect ${va.join(",")} → ${vb.join(",")}`);
          continue;
        }
        if (va === vb) continue;
        if (key === "opacity" && Math.abs(parseFloat(va) - parseFloat(vb)) < 0.01) continue;
        diffs.push(`${sel}[${i}] ${key}: ${va} → ${vb}`);
      }
    }
  }
  return diffs;
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--force-device-scale-factor=1"],
  defaultViewport: { width: 1440, height: 900 },
});

const page = await browser.newPage();
const report = [];
for (const [name, path] of PAGES) {
  let before, after;
  try {
    before = await collect(page, BEFORE + path);
    after = await collect(page, AFTER + path);
  } catch (e) {
    report.push({ page: name, error: String(e).slice(0, 120) });
    continue;
  }
  const diffs = compare(before, after);
  report.push({
    page: name,
    sheetsBefore: before.__meta.sheets.length,
    sheetsAfter: after.__meta.sheets.length,
    docH: `${before.__meta.docHeight}→${after.__meta.docHeight}`,
    els: `${before.__meta.elementCount}→${after.__meta.elementCount}`,
    diffCount: diffs.length,
    diffs: diffs.slice(0, 12),
  });
}
await browser.close();
console.log(JSON.stringify(report, null, 1));

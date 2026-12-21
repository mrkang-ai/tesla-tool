// 헤더 우측 컨트롤 실제 클릭 스모크 — 컨트롤마다 페이지 새로고침 후 1개씩 검증
import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = (process.argv[2] || "http://127.0.0.1:8787").replace(/\/$/, "");
const PATH = process.argv[3] || "/tools/cat10-toy/fidget-spinner/";
const W = Number(process.argv[4] || 1280);
const SHOT = process.argv[5] || "";
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
const page = await b.newPage();
let dialogs = [];
page.on("dialog", async d => { dialogs.push(d.type() + ":" + d.message().slice(0, 30)); await d.accept(); });
await page.setViewport({ width: W, height: 900 });

async function load() {
  await page.goto(BASE + PATH, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => {
    const h = document.querySelector("#header-placeholder header");
    return h && h.classList.contains("site-header") && h.querySelector("#header-search-btn");
  }, { timeout: 20000 });
  // 아이콘 폰트(Material Symbols) 로드까지 대기 — 안 하면 'dark_mode' 텍스트 폴백으로 히트테스트가 틀린다
  for (let i = 0; i < 30; i++) {
    const ok = await page.evaluate(() => document.fonts.check('24px "Material Symbols Outlined"'));
    if (ok) break;
    await new Promise(r => setTimeout(r, 400));
  }
  await new Promise(r => setTimeout(r, 400));
}

const cases = [
  ["header-search-btn", "#header-search-btn", async () => { const e = await page.evaluate(() => !!document.getElementById("cmd-palette-input")); await page.keyboard.press("Escape"); return e; }],
  ["header-feedback-btn", "#header-feedback-btn", async () => page.evaluate(() => { const m = document.getElementById("toolbox-feedback-modal"); return !!m && m.getBoundingClientRect().height > 50; })],
  ["header-streak-btn", "#header-streak-btn", async () => page.evaluate(() => { const m = document.getElementById("toolbox-streak-modal"); return !!m && m.getBoundingClientRect().height > 50; })],
  ["header-fav-btn", "#header-fav-btn", async () => page.evaluate(() => document.getElementById("header-fav-btn").getAttribute("title"))],
  ["language-dropdown-btn", "#language-dropdown-btn", async () => page.evaluate(() => {
    const w = document.getElementById("language-dropdown-btn").closest(".fw-dropdown");
    const m = w.querySelector(".fw-dropdown-menu"); const r = m.getBoundingClientRect();
    return { active: m.classList.contains("is-active"), display: getComputedStyle(m).display, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], inView: r.right <= innerWidth + 0.5 && r.left >= 0 };
  })],
  ["copy-link-btn", "#copy-link-btn", async () => dialogs.slice(-1)[0] || "no-dialog"],
  ["theme-toggle-btn", "#header-placeholder .theme-toggle-btn", async () => page.evaluate((before) => ({ before, after: document.documentElement.classList.contains("dark"), ls: localStorage.getItem("theme") }), globalThis.__t0)],
  ["sound-toggle-btn", "#header-placeholder .sound-toggle-btn", async () => page.evaluate(() => { const b = document.querySelector("#header-placeholder .sound-toggle-btn"); return { title: b.getAttribute("title") }; })],
];

console.log(`=== ${PATH} @ ${W} ===`);
let fails = 0;
for (const [name, sel, verify] of cases) {
  await load();
  dialogs = [];
  globalThis.__t0 = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  const c = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    const hit = document.elementFromPoint(cx, cy);
    return { cx, cy, right: Math.round(r.right), left: Math.round(r.left), w: Math.round(r.width), iw: innerWidth, hitOk: !!(hit && (hit === el || el.contains(hit) || hit.contains(el))), hitTag: hit ? hit.tagName + (hit.id ? "#" + hit.id : "") : null };
  }, sel);
  if (!c) { console.log(name.padEnd(24), "MISSING"); fails++; continue; }
  await page.mouse.click(c.cx, c.cy);
  await new Promise(r => setTimeout(r, 550));
  const eff = await verify();
  let good = c.hitOk && c.right <= c.iw && c.left >= 0 && eff !== false && eff !== null && eff !== "no-dialog";
  if (name === "theme-toggle-btn") good = c.hitOk && eff && eff.after !== eff.before && eff.ls === (eff.after ? "dark" : "light");
  if (name === "language-dropdown-btn") good = c.hitOk && eff.active && eff.display === "block" && eff.inView;
  if (name === "header-search-btn" || name === "header-feedback-btn" || name === "header-streak-btn") good = c.hitOk && eff === true;
  if (name === "copy-link-btn") good = c.hitOk && typeof eff === "string" && eff !== "no-dialog";
  if (!good) fails++;
  console.log(`${good ? "OK  " : "FAIL"} ${name.padEnd(23)} hit=${c.hitOk}(${c.hitTag}) box=[${c.left}..${c.right}]/${c.iw} w=${c.w} effect=${JSON.stringify(eff)}`);
}
if (SHOT) {
  await load();
  await page.screenshot({ path: SHOT, clip: { x: 0, y: 0, width: W, height: 96 } });
  console.log("shot:", SHOT);
}
await b.close();
console.log("FAILS:", fails);
process.exit(fails ? 1 : 0);

// 공유 바 동작 검증 (로컬 서버 3456 기준)
import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:3456";
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", defaultViewport: { width: 1280, height: 900 } });
const ctx = b.defaultBrowserContext();
await ctx.overridePermissions(BASE, ["clipboard-read", "clipboard-write"]);

async function check(path, expectBar) {
  const page = await b.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 100)));
  page.on("console", (m) => { if (m.type() === "error") errs.push("C:" + m.text().slice(0, 100)); });
  await page.bringToFront();
  await page.goto(BASE + path, { waitUntil: "load", timeout: 30000 });
  await new Promise((r) => setTimeout(r, 3600)); // PWA 배너(3초)까지 기다려 겹침 확인
  const has = await page.evaluate(() => !!document.querySelector("#tbs-fab"));
  let detail = "";
  if (has) {
    const shown = await page.evaluate(() => {
      const s = getComputedStyle(document.querySelector("#tbs-root"));
      const f = document.querySelector("#tbs-fab");
      const r = f.getBoundingClientRect();
      return { pos: s.position, w: Math.round(r.width), bg: getComputedStyle(f).backgroundColor,
               right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom) };
    });
    const hit = await page.evaluate(() => {
      const f = document.querySelector("#tbs-fab");
      const r = f.getBoundingClientRect();
      const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { ok: !!el && !!el.closest("#tbs-root"), who: el ? (el.id || el.className).toString().slice(0, 40) : "없음" };
    });
    detail += ` 가림=${hit.ok ? "없음" : hit.who}`;
    await page.click("#tbs-fab");
    await new Promise((r) => setTimeout(r, 300));
    const menuOpen = await page.evaluate(() => document.querySelector("#tbs-menu").getAttribute("data-open"));
    detail = `pos=${shown.pos} ${shown.w}px bg=${shown.bg} 우하=${shown.right}/${shown.bottom} 메뉴=${menuOpen}`;
    if (menuOpen === "1") {
      await page.click('[data-act="copy"]');
      await new Promise((r) => setTimeout(r, 400));
      const t = await page.evaluate(() => {
        const el = document.querySelector("#tbs-toast");
        return el ? el.textContent + "|" + el.getAttribute("data-show") : "없음";
      });
      const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => "권한없음"));
      detail += ` / 토스트=${t} / 클립보드=${String(clip).slice(0, 60)}`;
      await page.screenshot({ path: `shots/share-${path.replace(/[^a-z0-9]/gi, "_")}.png` });
    }
  }
  console.log(`${path.padEnd(44)} 바=${has ? "있음" : "없음"}${has === expectBar ? " ✅" : " ❌(기대:" + expectBar + ")"} ${detail}`);
  if (errs.length) console.log("   오류:", errs.slice(0, 3).join(" | "));
  await page.close();
}

await check("/tools/cat06-tech/json-beautifier/", true);
await check("/tools/cat10-toy/bubble-wrap/", true);
await check("/tests/meme-level.html", true);
await check("/category/cat01-work/", true);
await check("/", false);
await check("/about.html", false);

// 모바일
const m = await b.newPage();
await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await m.goto(BASE + "/tools/games/roulette/", { waitUntil: "load" });
await new Promise((r) => setTimeout(r, 700));
const mm = await m.evaluate(() => {
  const f = document.querySelector("#tbs-fab");
  if (!f) return "없음";
  const r = f.getBoundingClientRect();
  return `${Math.round(r.width)}px 우=${Math.round(innerWidth - r.right)} 하=${Math.round(innerHeight - r.bottom)}`;
});
console.log("모바일 390px FAB:", mm);
await m.screenshot({ path: "shots/share-mobile.png" });
await b.close();

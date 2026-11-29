// 공유 바 시각 검증: 데스크톱(배너 있음/없음) + 모바일
import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = "http://127.0.0.1:3456";
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", defaultViewport: { width: 1280, height: 860 } });

async function shot(path, file, { wait = 3600, openMenu = true, dismissBanner = false, viewport = null } = {}) {
  const p = await b.newPage();
  if (viewport) await p.setViewport(viewport);
  if (dismissBanner) {
    await p.evaluateOnNewDocument(() => localStorage.setItem("toolbox_pwa_dismissed_until", String(Date.now() + 9e9)));
  }
  await p.goto(BASE + path, { waitUntil: "load", timeout: 30000 });
  await new Promise((r) => setTimeout(r, wait));
  if (openMenu) { await p.click("#tbs-fab"); await new Promise((r) => setTimeout(r, 350)); }
  const info = await p.evaluate(() => {
    const f = document.querySelector("#tbs-fab"), root = document.querySelector("#tbs-root"), m = document.querySelector("#tbs-menu");
    if (!f) return "없음";
    const fr = f.getBoundingClientRect(), mr = m.getBoundingClientRect();
    return { fab: [Math.round(fr.left), Math.round(fr.top), Math.round(fr.width)], menu: m.getAttribute("data-open"),
             menuRect: [Math.round(mr.left), Math.round(mr.top), Math.round(mr.width), Math.round(mr.height)],
             rootBottom: root.style.bottom };
  });
  console.log(file, JSON.stringify(info));
  await p.screenshot({ path: "shots/" + file });
  await p.close();
}

await shot("/tools/cat06-tech/json-beautifier/", "v2-desktop-banner.png");
await shot("/tools/cat06-tech/json-beautifier/", "v2-desktop-nobanner.png", { wait: 1200, dismissBanner: true });
await shot("/tools/games/roulette/", "v2-mobile-menu.png", { viewport: { width: 390, height: 844, isMobile: true, hasTouch: true } });
await b.close();

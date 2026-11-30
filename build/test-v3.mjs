// V3(결과 공유 링크) + V5(카드 워터마크·QR) 검증 — 로컬 서버 기준
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:3457";
const OUT = "build/out";
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  defaultViewport: { width: 1280, height: 950 },
});
const ctx = browser.defaultBrowserContext();
await ctx.overridePermissions(BASE, ["clipboard-read", "clipboard-write"]);

const report = {};
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push("PAGEERROR: " + String(e).slice(0, 160)));
page.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE: " + m.text().slice(0, 160)); });
page.on("requestfailed", (r) => errs.push("REQFAIL: " + r.url().slice(-60)));

// 1) 테스트 시작 → 8문항 응답
await page.goto(BASE + "/tests/animal-archetype.html", { waitUntil: "load", timeout: 40000 });
await page.waitForSelector("#start-test-btn", { timeout: 15000 });
await page.click("#start-test-btn");
for (let i = 0; i < 8; i++) {
  await page.waitForSelector("#quiz-options-container button", { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 260));
  await page.evaluate(() => document.querySelector("#quiz-options-container button").click());
}
await page.waitForFunction(() => {
  const s = document.getElementById("test-result-section");
  return s && !s.classList.contains("hidden");
}, { timeout: 20000, polling: 200 });
await new Promise((r) => setTimeout(r, 700));

report.resultTitle = await page.$eval("#result-title", (el) => el.textContent.trim());
report.urlAfterResult = page.url();
report.hasQuery = /[?&]r=/.test(report.urlAfterResult);
await page.screenshot({ path: path.join(OUT, "v3-01-result.png"), fullPage: false });

// 2) 공유 모달 → QR 로드 확인
await page.click("#download-card-btn");
await page.waitForSelector("#toolbox-share-modal", { timeout: 10000 });
await page.waitForFunction(() => typeof window.qrcode === "function", { timeout: 15000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 1200));
report.qr = await page.evaluate(() => ({
  lib: typeof window.qrcode,
  cached: Object.keys(window.ToolBoxShare._qrCache || {}).length,
  cacheKeys: Object.keys(window.ToolBoxShare._qrCache || {}),
}));

const qrDarkRatio = await page.evaluate(() => {
  const cv = document.getElementById("share-preview-canvas");
  const g = cv.getContext("2d");
  // 1:1 카드: width 1080, height 1080, QR 패널 x=80..216, y=824..960
  const x = 92, y = 836, w = 112, h = 112;
  const d = g.getImageData(x, y, w, h).data;
  let dark = 0, total = w * h;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] < 90 && d[i + 1] < 90 && d[i + 2] < 90) dark++;
  }
  return { W: cv.width, H: cv.height, ratio: +(dark / total).toFixed(3) };
});
report.qrDarkRatio11 = qrDarkRatio;

const shot11 = await page.evaluate(() => document.getElementById("share-preview-canvas").toDataURL("image/png"));
fs.writeFileSync(path.join(OUT, "v5-card-1x1.png"), Buffer.from(shot11.split(",")[1], "base64"));

// 3) 9:16 카드
await page.click("#share-ratio-9-16");
await new Promise((r) => setTimeout(r, 900));
report.qrDarkRatio916 = await page.evaluate(() => {
  const cv = document.getElementById("share-preview-canvas");
  const g = cv.getContext("2d");
  const x = 92, y = 1616, w = 130, h = 166;
  const d = g.getImageData(x, y, w, h).data;
  let dark = 0, total = w * h;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] < 90 && d[i + 1] < 90 && d[i + 2] < 90) dark++;
  }
  return { W: cv.width, H: cv.height, ratio: +(dark / total).toFixed(3) };
});
const shot916 = await page.evaluate(() => document.getElementById("share-preview-canvas").toDataURL("image/png"));
fs.writeFileSync(path.join(OUT, "v5-card-9x16.png"), Buffer.from(shot916.split(",")[1], "base64"));

// 4) 복사 버튼 → 클립보드 텍스트에 결과 링크 포함 여부
await page.click("#share-btn-copy");
await new Promise((r) => setTimeout(r, 500));
report.clipboard = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));

// 5) QR 스크린샷(모달 전체)
await page.screenshot({ path: path.join(OUT, "v3-02-modal.png") });
await page.click("#share-modal-close");
await new Promise((r) => setTimeout(r, 400));

// 6) 공유 링크 수신자 시점
const shareUrl = report.urlAfterResult;
const page2 = await browser.newPage();
const errs2 = [];
page2.on("pageerror", (e) => errs2.push("PAGEERROR: " + String(e).slice(0, 160)));
await page2.setViewport({ width: 430, height: 900, isMobile: true });
await page2.goto(shareUrl, { waitUntil: "load", timeout: 40000 });
await new Promise((r) => setTimeout(r, 1200));
report.shared = await page2.evaluate(() => {
  const banner = document.getElementById("shared-result-banner");
  const res = document.getElementById("test-result-section");
  const intro = document.getElementById("test-intro-section");
  return {
    bannerShown: !!banner,
    bannerText: banner ? banner.innerText.replace(/\s+/g, " ").trim().slice(0, 80) : "",
    ctaText: banner ? (banner.querySelector("#shared-result-cta") || {}).textContent : "",
    resultVisible: !!res && !res.classList.contains("hidden"),
    introHidden: !intro || intro.classList.contains("hidden"),
    title: (document.getElementById("result-title") || {}).textContent,
  };
});
await page2.screenshot({ path: path.join(OUT, "v3-03-shared-mobile.png"), fullPage: false });

// 7) CTA → 내 테스트 시작
await page2.evaluate(() => document.querySelector("#shared-result-cta").click());
await new Promise((r) => setTimeout(r, 900));
report.afterCta = await page2.evaluate(() => ({
  url: location.pathname + location.search,
  bannerGone: !document.getElementById("shared-result-banner"),
  quizVisible: (() => { const q = document.getElementById("test-quiz-section"); return !!q && !q.classList.contains("hidden"); })(),
  questionNo: (document.getElementById("quiz-question-number") || {}).textContent,
}));
await page2.screenshot({ path: path.join(OUT, "v3-04-after-cta.png") });

// 8) 잘못된 r 값은 무시되는지
const page3 = await browser.newPage();
await page3.goto(shareUrl.split("?")[0] + "?r=__nope__", { waitUntil: "load", timeout: 30000 });
await new Promise((r) => setTimeout(r, 900));
report.invalidKey = await page3.evaluate(() => ({
  banner: !!document.getElementById("shared-result-banner"),
  introVisible: (() => { const i = document.getElementById("test-intro-section"); return !!i && !i.classList.contains("hidden"); })(),
  resultHidden: (() => { const s = document.getElementById("test-result-section"); return !s || s.classList.contains("hidden"); })(),
}));

report.errors = errs;
report.errors2 = errs2;
console.log(JSON.stringify(report, null, 2));
await browser.close();

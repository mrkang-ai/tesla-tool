/**
 * 전 페이지 콘솔 오류 스캔 (회귀 검출)
 *
 * CDN 제거 후 남은 참조(tailwind.config 등)나 404 를 페이지마다 확인한다.
 * 실행: node build/scan-errors.mjs [http://127.0.0.1:3456]
 */
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = (process.argv[2] || "http://127.0.0.1:3456").replace(/\/$/, "");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SKIP = new Set(["node_modules", ".git", "_archive", "assets", "build", "_before_tailwind"]);

function collect(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) collect(p, acc);
    else if (e.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const files = collect(process.cwd()).sort();
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-first-run", "--no-default-browser-check"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

const bad = [];
for (const f of files) {
  const rel = path.relative(process.cwd(), f).replace(/\\/g, "/");
  const urlPath = rel === "index.html" ? "/" : "/" + rel.replace(/index\.html$/, "").replace(/\.html$/, "");
  const errs = [];
  const onMsg = (m) => {
    if (m.type() === "error") {
      const t = m.text();
      if (!/favicon|adsbygoogle|googlesyndication|ERR_BLOCKED|net::ERR_FAILED|Failed to load resource: the server responded with a status of 404/i.test(t)) {
        errs.push(t.slice(0, 160));
      }
    }
  };
  const onErr = (e) => errs.push("PAGEERROR: " + String(e.message).slice(0, 160));
  page.on("console", onMsg);
  page.on("pageerror", onErr);
  try {
    const res = await page.goto(BASE + urlPath, { waitUntil: "domcontentloaded", timeout: 30000 });
    await new Promise((r) => setTimeout(r, 400));
    if (res && res.status() >= 400) errs.push("HTTP " + res.status());
  } catch (e) {
    errs.push("NAV: " + String(e.message).slice(0, 80));
  }
  page.off("console", onMsg);
  page.off("pageerror", onErr);
  if (errs.length) bad.push({ rel, errs: [...new Set(errs)].slice(0, 4) });
}

await browser.close();
console.log(JSON.stringify({ scanned: files.length, withErrors: bad.length, detail: bad.slice(0, 20) }, null, 1));
fs.writeFileSync("build/.error-scan.json", JSON.stringify(bad, null, 1), "utf8");

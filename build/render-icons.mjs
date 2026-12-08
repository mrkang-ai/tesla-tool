// favicon.svg → PNG(512/192/180/32) 렌더. 실행: node build/render-icons.mjs
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const svg = fs.readFileSync("favicon.svg", "utf8");
const html = `<!doctype html><html><body style="margin:0;background:transparent">
${svg.replace('width="100%" height="100%"', 'width="512" height="512" style="display:block"')}
</body></html>`;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 512, height: 512, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });

const jobs = [
  ["images/logo-512.png", 512],
  ["images/logo-192.png", 192],
  ["apple-touch-icon.png", 180],
  ["images/favicon-32.png", 32],
];
for (const [out, size] of jobs) {
  await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
  await page.evaluate((s) => {
    const el = document.querySelector("svg");
    el.setAttribute("width", s);
    el.setAttribute("height", s);
  }, size);
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  console.log(out, size, "ok");
}
await browser.close();

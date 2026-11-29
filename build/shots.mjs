import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:3456";
const out = process.argv[3] || "C:/Users/aaaaa/AppData/Local/hermes/profiles/leadmeta-ops/cache/scratch/shots";
const pages = [
  ["home", "/"],
  ["json", "/tools/cat06-tech/json-beautifier/"],
  ["carrot", "/tools/games/carrot-dodger/"],
  ["roulette", "/tools/games/roulette/"],
  ["cat01", "/category/cat01-work/"],
];
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", defaultViewport: { width: 1280, height: 800 } });
for (const [name, p] of pages) {
  const page = await b.newPage();
  await page.goto(BASE + p, { waitUntil: "load", timeout: 45000 });
  await new Promise(r => setTimeout(r, 1500));
  const path = `${out}/${name}.png`;
  await page.screenshot({ path, fullPage: false });
  console.log(path);
  await page.close();
}
await b.close();

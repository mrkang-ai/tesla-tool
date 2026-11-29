// 공유 바 디버그
import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", defaultViewport: { width: 1280, height: 900 } });
const page = await b.newPage();
page.on("pageerror", e => console.log("PAGEERR", String(e).slice(0,200)));
page.on("console", m => { if (m.type()==="error") console.log("CONSOLE", m.text().slice(0,200)); });
await page.goto("http://127.0.0.1:3456/tools/cat06-tech/json-beautifier/", { waitUntil: "load" });
await new Promise(r=>setTimeout(r,900));
console.log(await page.evaluate(() => {
  const f = document.querySelector("#tbs-fab"), m = document.querySelector("#tbs-menu");
  const r = f.getBoundingClientRect();
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  const top = document.elementFromPoint(cx, cy);
  const before = m.getAttribute("data-open");
  f.click();
  const after = m.getAttribute("data-open");
  return { hasFab: !!f, hasMenu: !!m, before, after, topEl: top ? top.id + "." + top.className : null, nativeShare: typeof navigator.share };
}));
await new Promise(r=>setTimeout(r,400));
console.log("after 400ms:", await page.evaluate(() => document.querySelector("#tbs-menu").getAttribute("data-open")));
await page.screenshot({ path: "shots/share-debug.png" });
await b.close();

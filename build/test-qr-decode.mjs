// 카드에 그려진 QR 을 실제로 디코드해 URL 이 일치하는지 검증
import puppeteer from "puppeteer-core";
import jsQRmod from "jsqr";
const jsQR = jsQRmod.default || jsQRmod;

const BASE = process.argv[2] || "http://127.0.0.1:3457";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", defaultViewport: { width: 1280, height: 950 } });
const p = await b.newPage();
await p.goto(BASE + "/tests/animal-archetype.html?r=capybara", { waitUntil: "load", timeout: 40000 });
await p.waitForSelector("#download-card-btn", { timeout: 15000 });
await p.click("#download-card-btn");
await p.waitForSelector("#toolbox-share-modal", { timeout: 10000 });
await p.waitForFunction(() => typeof window.qrcode === "function", { timeout: 15000 });
await new Promise((r) => setTimeout(r, 1200));

async function decode(ratio) {
  return p.evaluate((ratio) => {
    const cv = document.getElementById("share-preview-canvas");
    const g = cv.getContext("2d");
    const isStory = ratio === "9:16";
    const qrSize = isStory ? 156 : 136;
    const qrX = 80 + 12, qrY = (isStory ? 1920 - 340 : 1080 - 260) + 24 + 12;
    const inner = qrSize - 24;
    const d = g.getImageData(qrX, qrY, inner, inner);
    return { w: inner, h: inner, data: Array.from(d.data), url: location.href.split("#")[0] };
  }, ratio).then((r) => {
    const code = jsQR(Uint8ClampedArray.from(r.data), r.w, r.h);
    return { ratio, decoded: code ? code.data : null, expect: r.url, ok: !!code && code.data === r.url };
  });
}

const a = await decode("1:1");
await p.click("#share-ratio-9-16");
await new Promise((r) => setTimeout(r, 1000));
const c = await decode("9:16");
console.log(JSON.stringify({ square: a, story: c }, null, 2));
await b.close();

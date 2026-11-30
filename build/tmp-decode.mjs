import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" });
const p = await b.newPage();
await p.goto("http://127.0.0.1:3457/tests/animal-archetype.html", { waitUntil: "load" });
console.log(await p.evaluate(() => ({ hasBD: "BarcodeDetector" in window, formats: (window.BarcodeDetector && BarcodeDetector.getSupportedFormats) ? "fn" : "none" })));
await b.close();

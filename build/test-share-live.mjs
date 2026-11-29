// 라이브 공유 바 검증
import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", defaultViewport: { width: 1280, height: 860 } });
const ctx = b.defaultBrowserContext();
await ctx.overridePermissions("https://tossgpt.online", ["clipboard-read", "clipboard-write"]);
async function t(path) {
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push(String(e).slice(0,90)));
  p.on("console", m => { if (m.type()==="error") errs.push("C:"+m.text().slice(0,90)); });
  await p.bringToFront();
  await p.goto("https://tossgpt.online" + path, { waitUntil: "load", timeout: 45000 });
  await new Promise(r => setTimeout(r, 3600));
  const st = await p.evaluate(() => {
    const f = document.querySelector("#tbs-fab");
    if (!f) return { bar: false };
    const r = f.getBoundingClientRect();
    return { bar: true, left: Math.round(r.left), bottom: Math.round(innerHeight - r.bottom), bg: getComputedStyle(f).backgroundColor,
             ga: !!window.__tbGaReady, dl: (window.dataLayer||[]).length };
  });
  if (st.bar) {
    await p.click("#tbs-fab");
    await new Promise(r => setTimeout(r, 250));
    const open = await p.evaluate(() => document.querySelector("#tbs-menu").getAttribute("data-open"));
    await p.click('[data-act="copy"]');
    await new Promise(r => setTimeout(r, 400));
    const after = await p.evaluate(() => ({
      toast: (document.querySelector("#tbs-toast")||{}).textContent || "",
      ev: (window.dataLayer||[]).filter(a => a[0]==="event").map(a => a[1]+":"+(a[2]&&a[2].method))
    }));
    console.log(path.padEnd(40), JSON.stringify(st), "메뉴", open, "| 토스트", after.toast, "| 이벤트", after.ev.join(","), errs.length?"| 오류 "+errs[0]:"");
  } else console.log(path.padEnd(40), "바 없음", JSON.stringify(st));
  await p.close();
}
await t("/tools/cat06-tech/json-beautifier/");
await t("/tests/meme-level.html");
await t("/guides/decision-making-tools.html");
await b.close();

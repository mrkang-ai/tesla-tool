// 도구별 OG 이미지 생성기 (1200x630 JPEG)
// 페이지의 og:title / description / 테마색을 읽어 고유 미리보기 이미지를 만들고,
// 해당 HTML 의 og:image · twitter:image 를 새 파일로 바꾼다.
//
// 사용법:
//   node build/og-images.mjs --dry      대상 목록만 출력
//   node build/og-images.mjs            이미지 생성 + HTML 수정
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const ROOT = path.resolve(".");
const OUT_DIR = path.join(ROOT, "images", "og");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SITE = "https://tossgpt.online";
const DRY = process.argv.includes("--dry");
// 설명이 제목과 겹쳐 다시 만든 페이지 — 캐시(1년 immutable) 때문에 파일명을 바꿔야 한다
const ONLY_ARG = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7);
const ONLY = ONLY_ARG ? new Set(ONLY_ARG.split(",").map((x) => x.trim()).filter(Boolean)) : null;
const V3 = process.argv.includes("--v3");
const REGEN2 = new Set([
  "about", "privacy", "terms",
  "guides-decision-making-tools", "guides-game-theory-and-psychology", "guides-lotto-mathematics",
  "tests-animal-archetype", "tests-attachment-style", "tests-focus-flow",
  "tests-office-survival", "tests-stress-coping", "tools-games-ladder",
]);

const CAT = {
  "cat01-work": "01. K-직장인 생존 키트",
  "cat02-public": "02. 공직 & 행정 생존기",
  "cat03-campus": "03. 캠퍼스 & Z/알파 세대",
  "cat04-military": "04. 밀리터리 & 국방 생존",
  "cat05-sns": "05. SNS & 인플루언서 랩",
  "cat06-tech": "06. AI & 미래 테크 샌드박스",
  "cat07-mind": "07. 심리 & 멘탈 & 운명",
  "cat08-sf": "08. 기상천외 SF & 우주",
  "cat09-life": "09. 초경량 실전 일상 유틸",
  "cat10-toy": "10. 킬링타임 & 감각 토이",
};

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules" || e.name === "_before_tailwind") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");

function meta(html, prop) {
  const pats = [
    new RegExp(`<meta[^>]+property="${prop}"[^>]+content="([^"]*)"`, "i"),
    new RegExp(`<meta[^>]+name="${prop}"[^>]+content="([^"]*)"`, "i"),
    new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="${prop}"`, "i"),
  ];
  for (const p of pats) {
    const m = html.match(p);
    if (m) return decode(m[1]);
  }
  return "";
}

function accent(html) {
  const m = html.match(/--c-primary:\s*(\d+)\s+(\d+)\s+(\d+)/);
  return m ? `${m[1]},${m[2]},${m[3]}` : "14,165,233";
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function template({ title, desc, cat, rgb, kicker }) {
  const [r, g, b] = rgb.split(",").map(Number);
  const grad = `linear-gradient(90deg, rgb(${r},${g},${b}), #6366f1)`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;overflow:hidden;position:relative;
    font-family:'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif;
    color:#0f172a;background:linear-gradient(135deg,#ffffff 0%,#eef7ff 60%,#e2f0ff 100%)}
  .dots{position:absolute;inset:0;
    background-image:radial-gradient(rgba(15,23,42,.055) 1.4px, transparent 1.4px);
    background-size:22px 22px;background-position:6px 6px}
  .card{position:absolute;inset:28px;background:#fff;border-radius:40px;
    border:1.5px solid #e2eefb;overflow:hidden;
    box-shadow:0 18px 44px rgba(15,23,42,.10), 0 30px 90px rgba(2,132,199,.13);
    display:flex;flex-direction:column}
  .bar{height:8px;flex:0 0 8px;background:${grad}}
  .wrap{padding:38px 58px 40px;display:flex;flex-direction:column;flex:1}
  .head{display:flex;align-items:center;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:16px}
  .mark{width:62px;height:62px;border-radius:18px;background:${grad};color:#fff;
    display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:800}
  .bname{font-size:33px;font-weight:800;letter-spacing:-.5px;line-height:1.1}
  .bsub{font-size:16px;font-weight:600;color:#64748b;margin-top:3px}
  .pill{display:inline-flex;align-items:center;gap:9px;padding:9px 18px;border-radius:999px;
    font-size:18px;font-weight:700;color:#0369a1;background:#eaf6ff;border:1.5px solid #bae6fd;
    max-width:420px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dot{width:8px;height:8px;border-radius:50%;background:rgb(${r},${g},${b});flex:0 0 8px}
  .mid{margin-top:26px;flex:1;display:flex;flex-direction:column;justify-content:center}
  h1{font-size:${title.length > 34 ? 46 : title.length > 26 ? 54 : title.length > 18 ? 62 : 70}px;
    line-height:1.16;font-weight:800;letter-spacing:-1.6px;color:#0f172a;
    word-break:keep-all;overflow-wrap:break-word;max-width:1000px;
    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  p{margin-top:16px;font-size:25px;line-height:1.45;font-weight:600;color:#64748b;max-width:940px;
    word-break:keep-all;overflow-wrap:break-word;
    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .foot{display:flex;align-items:center;justify-content:space-between;margin-top:18px}
  .url{font-size:22px;font-weight:700;color:rgb(${r},${g},${b})}
  .tag{font-size:17px;font-weight:600;color:#94a3b8}
  </style></head><body>
  <div class="dots"></div>
  <div class="card"><div class="bar"></div>
    <div class="wrap">
      <div class="head">
        <div class="brand"><div class="mark">T</div>
          <div><div class="bname">ToolBox</div><div class="bsub">100+ 무료 도구</div></div>
        </div>
        <div class="pill"><span class="dot"></span>${esc(cat || kicker || "ToolBox")}</div>
      </div>
      <div class="mid"><h1>${esc(title)}</h1><p>${esc(desc)}</p></div>
      <div class="foot"><div class="url">tossgpt.online</div><div class="tag">무료 · 회원가입 없음</div></div>
    </div>
  </div></body></html>`;
}

function slugFor(rel) {
  let s = rel.replace(/\\/g, "/").replace(/\/index\.html$/, "").replace(/\.html$/, "");
  if (s === "" || s === "index") return "home";
  return s.replace(/\//g, "-").replace(/[^a-zA-Z0-9._-]/g, "");
}

const CAT_RGB = {
  "cat01-work": "2,132,199", "cat02-public": "59,130,246", "cat03-campus": "16,185,129",
  "cat04-military": "101,163,13", "cat05-sns": "236,72,153", "cat06-tech": "99,102,241",
  "cat07-mind": "168,85,247", "cat08-sf": "6,182,212", "cat09-life": "249,115,22",
  "cat10-toy": "239,68,68",
};
const SECTION_RGB = { tests: "168,85,247", guides: "16,185,129", category: "14,165,233" };

function cleanTitle(t) {
  let s = (t || "").trim();
  for (let i = 0; i < 3; i++) {
    const next = s
      .replace(/\s*[|\-–]\s*(온라인 도구모음|ToolBox|10대 테마별 도구 허브|tossgpt\.online).*$/i, "")
      .trim();
    if (next === s) break;
    s = next;
  }
  return s;
}

const FRAGMENTS = new Set(["header.html", "footer.html", "framework/tool-template.html", "404.html"]);
const files = walk(ROOT).filter((f) => {
  const rel = path.relative(ROOT, f).replace(/\\/g, "/");
  if (FRAGMENTS.has(rel)) return false;
  const html = fs.readFileSync(f, "utf8");
  return /property="og:image"/i.test(html);
});

console.log(`대상 페이지: ${files.length}`);
const jobs = [];
for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, "/");
  const html = fs.readFileSync(f, "utf8");
  const slug = slugFor(rel);
  let title = meta(html, "og:title") || (html.match(/<title[^>]*>([^<]*)/i) || [])[1] || "ToolBox";
  title = title.replace(/\s*-\s*ToolBox\s*$/i, "").trim();
  const desc = meta(html, "og:description") || meta(html, "description") || "";
  const seg = rel.split("/").find((s) => CAT[s]);
  let rgb = accent(html);
  if (!/--c-primary/.test(html)) {
    if (seg) rgb = CAT_RGB[seg] || rgb;
    else rgb = SECTION_RGB[rel.split("/")[0]] || "14,165,233";
  }
  let kicker = seg ? CAT[seg] : "";
  if (rel.startsWith("category/")) kicker = "10개 도구 · 테마 허브";
  if (!kicker) {
    const top = rel.split("/")[0];
    kicker = top === "tests" ? "심리 & 성향 테스트"
      : top === "guides" ? "가이드 & 인사이트"
      : top === "category" ? "테마 허브"
      : "무료 도구 모음";
  }
  title = cleanTitle(title);
  if (slug === "home") title = "100+ 스마트 도구 · 10대 테마";
  const desc2 = cleanTitle(desc);
  jobs.push({ rel, slug, title, desc: desc2, cat: kicker, rgb, out: `images/og/${slug}${V3 ? "-v3" : REGEN2.has(slug) ? "-v2" : ""}.jpg` });
}

const jobsRun = ONLY ? jobs.filter((j) => ONLY.has(j.slug)) : jobs;

if (DRY) {
  jobs.slice(0, 8).forEach((j) => console.log(`${j.slug} | ${j.title} | ${j.cat} | rgb(${j.rgb})`));
  console.log("...");
  process.exit(0);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: "new",
  args: ["--font-render-hinting=none", "--disable-lcd-text"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });

let done = 0, patched = 0;
for (const j of jobsRun) {
  const html = template({ title: j.title, desc: j.desc, cat: j.cat, rgb: j.rgb });
  await page.setContent(html, { waitUntil: "load" });
  await page.screenshot({ path: path.join(ROOT, j.out), type: "jpeg", quality: 82 });
  done++;

  // HTML 메타 갱신
  const file = path.join(ROOT, j.rel);
  const src = fs.readFileSync(file, "utf8");
  const url = `${SITE}/${j.out}`;
  let out = src
    .replace(/(property="og:image"\s+content=")[^"]*(")/i, `$1${url}$2`)
    .replace(/(content=")[^"]*("\s+property="og:image")/i, `$1${url}$2`)
    .replace(/(name="twitter:image"\s+content=")[^"]*(")/i, `$1${url}$2`)
    .replace(/(content=")[^"]*("\s+name="twitter:image")/i, `$1${url}$2`);

  const socialTitle = `${cleanTitle(j.title)} | ToolBox`.replace(/ToolBox \| ToolBox/, "ToolBox");
  out = out
    .replace(/(property="og:title"\s+content=")[^"]*(")/i, `$1${socialTitle}$2`)
    .replace(/(name="twitter:title"\s+content=")[^"]*(")/i, `$1${socialTitle}$2`);
  if (!/og:image:width/i.test(out)) {
    out = out.replace(/(<meta property="og:image" content="[^"]*">)/i,
      `$1\n  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">\n  <meta property="og:image:type" content="image/jpeg">`);
  }
  if (!/og:image:alt/i.test(out)) {
    out = out.replace(/(<meta property="og:image:type"[^>]*>)/i, `$1\n  <meta property="og:image:alt" content="${esc(j.title)}">`);
  }
  if (out !== src) { fs.writeFileSync(file, out); patched++; }
  if (done % 20 === 0) console.log(`  ${done}/${jobsRun.length} …`);
}
await browser.close();

let bytes = 0;
for (const j of jobsRun) bytes += fs.statSync(path.join(ROOT, j.out)).size;
console.log(`이미지 생성 ${done}장 / HTML 수정 ${patched}개 / 총 ${(bytes / 1024 / 1024).toFixed(2)}MB / 평균 ${Math.round(bytes / (done || 1) / 1024)}KB`);

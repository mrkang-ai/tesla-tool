/**
 * 페이지별 Tailwind 색 설정을 CSS 변수로 보존 + 잔여 설정 스크립트 제거
 *
 * 배경: 100개 도구 페이지는 도구마다 강조색(primary)이 다르다.
 *       어떤 페이지는 <script id="tailwind-config">, 어떤 페이지는 그냥 <script> 안에서
 *       `tailwind.config = {…}` 로 선언한다. CDN 을 걷어내면 이 선언은 (a) 실행 시 오류가 되고
 *       (b) 도구 고유 색이 사라진다. 그래서 전환 전 버전(_before_tailwind = HEAD)의 선언을
 *       실제로 평가해 색을 뽑아 <html style="--c-primary: …"> 로 옮기고, 잔여 선언은 지운다.
 *
 * 실행:
 *   node build/page-colors.mjs --report   # 무엇이 바뀔지 요약만 확인
 *   node build/page-colors.mjs --verbose  # 페이지별 상세 + 적용
 *   node build/page-colors.mjs            # 실제 적용
 */
import fs from "node:fs";
import path from "node:path";

const HERE = process.cwd();
const BEFORE = path.resolve(HERE, "..", "_before_tailwind");
const REPORT_ONLY = process.argv.includes("--report");

// build/tailwind.entry.css 의 :root 기본값과 반드시 같아야 함
const DEFAULTS = { primary: "14 165 233", "primary-hover": "2 132 199" };

const hexToRgb = (hex) => {
  const h = String(hex).replace("#", "").trim();
  if (!/^[0-9a-fA-F]{3,6}$/.test(h)) return null;
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)).join(" ");
};

// tailwind.config 선언을 모두 찾아 평가한다 (id 유무 무관)
function readConfigs(html) {
  const out = [];
  const re = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  for (const m of html.matchAll(re)) {
    const body = m[2];
    if (!/tailwind\.config/.test(body)) continue;
    try {
      const sandbox = {};
      // 보안 메모: 저장소 안 로컬 파일의 설정 스크립트를 빌드 시점에 1회 평가하는 용도.
      // 외부 입력을 넣지 않으므로 런타임 주입 경로가 아니다.
      // eslint-disable-next-line no-new-func
      new Function("tailwind", body)(sandbox);
      if (sandbox.config) out.push(sandbox.config);
    } catch {
      /* 문법 오류가 있는 설정은 건너뛴다 */
    }
  }
  return out;
}

const pickColors = (cfg) => {
  const c = cfg?.theme?.extend?.colors || cfg?.theme?.colors || {};
  const p = c.primary;
  const res = {};
  if (typeof p === "string") res.primary = p;
  else if (p && typeof p === "object") {
    if (p.DEFAULT) res.primary = p.DEFAULT;
    if (p.hover) res["primary-hover"] = p.hover;
  }
  if (typeof c["background-light"] === "string") res["background-light"] = c["background-light"];
  if (typeof c["accent-light"] === "string") res["accent-light"] = c["accent-light"];
  return res;
};

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", "_archive", "assets", "build"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const rows = [];
let patched = 0;
let stripped = 0;

for (const afterFile of walk(HERE)) {
  const rel = path.relative(HERE, afterFile).replace(/\\/g, "/");
  const beforeFile = path.join(BEFORE, rel);

  let html = fs.readFileSync(afterFile, "utf8");
  const hadLeftover = /tailwind\.config/.test(html);

  // 1) 전환 전 파일에서 색 설정 수집
  let colors = {};
  if (fs.existsSync(beforeFile)) {
    for (const cfg of readConfigs(fs.readFileSync(beforeFile, "utf8"))) {
      colors = { ...colors, ...pickColors(cfg) };
    }
  }

  // 2) 잔여 tailwind.config 스크립트 제거 (이제 tailwind 전역이 없어 오류만 낸다)
  if (hadLeftover) {
    html = html.replace(
      /\s*<script[^>]*>(?:(?!<\/script>)[\s\S])*tailwind\.config(?:(?!<\/script>)[\s\S])*<\/script>/gi,
      "",
    );
    stripped++;
  }

  // 3) 기본값과 다른 색만 변수로
  const vars = [];
  const rgb = colors.primary ? hexToRgb(colors.primary) : null;
  if (rgb && rgb !== DEFAULTS.primary) vars.push(`--c-primary: ${rgb}`);
  const rgbHover = colors["primary-hover"] ? hexToRgb(colors["primary-hover"]) : null;
  if (rgbHover && rgbHover !== DEFAULTS["primary-hover"]) vars.push(`--c-primary-hover: ${rgbHover}`);
  if (colors["background-light"] && colors["background-light"].toLowerCase() !== "#f0f9ff") {
    vars.push(`--c-bg-light: ${colors["background-light"]}`);
  }
  if (colors["accent-light"] && colors["accent-light"].toLowerCase() !== "#e0f2fe") {
    vars.push(`--c-accent-light: ${colors["accent-light"]}`);
  }

  if (vars.length) {
    const style = vars.join("; ");
    rows.push({ rel, primary: colors.primary || null, style });
    const m = html.match(/<html([^>]*)>/i);
    if (m) {
      let attrs = m[1];
      if (!/--c-primary\s*:/.test(attrs)) {
        if (/style="/i.test(attrs)) attrs = attrs.replace(/style="/i, `style="${style}; `);
        else attrs = `${attrs} style="${style}"`;
        html = html.replace(m[0], `<html${attrs}>`);
      }
    }
  }

  if (!REPORT_ONLY && (vars.length || hadLeftover)) {
    fs.writeFileSync(afterFile, html, "utf8");
    patched++;
  }
}

const byColor = {};
for (const r of rows) byColor[r.primary] = (byColor[r.primary] || 0) + 1;
const summary = {
  색지정페이지: rows.length,
  저장한페이지: patched,
  잔여설정제거파일: stripped,
  고유색분포: Object.entries(byColor).sort((a, b) => b[1] - a[1]),
  예시: rows.slice(0, 5),
};
console.log(JSON.stringify(summary, null, 1));
if (process.argv.includes("--verbose")) console.log(JSON.stringify(rows, null, 1));

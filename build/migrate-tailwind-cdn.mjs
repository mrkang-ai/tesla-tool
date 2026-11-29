/**
 * Tailwind CDN → 정적 CSS 전환 (1회성 마이그레이션)
 *
 * 하는 일:
 *   1) <script src="https://cdn.tailwindcss.com..."> 삭제
 *   2) <script id="tailwind-config">…</script> 삭제 (설정은 tailwind.config.js 로 통합)
 *   3) CDN 경고를 숨기던 console.warn 래퍼 삭제
 *   4) <link rel="stylesheet" href="/assets/tailwind.css?v=…"> 를 </head> 직전에 삽입
 *      (CDN 이 런타임에 head 끝에 스타일을 넣던 순서를 그대로 재현 → 유틸리티가 마지막에 온다)
 *   5) 페이지마다 달랐던 primary 색을 <html style="--c-primary: R G B"> 로 보존
 *
 * 실행: node build/migrate-tailwind-cdn.mjs [--dry]
 *
 * 참고: 아래 정규식에 등장하는 `<script src="https://cdn.tailwindcss.com...">` 는
 *       "제거 대상" 패턴이며, 스크립트를 새로 삽입하는 코드가 아니다.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DRY = process.argv.includes("--dry");
const CSS_LINK = '<link rel="stylesheet" href="/assets/tailwind.css?v=450"/>';

const DEFAULTS = {
  primary: "14 165 233",
  "primary-hover": "2 132 199",
  "background-light": "#f0f9ff",
  "accent-light": "#e0f2fe",
};

const hexToRgb = (hex) => {
  const h = hex.replace("#", "").trim();
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)).join(" ");
};

// 설정 블록에서 색상만 뽑아낸다
function readConfigColors(html) {
  const m = html.match(/<script id="tailwind-config">([\s\S]*?)<\/script>/);
  if (!m) return {};
  const out = {};
  for (const t of m[1].matchAll(/"([a-z-]+)"\s*:\s*"(#[0-9a-fA-F]{3,6})"/g)) {
    out[t[1]] = t[2];
  }
  return out;
}

function buildVarStyle(colors) {
  const vars = [];
  for (const key of ["primary", "primary-hover"]) {
    if (colors[key] && hexToRgb(colors[key]) !== DEFAULTS[key]) {
      vars.push(`--c-${key}: ${hexToRgb(colors[key])}`);
    }
  }
  if (colors["background-light"] && colors["background-light"].toLowerCase() !== DEFAULTS["background-light"]) {
    vars.push(`--c-bg-light: ${colors["background-light"]}`);
  }
  if (colors["accent-light"] && colors["accent-light"].toLowerCase() !== DEFAULTS["accent-light"]) {
    vars.push(`--c-accent-light: ${colors["accent-light"]}`);
  }
  return vars.join("; ");
}

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", "_archive", "assets", "build"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const files = walk(ROOT);
const report = { total: 0, migrated: 0, skippedNoCdn: 0, colorOverrides: {}, notes: [] };

for (const file of files) {
  let html = fs.readFileSync(file, "utf8");
  if (!html.includes("cdn.tailwindcss.com")) {
    report.skippedNoCdn++;
    continue;
  }
  report.total++;
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const colors = readConfigColors(html);

  // 1) CDN 스크립트
  html = html.replace(/\s*<script\s+src="https:\/\/cdn\.tailwindcss\.com[^"]*"\s*><\/script>/g, "");
  // 2) 설정 블록
  html = html.replace(/\s*<script id="tailwind-config">[\s\S]*?<\/script>/g, "");
  // 3) console.warn 래퍼
  html = html.replace(/\s*<script>\s*\(function\(\)\{const w=console\.warn[\s\S]*?<\/script>/g, "");
  // 4) 정적 CSS 링크
  if (!html.includes("/assets/tailwind.css")) {
    if (/<\/head>/i.test(html)) {
      html = html.replace(/(\s*)<\/head>/i, `$1    ${CSS_LINK}$1</head>`);
    } else {
      report.notes.push(`${rel}: </head> 없음 — 링크 삽입 실패`);
    }
  }
  // 5) 페이지별 색상 변수
  const styleVars = buildVarStyle(colors);
  if (styleVars) {
    const name = Object.entries(colors)
      .filter(([k]) => ["primary", "background-light", "accent-light"].includes(k))
      .map(([k, v]) => `${k}=${v}`)
      .join(",");
    report.colorOverrides[rel] = name;
    const m = html.match(/<html([^>]*)>/i);
    if (m) {
      let attrs = m[1];
      if (/style="/i.test(attrs)) {
        attrs = attrs.replace(/style="/i, `style="${styleVars}; `);
      } else {
        attrs = `${attrs} style="${styleVars}"`;
      }
      html = html.replace(m[0], `<html${attrs}>`);
    }
  }

  if (DRY) {
    report.migrated++;
    continue;
  }
  fs.writeFileSync(file, html, "utf8");
  report.migrated++;
}

console.log(JSON.stringify(report, null, 1));

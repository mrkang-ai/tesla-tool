#!/usr/bin/env node
/**
 * generate-pilot-covers.mjs
 *
 * Generates 8 rich, visual, app-showcase pilot covers (640x400) that show
 * WHAT EACH TOOL ACTUALLY DOES — zero tiny webpage text, zero PWA popups,
 * zero duplicate card titles, museum-grade polish inspired by caen.games.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(process.cwd());
const TMP_DIR = path.join(ROOT, 'build', 'tmp-pilot');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

fs.mkdirSync(TMP_DIR, { recursive: true });

function dataUri(relPath, mime = 'image/webp') {
  const fp = path.join(ROOT, relPath);
  if (!fs.existsSync(fp)) return '';
  return `data:${mime};base64,` + fs.readFileSync(fp).toString('base64');
}

const FOOD_1 = dataUri('tools/games/eat/images/김치찌개.webp');
const FOOD_2 = dataUri('tools/games/eat/images/비빔밥.webp');

const BASE_CSS = `
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:640px;height:400px;overflow:hidden;position:relative;font-family:'Noto Sans KR',sans-serif;color:#fff}
`;

const FONT_LINK = `<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700;900&family=JetBrains+Mono:wght@700;800&display=swap" rel="stylesheet">`;

const COVERS = [
  // 1. stealth-excel — Crisp elevated real-feeling Excel window widget
  {
    key: 'stealth-excel',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}
      body{background:linear-gradient(135deg,#052e23 0%,#0f766e 100%);display:flex;align-items:flex-end;justify-content:center;padding:34px 36px 0}
      .glow{position:absolute;inset:0;background:radial-gradient(circle at 80% 15%,rgba(52,211,153,0.42),transparent 58%)}
      .win{position:relative;z-index:2;width:100%;height:336px;background:#ffffff;border-radius:16px 16px 0 0;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.45);transform:perspective(1000px) rotateX(2deg)}
      .bar{height:44px;background:#107c41;display:flex;align-items:center;justify-content:space-between;padding:0 18px;font-size:14px;font-weight:700;color:#fff}
      .bar-sub{color:rgba(255,255,255,0.8);font-weight:500;font-size:13px}
      .fx{height:38px;background:#f3f4f6;border-bottom:1px solid #d1d5db;display:flex;align-items:center;padding:0 16px;gap:12px;color:#111827;font-family:'JetBrains Mono',monospace;font-size:14px}
      .fx-tag{background:#fff;border:1px solid #cbd5e1;border-radius:4px;padding:2px 10px;font-weight:700;color:#107c41}
      table{width:100%;border-collapse:collapse;color:#1e293b;font-size:15px}
      th{background:#e5e7eb;border:1px solid #cbd5e1;padding:7px 12px;font-weight:700;color:#475569;font-size:13px}
      td{border:1px solid #e2e8f0;padding:10px 12px;font-variant-numeric:tabular-nums}
      .num{text-align:right;font-weight:600;color:#0f172a}
      .sel{outline:2.5px solid #107c41;outline-offset:-2px;background:#ecfdf5;color:#065f46;font-weight:800}
    </style></head><body>
      <div class="glow"></div>
      <div class="win">
        <div class="bar"><span>Q3_경영실적_최종보고서.xlsx</span><span class="bar-sub">자동 저장 켜짐</span></div>
        <div class="fx"><span class="fx-tag">fx</span><span>=SUM(C2:C6)*1.12</span></div>
        <table>
          <thead><tr><th>항목</th><th>2026 실적</th><th>목표</th><th>달성률</th></tr></thead>
          <tbody>
            <tr><td>매출액</td><td class="num">142,500,000</td><td class="num">135,000,000</td><td class="num sel">105.6%</td></tr>
            <tr><td>영업이익</td><td class="num">48,200,000</td><td class="num">42,000,000</td><td class="num">114.8%</td></tr>
            <tr><td>R&amp;D 투자</td><td class="num">28,000,000</td><td class="num">30,000,000</td><td class="num">93.3%</td></tr>
            <tr><td>해외 사업</td><td class="num">61,400,000</td><td class="num">55,000,000</td><td class="num">111.6%</td></tr>
            <tr><td>순이익</td><td class="num">36,800,000</td><td class="num">34,000,000</td><td class="num">108.2%</td></tr>
          </tbody>
        </table>
      </div>
    </body></html>`
  },

  // 2. salary-ticker — Giant glowing real-time salary ticker HUD
  {
    key: 'salary-ticker',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}
      body{background:radial-gradient(circle at 50% 45%,#064e3b 0%,#051a17 70%);display:flex;align-items:center;justify-content:center}
      .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(52,211,153,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(52,211,153,0.07) 1px,transparent 1px);background-size:36px 36px}
      .card{position:relative;z-index:2;text-align:center}
      .pill{display:inline-flex;align-items:center;gap:8px;padding:7px 18px;border-radius:999px;background:rgba(16,185,129,0.18);border:1px solid rgba(52,211,153,0.4);color:#6ee7b7;font-size:16px;font-weight:700;margin-bottom:18px}
      .dot{width:10px;height:10px;border-radius:999px;background:#34d399;box-shadow:0 0 12px #34d399}
      .money{font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:800;letter-spacing:-0.03em;color:#ffffff;text-shadow:0 0 40px rgba(52,211,153,0.55);line-height:1}
      .won{color:#34d399;margin-right:4px}
      .dec{color:#6ee7b7;font-size:52px}
      .bar-wrap{width:380px;height:10px;background:rgba(255,255,255,0.1);border-radius:999px;margin:28px auto 0;overflow:hidden}
      .bar{width:68%;height:100%;background:linear-gradient(90deg,#10b981,#6ee7b7);border-radius:999px;box-shadow:0 0 16px rgba(52,211,153,0.7)}
      .sub{margin-top:16px;font-size:17px;color:rgba(209,250,229,0.8);font-weight:600;letter-spacing:0.02em}
    </style></head><body>
      <div class="grid"></div>
      <div class="card">
        <div class="pill"><span class="dot"></span>실시간 근무 중</div>
        <div class="money"><span class="won">₩</span>142,850<span class="dec">.42</span></div>
        <div class="bar-wrap"><div class="bar"></div></div>
        <div class="sub">초당 +₩4.8 · 오늘의 급여</div>
      </div>
    </body></html>`
  },

  // 3. roulette — Giant vivid 6-slice spinning wheel
  {
    key: 'roulette',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}
      body{background:radial-gradient(circle at 50% 50%,#3b2680 0%,#120d26 78%);display:flex;align-items:center;justify-content:center}
      .glow{position:absolute;width:360px;height:360px;border-radius:999px;background:rgba(139,92,246,0.35);filter:blur(45px)}
      .wheel-wrap{position:relative;z-index:2;width:320px;height:320px;display:flex;align-items:center;justify-content:center}
      .pointer{position:absolute;top:-14px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:18px solid transparent;border-right:18px solid transparent;border-top:34px solid #facc15;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.45));z-index:5}
      svg{width:316px;height:316px;filter:drop-shadow(0 20px 40px rgba(0,0,0,0.5))}
      .hub{position:absolute;width:74px;height:74px;border-radius:999px;background:#0f172a;border:5px solid #fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;color:#fff;box-shadow:0 8px 20px rgba(0,0,0,0.4);z-index:4}
    </style></head><body>
      <div class="glow"></div>
      <div class="wheel-wrap">
        <div class="pointer"></div>
        <svg viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="98" fill="#ffffff"/>
          <path d="M100 100 L100 8 A92 92 0 0 1 179.7 54 Z" fill="#f43f5e"/>
          <path d="M100 100 L179.7 54 A92 92 0 0 1 179.7 146 Z" fill="#f59e0b"/>
          <path d="M100 100 L179.7 146 A92 92 0 0 1 100 192 Z" fill="#10b981"/>
          <path d="M100 100 L100 192 A92 92 0 0 1 20.3 146 Z" fill="#0ea5e9"/>
          <path d="M100 100 L20.3 146 A92 92 0 0 1 20.3 54 Z" fill="#8b5cf6"/>
          <path d="M100 100 L20.3 54 A92 92 0 0 1 100 8 Z" fill="#ec4899"/>
          <g fill="#fff" font-size="14" font-weight="900" text-anchor="middle" dominant-baseline="middle" font-family="Noto Sans KR,sans-serif">
            <text x="132" y="45">커피</text>
            <text x="160" y="100">치킨</text>
            <text x="132" y="155">면제</text>
            <text x="68" y="155">밥값</text>
            <text x="40" y="100">간식</text>
            <text x="68" y="45">벌칙</text>
          </g>
        </svg>
        <div class="hub">SPIN</div>
      </div>
    </body></html>`
  },

  // 4. lotto — 6 glossy 3D lotto spheres
  {
    key: 'lotto',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}
      body{background:radial-gradient(circle at 50% 40%,#0c4a6e 0%,#081426 78%);display:flex;align-items:center;justify-content:center}
      .wrap{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,116px);gap:24px 28px}
      .ball{width:116px;height:116px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:42px;font-weight:800;color:#fff;position:relative;box-shadow:0 22px 36px rgba(0,0,0,0.45),inset 0 -10px 20px rgba(0,0,0,0.28),inset 0 8px 18px rgba(255,255,255,0.42)}
      .ball::after{content:"";position:absolute;top:14px;left:22px;width:36px;height:20px;border-radius:999px;background:rgba(255,255,255,0.45);transform:rotate(-25deg)}
      .b1{background:radial-gradient(circle at 35% 30%,#fde047,#eab308 60%,#a16207);color:#1f1600;text-shadow:none}
      .b2{background:radial-gradient(circle at 35% 30%,#7dd3fc,#0ea5e9 60%,#0369a1)}
      .b3{background:radial-gradient(circle at 35% 30%,#fda4af,#e11d48 60%,#9f1239)}
      .b4{background:radial-gradient(circle at 35% 30%,#d8b4fe,#9333ea 60%,#581c87)}
      .b5{background:radial-gradient(circle at 35% 30%,#6ee7b7,#10b981 60%,#047857)}
      .b6{background:radial-gradient(circle at 35% 30%,#fed7aa,#f97316 60%,#c2410c)}
      .shadow{position:absolute;bottom:26px;width:440px;height:24px;border-radius:999px;background:rgba(0,0,0,0.45);filter:blur(16px)}
    </style></head><body>
      <div class="shadow"></div>
      <div class="wrap">
        <div class="ball b1">07</div>
        <div class="ball b2">14</div>
        <div class="ball b3">21</div>
        <div class="ball b4">33</div>
        <div class="ball b5">38</div>
        <div class="ball b6">45</div>
      </div>
    </body></html>`
  },

  // 5. eat — Sizzling real Korean food 2-up photo cover (clean, zero text clutter!)
  {
    key: 'eat',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}
      .grid{display:grid;grid-template-columns:1fr 1fr;width:100%;height:100%;gap:4px;background:#0f172a}
      img{width:100%;height:100%;object-fit:cover;object-position:center}
      .scrim{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,0.55) 0%,rgba(0,0,0,0.05) 45%,transparent 100%)}
    </style></head><body>
      <div class="grid"><img src="${FOOD_1}"><img src="${FOOD_2}"></div>
      <div class="scrim"></div>
    </body></html>`
  },

  // 6. deadline-panic — Dramatic crimson countdown HUD
  {
    key: 'deadline-panic',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}
      body{background:radial-gradient(circle at 50% 50%,#7f1d1d 0%,#140709 78%);display:flex;align-items:center;justify-content:center}
      .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(248,113,113,0.05) 0px,rgba(248,113,113,0.05) 2px,transparent 2px,transparent 8px)}
      .box{position:relative;z-index:2;text-align:center;padding:34px 48px;border-radius:22px;background:rgba(20,7,9,0.72);border:2px solid rgba(248,113,113,0.45);box-shadow:0 0 60px rgba(239,68,68,0.28)}
      .tag{display:inline-flex;align-items:center;gap:8px;color:#fca5a5;font-size:17px;font-weight:800;letter-spacing:0.08em;margin-bottom:14px}
      .dot{width:11px;height:11px;border-radius:999px;background:#ef4444;box-shadow:0 0 14px #ef4444}
      .time{font-family:'JetBrains Mono',monospace;font-size:86px;font-weight:800;letter-spacing:-0.02em;color:#fff;text-shadow:0 0 36px rgba(239,68,68,0.75);line-height:1}
      .ms{color:#f87171;font-size:58px}
      .bar-w{width:380px;height:12px;border-radius:999px;background:rgba(255,255,255,0.1);margin:24px auto 0;overflow:hidden}
      .bar{width:28%;height:100%;border-radius:999px;background:linear-gradient(90deg,#ef4444,#fb923c);box-shadow:0 0 18px rgba(239,68,68,0.8)}
    </style></head><body>
      <div class="scan"></div>
      <div class="box">
        <div class="tag"><span class="dot"></span>제출 마감 임박</div>
        <div class="time">09:57<span class="ms">.6</span></div>
        <div class="bar-w"><div class="bar"></div></div>
      </div>
    </body></html>`
  },

  // 7. neon-particle — Vivid glowing fountain sparks on obsidian canvas
  {
    key: 'neon-particle',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>${BASE_CSS}
      body{background:#04060e}
      canvas{display:block;width:640px;height:400px}
    </style></head><body><canvas id="c" width="640" height="400"></canvas>
      <script>
        const ctx = document.getElementById('c').getContext('2d');
        const bg = ctx.createRadialGradient(320,210,10,320,210,360);
        bg.addColorStop(0,'#0e172a'); bg.addColorStop(1,'#02040a');
        ctx.fillStyle = bg; ctx.fillRect(0,0,640,400);
        const bursts = [
          {x:220,y:210,cols:['#22d3ee','#38bdf8','#a78bfa']},
          {x:410,y:175,cols:['#f472b6','#fbbf24','#2dd4bf']},
          {x:320,y:270,cols:['#34d399','#60a5fa','#f43f5e']}
        ];
        ctx.globalCompositeOperation = 'lighter';
        bursts.forEach((b,bi)=>{
          for(let i=0;i<36;i++){
            const a = (Math.PI*2/36)*i + bi*0.3;
            const r = 38 + ((i*19)%95);
            const ex = b.x + Math.cos(a)*r;
            const ey = b.y + Math.sin(a)*r + (r*r)*0.0025;
            const col = b.cols[i % b.cols.length];
            const g = ctx.createLinearGradient(b.x,b.y,ex,ey);
            g.addColorStop(0,'rgba(255,255,255,0.0)');
            g.addColorStop(0.55,col);
            g.addColorStop(1,'#ffffff');
            ctx.strokeStyle = g;
            ctx.lineWidth = 3 + (i%3);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(b.x + Math.cos(a)*r*0.22, b.y + Math.sin(a)*r*0.22);
            ctx.lineTo(ex,ey);
            ctx.stroke();
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(ex,ey,3.5,0,Math.PI*2);
            ctx.fill();
          }
        });
      </script>
    </body></html>`
  },

  // 8. test-office-survival — Clean stylized archetype result card preview
  {
    key: 'test-office-survival',
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}
      body{background:linear-gradient(135deg,#2e1065 0%,#9333ea 100%);display:flex;align-items:center;justify-content:center}
      .glow{position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(232,121,249,0.4),transparent 55%)}
      .card{position:relative;z-index:2;width:440px;background:rgba(255,255,255,0.96);border-radius:22px;padding:28px 32px;color:#0f172a;box-shadow:0 28px 60px rgba(0,0,0,0.42)}
      .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
      .badge{background:#f3e8ff;color:#7e22ce;font-size:15px;font-weight:800;padding:6px 14px;border-radius:999px}
      .score{font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:800;color:#7e22ce}
      .arch{font-size:34px;font-weight:900;letter-spacing:-0.03em;margin-bottom:18px;color:#1e1b4b}
      .row{margin-bottom:12px}
      .lbl{display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#475569;margin-bottom:6px}
      .track{height:10px;border-radius:999px;background:#e2e8f0;overflow:hidden}
      .fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#7c3aed,#ec4899)}
    </style></head><body>
      <div class="glow"></div>
      <div class="card">
        <div class="top"><span class="badge">유형 진단 결과</span><span class="score">S+</span></div>
        <div class="arch">칼퇴 장인 생존자</div>
        <div class="row"><div class="lbl"><span>멘탈 방어율</span><span>92%</span></div><div class="track"><div class="fill" style="width:92%"></div></div></div>
        <div class="row"><div class="lbl"><span>눈치 레이더</span><span>88%</span></div><div class="track"><div class="fill" style="width:88%;background:linear-gradient(90deg,#0ea5e9,#6366f1)"></div></div></div>
        <div class="row" style="margin-bottom:0"><div class="lbl"><span>넵병 면역력</span><span>79%</span></div><div class="track"><div class="fill" style="width:79%;background:linear-gradient(90deg,#10b981,#14b8a6)"></div></div></div>
      </div>
    </body></html>`
  },
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  defaultViewport: { width: 640, height: 400, deviceScaleFactor: 1 },
  args: ['--no-first-run', '--no-default-browser-check', '--disable-gpu-sandbox'],
});

const page = await browser.newPage();
for (let i = 0; i < COVERS.length; i++) {
  const c = COVERS[i];
  await page.setContent(c.html, { waitUntil: i === 0 ? 'networkidle0' : 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 120));
  await page.screenshot({ path: path.join(TMP_DIR, `${c.key}.png`), type: 'png' });
  console.log(`[${i + 1}/${COVERS.length}] Rendered pilot cover: ${c.key}`);
}
await browser.close();
console.log('All 8 pilot covers rendered!');

/* ToolBox Retention Module (Zero-login, localStorage)
 * 1) Automatically records recently visited /tools/* pages (max 6).
 * 2) Selects a deterministic "오늘의 추천 도구" from the 28 core indexed tools.
 * 3) Renders a compact, low-noise bar into #tb-retention-bar on the home page.
 * 4) Reacts live to window `languagechange` events (ko/en).
 */
(function () {
  'use strict';

  const RECENT_KEY = 'toolbox_recent_tools_v1';
  const MAX_RECENT = 6;

  const CORE_PICKS = [
    { ko: '넵병 탈출기 & 쿠션어 번역기', en: 'Corporate Cushion Translator', url: '/tools/cat01-work/corporate-cushion/' },
    { ko: '영문 비즈니스 메일 톤 조절기', en: 'Cold Email Tone Diplomat', url: '/tools/cat01-work/cold-email-diplomat/' },
    { ko: '영수증 N빵 & 정산 독촉장', en: 'Receipt Split & Polite Chaser', url: '/tools/cat01-work/dutch-pay-chaser/' },
    { ko: '법카 한도 식대 조합기', en: 'Company Card Budget Optimizer', url: '/tools/cat01-work/card-budget/' },
    { ko: '공문서 행정체 번역기', en: 'Official Document Converter', url: '/tools/cat02-public/official-converter/' },
    { ko: '행정용어 순화 사전', en: 'Admin Vocabulary Simplifier', url: '/tools/cat02-public/admin-vocabulary/' },
    { ko: '공식 보도자료 생성기', en: 'Press Release Generator', url: '/tools/cat02-public/press-release-gen/' },
    { ko: '자체 감사 사전 점검', en: 'Self-Audit Security Checker', url: '/tools/cat02-public/audit-checker/' },
    { ko: '학점 세탁 & 재수강 시뮬레이터', en: 'GPA Recovery Simulator', url: '/tools/cat03-campus/gpa-recovery/' },
    { ko: '전역일 & 복무율 티커', en: 'Discharge Date & Duty Ticker', url: '/tools/cat04-military/discharge-ticker/' },
    { ko: '예비군·민방위 타임라인', en: 'Reserve Duty Timeline Calendar', url: '/tools/cat04-military/reserve-calendar/' },
    { ko: '모스 부호 번역기 & 비퍼', en: 'Morse Code Translator & Beeper', url: '/tools/cat04-military/morse-beeper/' },
    { ko: 'JSON 뷰어 & 포맷터', en: 'JSON Beautifier & Validator', url: '/tools/cat06-tech/json-beautifier/' },
    { ko: '정규표현식 샌드박스', en: 'Visual Regex Sandbox', url: '/tools/cat06-tech/visual-regex/' },
    { ko: '비밀번호 강도 계산기', en: 'Password Strength Checker', url: '/tools/cat06-tech/quantum-password/' },
    { ko: '색상 명도 대비(WCAG) 판정기', en: 'WCAG Color Contrast Checker', url: '/tools/cat09-life/color-contrast/' },
    { ko: '텍스트 케이스 & 슬러그 변환기', en: 'Case & Slug Converter', url: '/tools/cat09-life/case-slug-converter/' },
    { ko: '글로벌 시차 플래너', en: 'Global Timezone Planner', url: '/tools/cat09-life/global-timezone/' },
    { ko: '만 나이 & 띠 & D-Day 계산기', en: 'Korean Age & Zodiac Calculator', url: '/tools/cat09-life/korean-age-zodiac/' },
    { ko: '만능 단위 환산기', en: 'Universal Unit Converter', url: '/tools/cat09-life/unit-converter/' },
    { ko: '글자 수 세기', en: 'Character & Byte Counter', url: '/tools/classic/TextCount/' },
    { ko: '로또 번호 생성기', en: 'Lotto Number Generator', url: '/tools/classic/lotto/' },
    { ko: '밈 생성기', en: 'Meme Generator', url: '/tools/classic/meme-generator/' },
    { ko: '오늘 뭐 먹지?', en: 'What to Eat? Menu Picker', url: '/tools/games/eat/' },
    { ko: '사다리 게임', en: 'Fair Ladder Game', url: '/tools/games/ladder/' },
    { ko: '원판 돌리기', en: 'Spin Wheel Roulette', url: '/tools/games/roulette/' },
    { ko: '키캡 누르기', en: 'Mechanical Keycap ASMR', url: '/tools/games/keycap/' },
    { ko: '로또 1등 시뮬레이터', en: 'Lotto Jackpot Simulator', url: '/tools/games/lotto-simulator/' },
  ];

  function getActiveLang() {
    if (typeof window.getLanguage === 'function') return window.getLanguage();
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q === 'en' || q === 'ko') return q;
      return localStorage.getItem('language') || document.documentElement.lang || 'ko';
    } catch (_) {
      return 'ko';
    }
  }

  function readRecent() {
    try {
      const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((x) => x && x.url && x.title) : [];
    } catch (_) {
      return [];
    }
  }

  function recordCurrentTool() {
    const path = location.pathname || '';
    if (!/^\/tools\/[^\/]+\/[^\/]+/.test(path)) return;
    const h1 = document.querySelector('main h1');
    let title = (h1 ? h1.textContent : document.title || '').replace(/\s+/g, ' ').trim();
    title = title.replace(/\s*[-|]\s*(ToolBox|온라인 도구모음).*$/, '').trim();
    title = title.replace(/^(?:[a-z][a-z0-9_]{2,}\s+)+/, '').trim();
    if (!title) return;
    const url = path.endsWith('/') ? path : path + '/';
    const list = readRecent().filter((item) => item.url !== url);
    list.unshift({ title: title.slice(0, 42), url, ts: Date.now() });
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
    } catch (_) {}
  }

  function getDailyPick() {
    const d = new Date();
    const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    return CORE_PICKS[seed % CORE_PICKS.length];
  }

  function getLocalizedTitle(item, lang) {
    const match = CORE_PICKS.find((p) => p.url === item.url);
    if (match) return lang === 'en' ? match.en : match.ko;
    return item.title;
  }

  function renderHomeBar(langOverride) {
    const host = document.getElementById('tb-retention-bar');
    if (!host) return;
    const lang = langOverride === 'en' || langOverride === 'ko' ? langOverride : getActiveLang();
    const isEn = lang === 'en';
    const daily = getDailyPick();
    const dailyTitle = isEn ? daily.en : daily.ko;
    const badgeLabel = isEn ? 'Daily Pick' : '오늘의 도구';
    const recentLabel = isEn ? 'Recent' : '최근 사용';
    const recent = readRecent();

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let recentHtml = '';
    if (recent.length > 0) {
      const chips = recent.map((item) =>
        `<a href="${esc(item.url)}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors">${esc(getLocalizedTitle(item, lang))}</a>`
      ).join('');
      recentHtml = `
        <div class="flex items-center gap-2 overflow-x-auto pb-0.5" style="scrollbar-width:none;">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">${recentLabel}</span>
          ${chips}
        </div>
      `;
    }

    host.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <a href="${esc(daily.url)}" class="flex items-center gap-2 text-sm min-w-0 group">
          <span class="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-bold shrink-0">${badgeLabel}</span>
          <span class="font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 truncate transition-colors">${esc(dailyTitle)}</span>
          <span class="text-slate-400 text-xs shrink-0">→</span>
        </a>
        ${recentHtml}
      </div>
    `;
  }

  function init() {
    recordCurrentTool();
    renderHomeBar();
    window.addEventListener('languagechange', (e) => {
      renderHomeBar(e?.detail?.lang);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

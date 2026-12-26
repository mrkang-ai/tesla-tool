/* ToolBox Retention Module (Zero-login, localStorage)
 * 1) Automatically records recently visited /tools/* pages (max 6).
 * 2) Selects a deterministic "오늘의 추천 도구" from the 28 core indexed tools.
 * 3) Renders a compact, low-noise bar into #tb-retention-bar on the home page.
 */
(function () {
  'use strict';

  const RECENT_KEY = 'toolbox_recent_tools_v1';
  const MAX_RECENT = 6;

  const CORE_PICKS = [
    { title: '넵병 탈출기 & 쿠션어 번역기', url: '/tools/cat01-work/corporate-cushion/' },
    { title: '영문 비즈니스 메일 톤 조절기', url: '/tools/cat01-work/cold-email-diplomat/' },
    { title: '영수증 N빵 & 정산 독촉장', url: '/tools/cat01-work/dutch-pay-chaser/' },
    { title: '법카 한도 식대 조합기', url: '/tools/cat01-work/card-budget/' },
    { title: '공문서 행정체 번역기', url: '/tools/cat02-public/official-converter/' },
    { title: '행정용어 순화 사전', url: '/tools/cat02-public/admin-vocabulary/' },
    { title: '공식 보도자료 생성기', url: '/tools/cat02-public/press-release-gen/' },
    { title: '자체 감사 사전 점검', url: '/tools/cat02-public/audit-checker/' },
    { title: '학점 세탁 & 재수강 시뮬레이터', url: '/tools/cat03-campus/gpa-recovery/' },
    { title: '전역일 & 복무율 티커', url: '/tools/cat04-military/discharge-ticker/' },
    { title: '예비군·민방위 타임라인', url: '/tools/cat04-military/reserve-calendar/' },
    { title: '모스 부호 번역기 & 비퍼', url: '/tools/cat04-military/morse-beeper/' },
    { title: 'JSON 뷰어 & 포맷터', url: '/tools/cat06-tech/json-beautifier/' },
    { title: '정규표현식 샌드박스', url: '/tools/cat06-tech/visual-regex/' },
    { title: '비밀번호 강도 계산기', url: '/tools/cat06-tech/quantum-password/' },
    { title: '색상 명도 대비(WCAG) 판정기', url: '/tools/cat09-life/color-contrast/' },
    { title: '텍스트 케이스 & 슬러그 변환기', url: '/tools/cat09-life/case-slug-converter/' },
    { title: '글로벌 시차 플래너', url: '/tools/cat09-life/global-timezone/' },
    { title: '만 나이 & 띠 & D-Day 계산기', url: '/tools/cat09-life/korean-age-zodiac/' },
    { title: '만능 단위 환산기', url: '/tools/cat09-life/unit-converter/' },
    { title: '글자 수 세기', url: '/tools/classic/TextCount/' },
    { title: '로또 번호 생성기', url: '/tools/classic/lotto/' },
    { title: '밈 생성기', url: '/tools/classic/meme-generator/' },
    { title: '오늘 뭐 먹지?', url: '/tools/games/eat/' },
    { title: '사다리 게임', url: '/tools/games/ladder/' },
    { title: '원판 돌리기', url: '/tools/games/roulette/' },
    { title: '키캡 누르기', url: '/tools/games/keycap/' },
    { title: '로또 1등 시뮬레이터', url: '/tools/games/lotto-simulator/' },
  ];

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
    // Strip leading material icon ligatures if any (including digits like inventory_2)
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

  function renderHomeBar() {
    const host = document.getElementById('tb-retention-bar');
    if (!host) return;
    const daily = getDailyPick();
    const recent = readRecent();

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let recentHtml = '';
    if (recent.length > 0) {
      const chips = recent.map((item) =>
        `<a href="${esc(item.url)}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors">${esc(item.title)}</a>`
      ).join('');
      recentHtml = `
        <div class="flex items-center gap-2 overflow-x-auto pb-0.5" style="scrollbar-width:none;">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">최근 사용</span>
          ${chips}
        </div>
      `;
    }

    host.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <a href="${esc(daily.url)}" class="flex items-center gap-2 text-sm min-w-0 group">
          <span class="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-bold shrink-0">오늘의 도구</span>
          <span class="font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 truncate transition-colors">${esc(daily.title)}</span>
          <span class="text-slate-400 text-xs shrink-0">→</span>
        </a>
        ${recentHtml}
      </div>
    `;
  }

  function init() {
    recordCurrentTool();
    renderHomeBar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

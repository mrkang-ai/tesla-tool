/* ToolBox 공유 바 (V2)
 * - 모바일: navigator.share 네이티브 공유 시트
 * - 데스크톱: X / 페이스북 / 링크 복사
 * - GA4 'share' 이벤트 전송 (method, item_id)
 * 다른 스크립트와 충돌하지 않도록 IIFE + 고유 클래스(tbs-) 사용.
 */
(function () {
  if (window.__tbShareReady) return;
  window.__tbShareReady = true;

  var FAB_ID = 'tbs-root';
  var pagePath = location.pathname;
  var pageTitle = (document.title || 'ToolBox').replace(/\s*[|\-–]\s*ToolBox.*$/, '').trim();
  var metaDesc = '';
  var m = document.querySelector('meta[property="og:description"]');
  if (m) metaDesc = m.getAttribute('content') || '';
  var ogImage = '';
  var mi = document.querySelector('meta[property="og:image"]');
  if (mi) ogImage = mi.getAttribute('content') || '';

  function accent() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--c-primary').trim();
    return v ? 'rgb(' + v.split(/\s+/).join(',') + ')' : 'rgb(14,165,233)';
  }

  function track(method) {
    try {
      if (typeof window.gtag === 'function') {
        // VIRAL-PLAN §6 지표: share_click(method, page)
        window.gtag('event', 'share_click', {
          method: method,
          page: pagePath,
          page_title: pageTitle
        });
        window.gtag('event', 'share', {
          method: method,
          content_type: 'page',
          item_id: pagePath
        });
      }
    } catch (e) {}
  }

  function css() {
    if (document.getElementById('tbs-style')) return;
    var s = document.createElement('style');
    s.id = 'tbs-style';
    s.textContent = [
      '#tbs-root{position:fixed;left:16px;bottom:16px;z-index:45;font-family:inherit;transition:bottom .2s ease}',
      '@media print{#tbs-root{display:none}}',
      '.tbs-fab{width:44px;height:44px;border-radius:999px;border:1px solid var(--tb-border,#e2e8f0);cursor:pointer;',
      'display:flex;align-items:center;justify-content:center;color:var(--tb-text-secondary,#334155);',
      'background:rgba(255,255,255,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);',
      'box-shadow:0 4px 12px rgba(15,23,42,.08);transition:transform .16s ease,border-color .16s ease,color .16s ease}',
      'html.dark .tbs-fab{background:rgba(15,23,42,.92);color:#e2e8f0;border-color:#334155;box-shadow:0 4px 16px rgba(0,0,0,.4)}',
      '.tbs-fab:hover{transform:translateY(-2px);border-color:var(--tb-accent,#0284c7);color:var(--tb-accent,#0284c7)}',
      '.tbs-fab:active{transform:scale(.96)}',
      '.tbs-fab svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2}',
      '.tbs-menu{position:absolute;left:0;bottom:66px;display:flex;flex-direction:column;gap:8px;',
      'opacity:0;visibility:hidden;transform:translateY(8px);transition:.16s ease}',
      '.tbs-menu[data-open="1"]{opacity:1;visibility:visible;transform:none}',
      '.tbs-item{display:flex;align-items:center;gap:8px;padding:8px 16px;border-radius:12px;',
      'background:#111827;color:#e5e7eb;border:1px solid rgba(255,255,255,.10);cursor:pointer;',
      'font-size:var(--tb-fs-cap,15px);font-weight:600;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.25);',
      'transition:background .14s ease}',
      '.tbs-item:hover{background:#1f2937}',
      '.tbs-item svg{width:16px;height:16px;fill:currentColor;stroke:none}',
      '.tbs-toast{position:fixed;left:50%;bottom:88px;transform:translateX(-50%) translateY(12px);',
      'background:#111827;color:#fff;padding:8px 16px;border-radius:12px;font-size:var(--tb-fs-cap,15px);',
      'font-weight:600;opacity:0;pointer-events:none;transition:.2s ease;z-index:61}',
      '.tbs-toast[data-show="1"]{opacity:1;transform:translateX(-50%) translateY(0)}',
      '@media (max-width:640px){.tbs-fab{width:44px;height:44px;opacity:.92;box-shadow:0 4px 12px rgba(0,0,0,.22)}.tbs-fab svg{width:20px;height:20px}#tbs-root{left:12px;bottom:12px}}'
    ].join('');
    document.head.appendChild(s);
  }

  function toast(msg) {
    var t = document.getElementById('tbs-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'tbs-toast';
      t.className = 'tbs-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.setAttribute('data-show', '1');
    clearTimeout(t.__timer);
    t.__timer = setTimeout(function () { t.removeAttribute('data-show'); }, 1800);
  }

  function legacyCopy(text) {
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? res() : rej(new Error('execCommand 실패'));
    });
  }

  function copy(text) {
    // 1) 최신 API → 2) 예전 방식(권한·포커스 문제 대비) → 3) 안내 창
    var p = (navigator.clipboard && navigator.clipboard.writeText)
      ? navigator.clipboard.writeText(text)
      : Promise.reject(new Error('clipboard API 없음'));
    return p.catch(function () { return legacyCopy(text); });
  }

  var url = location.href.split('#')[0];

  function build() {
    css();
    var root = document.createElement('div');
    // 아래 innerHTML 은 전부 고정 문자열(사용자 입력 미포함)이라 안전하다.
    root.id = FAB_ID;
    root.innerHTML =
      '<div class="tbs-menu" id="tbs-menu">' +
        (navigator.share
          ? '<button class="tbs-item" data-act="native" type="button">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4m0 0 4 4m-4-4L8 8"/><path d="M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/></svg>공유 시트 열기</button>'
          : '') +
        '<button class="tbs-item" data-act="x" type="button">' +
          '<svg viewBox="0 0 24 24"><path d="M18.9 2H22l-7.1 8.1L23 22h-6.5l-5.1-6.7L5.5 22H2.4l7.6-8.7L1.6 2h6.7l4.6 6.1L18.9 2Zm-1.1 18h1.8L7.3 3.9H5.4L17.8 20Z"/></svg>X에 공유</button>' +
        '<button class="tbs-item" data-act="fb" type="button">' +
          '<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z"/></svg>페이스북</button>' +
        '<button class="tbs-item" data-act="copy" type="button">' +
          '<svg viewBox="0 0 24 24"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H8V7h11v14Z"/></svg>링크 복사</button>' +
      '</div>' +
      '<button class="tbs-fab" id="tbs-fab" type="button" aria-label="이 페이지 공유" aria-expanded="false">' +
        '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>' +
        '<path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>' +
      '</button>';
    document.body.appendChild(root);

    var fab = root.querySelector('#tbs-fab');
    var menu = root.querySelector('#tbs-menu');

    // 하단 플로팅 독(z-45)·PWA 설치 배너(z-9990)와 겹치지 않게 위로 비켜준다.
    // bottom 대신 transform 을 쓴다: bottom 은 transition/에뮬레이션 환경에서 계산이 굳는 사례가 있었다.
    function syncOffset() {
      var mobile = window.matchMedia('(max-width:640px)').matches;
      var base = mobile ? 12 : 16; // CSS 상 기본 위치(#tbs-root)
      var need = base;
      var dock = document.getElementById('fw-floating-dock');
      if (dock) {
        var dr = dock.getBoundingClientRect();
        if (dr.height > 0 && dr.bottom > window.innerHeight - 160) {
          need = Math.max(need, Math.round(window.innerHeight - dr.top + 10));
        }
      }
      var banner = document.getElementById('toolbox-pwa-banner');
      if (banner && getComputedStyle(banner).position === 'fixed') {
        var br = banner.getBoundingClientRect();
        if (br.height > 0) need = Math.max(need, Math.round(window.innerHeight - br.top + 10));
      }
      var lift = Math.max(0, Math.round(need - base));
      root.style.setProperty('transform', lift ? 'translateY(-' + lift + 'px)' : 'none', 'important');
    }
    syncOffset();
    new MutationObserver(syncOffset).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', syncOffset);
    window.addEventListener('load', syncOffset);
    // 독·설치배너는 늦게 생성될 수 있다 → 8초간 0.5초 간격으로 재계산해 수렴시킨다
    var _syncTries = 0;
    var _syncTimer = setInterval(function () {
      syncOffset();
      if (++_syncTries > 16) clearInterval(_syncTimer);
    }, 500);

    function close() {
      menu.setAttribute('data-open', '0');
      fab.setAttribute('aria-expanded', 'false');
    }
    function open() {
      menu.setAttribute('data-open', '1');
      fab.setAttribute('aria-expanded', 'true');
    }

    fab.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.getAttribute('data-open') === '1' ? close() : open();
    });

    menu.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      if (act === 'native') {
        navigator.share({ title: pageTitle, text: metaDesc, url: url })
          .then(function () { track('native'); })
          .catch(function () {});
      } else if (act === 'x') {
        window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(pageTitle) +
          '&url=' + encodeURIComponent(url), '_blank', 'noopener,width=600,height=500');
        track('x');
      } else if (act === 'fb') {
        window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url),
          '_blank', 'noopener,width=600,height=600');
        track('facebook');
      } else if (act === 'copy') {
        copy(url).then(function () {
          toast('링크를 복사했습니다');
          track('copy_link');
        }).catch(function () { toast('복사에 실패했습니다'); });
      }
      close();
    });

    document.addEventListener('click', function (e) {
      if (!root.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  // 도구/테스트/가이드/카테고리 페이지에만 노출 (홈·정적 페이지 제외)
  var p = location.pathname;
  var show = /^\/(tools|tests|guides|category)\//.test(p);
  if (!show) return;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();

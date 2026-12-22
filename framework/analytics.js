/* ToolBox 공통 분석 로더
 * - GA4(G-NL87MVDM35)를 모든 페이지에 한 번만 붙인다.
 * - 이미 페이지에 gtag 스니펫이 있으면(=index.html 등) 중복 로드를 건너뛴다.
 * - 도구 페이지 첫 실행(tool_run) 및 외부 링크 클릭(outbound_click)을 자동 계측한다.
 * - 광고/추적 차단 환경에서도 오류 없이 조용히 넘어간다.
 */
(function () {
  var ID = 'G-NL87MVDM35';
  if (window.__tbGaReady) return;
  window.__tbGaReady = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  // 이미 삽입된 페이지(홈·밈 생성기)는 중복 전송 방지
  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    window.gtag('js', new Date());
    window.gtag('config', ID, { anonymize_ip: true, send_page_view: true });

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    s.onerror = function () {};
    (document.head || document.documentElement).appendChild(s);
  }

  // tool_run: /tools/ 페이지 <main> 안 첫 실제 상호작용을 1회 전송
  var path = location.pathname || '/';
  var mTool = path.match(/^\/tools\/([^\/]+)\/([^\/]+)/);
  if (mTool) {
    var toolSent = false;
    var sendToolRun = function (evt) {
      if (toolSent) return;
      var main = document.querySelector('main');
      if (!main || !main.contains(evt.target)) return;
      var el = evt.target.closest('button, input, select, textarea, canvas');
      if (!el) return;
      toolSent = true;
      window.gtag('event', 'tool_run', {
        tool_category: mTool[1],
        tool_slug: mTool[2],
        page_path: path
      });
    };
    document.addEventListener('click', sendToolRun, { passive: true });
    document.addEventListener('change', sendToolRun, { passive: true });
  }

  // outbound_click: 외부 도메인 링크 클릭 계측
  document.addEventListener('click', function (evt) {
    var a = evt.target && evt.target.closest ? evt.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/^https?:\/\//i.test(href)) return;
    try {
      var u = new URL(href);
      if (u.host && u.host !== location.host) {
        window.gtag('event', 'outbound_click', {
          link_url: href,
          link_domain: u.host,
          page_path: path
        });
      }
    } catch (e) {}
  }, { passive: true });
})();

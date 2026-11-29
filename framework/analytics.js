/* ToolBox 공통 분석 로더
 * - GA4(G-NL87MVDM35)를 모든 페이지에 한 번만 붙인다.
 * - 이미 페이지에 gtag 스니펫이 있으면(=index.html 등) 아무 것도 하지 않는다.
 * - 광고/추적 차단 환경에서도 오류 없이 조용히 넘어간다.
 */
(function () {
  var ID = 'G-NL87MVDM35';
  if (window.__tbGaReady) return;
  window.__tbGaReady = true;

  // 이미 삽입된 페이지(홈·밈 생성기)는 중복 전송 방지
  if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID, { anonymize_ip: true, send_page_view: true });

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  s.onerror = function () {};
  (document.head || document.documentElement).appendChild(s);
})();

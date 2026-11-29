# ARCHITECTURE — 기술 구조

문서 목적: 코드를 처음 보는 사람(또는 AI 에이전트)이 **페이지가 어떻게 그려지고, 어떤 파일이 무슨 일을 하는지** 30분 안에 파악한다.
최종 갱신: 2026-11-29

---

## 1. 전체 그림

```
브라우저 요청
   │
   ▼
Cloudflare Workers (Static Assets, wrangler.jsonc assets.directory=".")
   │  ├─ _redirects 규칙 적용 (레거시 URL → 301)
   │  └─ 확장자 없는 URL 정규화 (디렉터리 index → 끝에 /, 단일 .html → 슬래시 없음)
   ▼
정적 HTML (페이지별 인라인 Tailwind config + 본문)
   │
   ├─ <link> /style.css, /framework/core.css        ← 공통 스타일
   ├─ <script> /framework/core.js                    ← 공통 프레임(아래 3장)
   ├─ <script> /language.js                          ← 2개 국어 토글
   └─ <script> /scripts/*.js                         ← 페이지 전용 (홈·테스트·토이)
        │
        ▼
   core.js 가 fetch('/header.html') → #header-placeholder 에 주입
   core.js 가 fetch('/footer.html') → #footer-placeholder 에 주입
        │
        ▼
   테마(라이트/다크) · 언어 · 사운드 상태 복원 → 화면 완성
```

**빌드 단계 없음.** HTML을 저장하면 그대로 배포된다.
예외적으로 `build/build-sitemap.mjs` 만 사이트맵을 생성한다.

## 2. 파일·스크립트 역할표

| 파일 | 크기 | 로드 페이지 | 역할 |
|---|---|---|---|
| `framework/core.js` | 128KB | 144 | 헤더/푸터 마운트, 드롭다운, 테마·사운드 동기화, 플로팅 퀵내비, 관련 도구 전환, `tesla-tool.pages.dev → tossgpt.online` 리다이렉트 |
| `framework/core.css` | 17KB | 144 | 위 컴포넌트 전용 스타일 |
| `style.css` | 8.9KB | 다수 | 홈·공통 유틸 클래스 |
| `language.js` | 8.1KB | 143 | `data-lang-ko/en` 속성 교체 방식의 2개 국어 토글 |
| `scripts/app.js` | 30KB | 홈 | 홈 전용: 카테고리 탭, 스크롤 애니메이션 등 |
| `scripts/tools100-data.js` | 40KB | 홈 | 100개 도구 메타데이터(JS 배열) |
| `scripts/test-engine.js` | 26KB | 10 | 심리테스트 공용 엔진(문항·채점·결과카드) |
| `scripts/hero-3d.js` | 18KB | 홈 | 히어로 3D 효과 |
| `scripts/particles.js` | 6.9KB | 11 | 파티클 배경 |
| `scripts/sound.js` | 6.3KB | 11 | 효과음 합성(Web Audio) |
| `sw.js` | — | — | 서비스워커(오프라인·PWA) |
| `header.html` / `footer.html` | 39KB / 1.9KB | — | JS가 fetch하는 HTML 조각. **직접 열면 스타일 없는 조각** |

## 3. core.js의 핵심 동작 5가지

1. **헤더 마운트**: `#header-placeholder` 를 찾아 `header.html` 을 fetch 후 innerHTML 주입. 경로 깊이에 따라 상대경로 보정.
2. **정규 도메인 강제**: `tesla-tool.pages.dev` 로 들어오면 `tossgpt.online` 으로 replace.
3. **테마/사운드 동기화**: localStorage 값 → `<html class="dark">` 및 사운드 on/off 반영.
4. **퀵내비**: 우하단 홈/메뉴/TOP 버튼.
5. **관련 도구 전환**: 같은 카테고리 내 이동 UI.

> ⚠️ 헤더가 JS 주입이므로 **JS를 끄거나 느린 회선에서는 상단 내비게이션이 늦게 나타난다.**
> 검색엔진은 렌더링 후 크롤링하므로 색인에는 문제 없지만, 체감 속도와 LCP에는 불리하다.

## 4. 국제화(i18n)가 두 겹으로 존재

| 방식 | 위치 | 대상 |
|---|---|---|
| 속성 치환 | 모든 페이지의 `data-lang-ko` / `data-lang-en` + `language.js` | 본문 텍스트 |
| JSON 사전 | `locales/ko.json`, `locales/en.json`, `translations.json` | 일부 UI 문자열 |

→ 새 문구를 넣을 때 **양쪽 모두** 확인해야 한다. (부채 #5)

## 5. 스타일: Tailwind CDN 사용

모든 페이지 head에 다음이 들어 있다.

```html
<script src="https://cdn.tailwindcss.com"></script>
<script> tailwind.config = { ... colors: { primary:'#0ea5e9', ... } } </script>
```

- 장점: 빌드 없이 클래스 즉시 사용
- 단점: ① 약 120KB JS를 매 페이지 로드 ② 브라우저가 CSS를 실시간 생성 → **FOUC/CLS** ③ 페이지마다 동일 config 중복(1KB×158)
- 개선안: Tailwind CLI로 **정적 CSS 1장 사전 빌드** 후 교체 (ROADMAP P1)

## 6. 이미지 파이프라인

```
원본 PNG/JPG (images/)  ──PIL──▶  WebP (같은 폴더, 품질 80~86)
        │                              │
        └─ og:image / twitter:image    └─ <img src>, CSS url()
           (SNS 스크래퍼 호환 위해 유지)   (표시용 전부 교체)
```

- 아이콘 1024px → 256px, 프리뷰 1260px → 800px 로 축소
- **총 13.41MB → 1.08MB (92% 감소)**
- 주의: `hero_game_main.jpg` 는 확장자가 `.jpg` 지만 실제 **PNG** 였다. 확장자 신뢰 금지 → PIL로 실제 포맷 확인 후 변환.

## 7. SEO 장치

| 장치 | 상태 |
|---|---|
| canonical | 111개 도구 전부 보유, 중복 0 |
| meta description | 전 페이지 보유 |
| OG / Twitter 카드 | 전 페이지 보유 |
| JSON-LD | 도구 페이지에 구조화 데이터 존재 |
| sitemap.xml | `build/build-sitemap.mjs` 로 생성. **141개 URL, 확장자 없음, 실제 200 응답 경로와 일치** |
| robots.txt | 저장소본은 최소형. **라이브는 Cloudflare 관리형이 적용되어 AI 크롤러 차단 + `Content-Signal` 헤더 추가** |
| 301 리다이렉트 | `_redirects` 에 레거시 11종 + 루트 단축 URL 100종 규칙 |

## 8. 성능 측정치 (2026-11-29, 개선 전 라이브)

| 지표 | 홈 | 도구 페이지 |
|---|---|---|
| TTFB | 381ms | — |
| DOMContentLoaded | 2,555ms | 927ms |
| load | **7,458ms** | 1,781ms |
| HTML 전송량 | 374KB (br 압축 52KB) | — |
| 첫 화면 이미지 | hero 983KB (개선 후 53KB) | 0 |

load 7.4초의 주범은 **hero 이미지 983KB + Tailwind CDN 런타임 컴파일 + 헤더 fetch 39KB**.

## 9. 알려진 기술 부채

| # | 부채 | 영향 | 해결 |
|---|---|---|---|
| 1 | Tailwind CDN 런타임 | FOUC·CLS·120KB JS | P1: 정적 CSS 빌드 |
| 2 | 헤더/푸터 fetch 주입 (39KB) | LCP 지연, 무JS 취약 | P1: 빌드 시 인라인 또는 지연 렌더 |
| 3 | 홈 index.html 374KB 단일 파일 | 파싱 비용, 수정 위험 | P2: 카드 데이터 분리 |
| 4 | `core.js` 128KB 비압축 단일 파일 | 144페이지 공통 비용 | P2: 분할·minify |
| 5 | i18n 이중 구조 | 문구 누락 위험 | P2: 한쪽으로 통합 |
| 6 | 레거시 루트 스텁 11개 | 저장소 혼잡(2.8KB×11) | P3: `_redirects` 유지 + 폴더 삭제 |
| 7 | `.git` 60MB / 전체 89MB | 클론·백업 부담 | P3: 이미지 히스토리 정리(신중) |
| 8 | 이미지 확장자 위조 3건 | 도구 오작동 | P1: 실제 포맷에 맞게 이름 변경 |

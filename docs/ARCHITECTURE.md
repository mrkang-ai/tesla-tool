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
| `framework/share.js` | 9.6KB | 143 | 공유 바(공유 시트·X·페이스북·링크 복사). `share_click` 이벤트 전송. 도구·테스트·가이드·카테고리에서만 노출 |
| `framework/analytics.js` | 1.0KB | 153 | GA4(`G-NL87MVDM35`) 로더. **이미 gtag 스니펫이 있는 페이지(홈·밈 생성기)는 건너뛴다** |
| `_headers` | 15줄 | — | Cloudflare Pages 캐시 헤더. `images/og/*` 1년 immutable |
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

## 5. 스타일: 정적 Tailwind CSS (CDN 제거됨)

2026-11-29 이전에는 모든 페이지 head가 CDN을 썼다.

```html
<!-- 제거 전 -->
<script src="https://cdn.tailwindcss.com"></script>
<script> tailwind.config = { ... colors: { primary:'#0ea5e9', ... } } </script>
```

CDN 방식의 문제: ① 약 120KB JS를 매 페이지 로드 ② 브라우저가 CSS를 실시간 생성(FOUC/CLS) ③ 페이지마다 동일 config 중복.

현재는 **빌드 시점에 CSS 한 장을 미리 만든다.**

```
tailwind.config.js ─┐
build/tailwind.entry.css ├─▶ npm run css ─▶ assets/tailwind.css  (197KB / br 20KB)
모든 html 의 클래스 ─┘
```

페이지 head에는 한 줄만 남는다.

```html
<link rel="stylesheet" href="/assets/tailwind.css?v=450">
```

### 도구별 강조색은 CSS 변수로 이동

도구 100여 개는 각자 다른 primary 색을 쓴다(예: 엑셀 도구 하늘색, 당근게임 주황, 룰렛 보라, JSON 도구 초록).
이 색을 CSS 한 장으로 덮기 위해 `tailwind.config.js` 가 색을 **CSS 변수**에 연결해 둔다.

```js
colors: { primary: 'rgb(var(--c-primary) / <alpha-value>)' }
```

페이지가 자기 색을 가질 때는 `<html>` 태그에 변수만 덮어쓴다.

```html
<html lang="ko" class="dark" style="--c-primary: 16 185 129">
```

- 값 형식은 `R G B` (공백 구분, `#` 없음) — `bg-primary/10` 같은 투명도 표기가 그대로 동작하려면 이 형식이어야 한다.
- 기본값은 `build/tailwind.entry.css` 의 `:root` 에 있다(하늘색 `14 165 233`).
- 설정이 없던 109개 페이지는 원래 `bg-primary` 가 **투명**이었다(정의 부재). 지금은 기본 하늘색으로 정상 표시된다.
- 페이지별 색을 다시 계산해야 하면 `npm run colors` (전환 전 판본 `_before_tailwind` 필요).

### 규칙

- 클래스를 새로 쓰면 반드시 `npm run css` 로 재빌드한다. 안 하면 그 클래스는 화면에 적용되지 않는다.
- 새 페이지에 `tailwind.config` 스크립트를 다시 넣지 않는다. 색이 필요하면 `<html style="--c-primary: R G B">`.

## 6. 이미지 파이프라인

```
원본 PNG/JPG (images/)  ──PIL──▶  WebP (같은 폴더, 품질 80~86)
        │                              │
        └─ og:image / twitter:image    └─ <img src>, CSS url()
           (SNS 스크래퍼 호환 위해 유지)   (표시용 전부 교체)
```

- 아이콘 1024px → 256px, 프리뷰 1260px → 800px 로 축소
- **총 13.41MB → 1.08MB (92% 감소)**
- **OG 이미지 142장**은 `build/og-images.mjs` 가 페이지 메타(`og:title`·`og:description`·`--c-primary`)에서 자동 생성 → `images/og/<prefix>-<slug>.jpg` (1200×630 JPEG, 평균 52KB, 총 7.19MB). 스크래퍼 호환이 필요하므로 WebP 로 바꾸지 않는다.
- 주의: `hero_game_main.jpg` 는 확장자가 `.jpg` 지만 실제 **PNG** 였다. 확장자 신뢰 금지 → PIL로 실제 포맷 확인 후 변환.

## 7. SEO 장치

| 장치 | 상태 |
|---|---|
| canonical | 111개 도구 전부 보유, 중복 0 |
| meta description | 전 페이지 보유 |
| OG / Twitter 카드 | 전 페이지 보유. **이미지도 페이지별로 다름**(`images/og/`, 142장) — `node build/og-images.mjs` 재실행으로 갱신 |
| JSON-LD | 도구 페이지에 구조화 데이터 존재 |
| sitemap.xml | `build/build-sitemap.mjs` 로 생성. **141개 URL, 확장자 없음, 실제 200 응답 경로와 일치** |
| robots.txt | 저장소본은 최소형. **라이브는 Cloudflare 관리형이 적용되어 AI 크롤러 차단 + `Content-Signal` 헤더 추가** |
| 301 리다이렉트 | `_redirects` 에 레거시 11종 + 루트 단축 URL 100종 규칙 |

## 8. 성능 측정치

### 개선 전 (2026-11-29, 라이브 CDN 판)

| 지표 | 홈 | 도구 페이지 |
|---|---|---|
| TTFB | 381ms | — |
| DOMContentLoaded | 2,555ms | 927ms |
| load | **7,458ms** | 1,781ms |
| HTML 전송량 | 374KB (br 압축 52KB) | — |
| 첫 화면 이미지 | hero 983KB (개선 후 53KB) | 0 |

### CDN 제거 후 (로컬 A/B 측정, `build/measure-perf.mjs`, 3회 평균)

| 지표 | 홈 전 → 후 | 도구 페이지 전 → 후 |
|---|---|---|
| FCP | 4,519 → **2,461ms** (-46%) | 2,571 → **1,217ms** (-53%) |
| LCP | 4,519 → **2,461ms** (-46%) | 2,571 → **1,217ms** (-53%) |
| DOMContentLoaded | 5,946 → 2,334ms (-61%) | 2,628 → 1,221ms (-54%) |
| load | 7,062 → **4,211ms** (-40%) | 3,604 → **1,933ms** (-46%) |
| JS 전송량 | 221 → 176KB (-20%) | 181KB (동일) |

- 측정 조건: 로컬 서버(압축 없음)를 헤드리스 Chrome 으로 열고, 실행마다 캐시 없는 새 컨텍스트 사용.
- 로컬은 gzip/brotli 를 하지 않으므로 CSS 197KB 가 그대로 전송됐다. 실제 서비스에서는 Cloudflare 가 압축(br 20KB)하므로 이 항목은 더 유리하다.
- 남은 병목: 홈 HTML 374KB 단일 파일 + 헤더/푸터 39KB fetch + `core.js` 125KB.

### 배포 후 라이브 실측 (2026-11-30, `build/measure-live.mjs`, 3회 평균)

| 지표 | 홈 | 도구 페이지 | 카테고리 |
|---|---|---|---|
| TTFB | 520ms | 428ms | 674ms |
| FCP / LCP | 3,241ms | 1,537 / 2,036ms | 2,221 / 2,312ms |
| load | **3,366ms** (이전 7,458ms, -55%) | 1,934ms | 2,774ms |
| 전송량 | 362KB | 312KB | 329KB |

CSS 는 Cloudflare 가 brotli 로 압축해 **25KB** 로 내려간다(원본 197KB).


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

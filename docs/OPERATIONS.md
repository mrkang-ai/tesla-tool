# OPERATIONS — 배포·도메인·검색엔진 운영

문서 목적: 장애 대응과 정기 점검을 **누구나 같은 절차로** 수행한다.
최종 갱신: 2026-11-29

---

## 0. 절대 규칙

- **배포·발행·도메인 변경은 대표 승인 후에만.**
- 배포 전 `npm run check`, 배포 후 아래 '5. 배포 후 확인 5종'을 반드시 실행.
- 롤백은 항상 가능해야 한다(6장).

## 1. 배포 구조

```
로컬 작업 (D:\workspace\...\TeslaTool\tesla_tool)
   │ git push origin main
   ▼
GitHub: mrkang-ai/tesla-tool
   │ (연결 방식 확인 필요 — 아래 참고)
   ▼
Cloudflare Worker "toolset"  →  서비스 도메인 tossgpt.online
```

설정 파일 `wrangler.jsonc`:

```jsonc
{
  "name": "toolset",
  "compatibility_date": "2026-01-16",
  "assets": { "directory": "." }
}
```

- 저장소 루트 전체가 그대로 웹 루트가 된다. 단 Cloudflare Pages 기준으로 점(`.`)으로 시작하는
  파일은 자동 제외되므로 `.git/` 은 열리지 않는다. `docs/` `build/` 는 `_redirects` 로 막는다(아래 참고).
- `_redirects` 파일이 있으면 Pages 가 규칙을 자동 적용한다(301 이동 + 내부 파일 차단).

### 배포 방식 — 확정 (2026-11-30 실측)

**Cloudflare Pages + GitHub 자동 배포** 다. `wrangler.jsonc` 는 실제로 쓰이지 않는 잔재다.

근거(라이브 응답으로 확인):
- `.git/config` → 404 : Pages 는 **점(`.`)으로 시작하는 파일·폴더를 서빙하지 않는다**.
- `/docs/` `/build/` → 404 이지만 `/docs/OPERATIONS.md` → 200 : 디렉터리 목록은 막고 **파일 직접 경로는 열린다**.
- 없는 주소 → 우리 `404.html` 이 404 로 응답 (Pages 의 기본 `not_found_handling`).
- `.assetsignore` 를 등록해도 `/package.json` 이 200 → **Pages 는 `.assetsignore` 를 지원하지 않는다**(그건 Workers Static Assets 기능).

**따라서 내부 파일 차단은 `_redirects` 로 한다** (파일 맨 위 "내부 파일 보호" 블록).
`/docs/*` `/build/*` `/package.json` `/wrangler.jsonc` `/README.md` 는 홈으로 302 된다.

- `.assetsignore` 파일은 남겨두되 **효과 없음**을 알고 있을 것(Workers 로 이전하면 그때 살아난다).
- 배포 확인: `curl -s -o /dev/null -w "%{http_code}" https://tossgpt.online/docs/OPERATIONS.md` → **302** 여야 정상.
- `_redirects` 는 정적 규칙이라 런타임 비용이 없다. 파일 맨 위쪽 규칙이 우선순위가 높다.

## 2. URL 규칙 (중요)

Cloudflare Workers Static Assets의 정규화 규칙:

| 원본 파일 | 실제 200 주소 | 잘못된 주소(308 발생) |
|---|---|---|
| `about.html` | `/about` | `/about/`, `/about.html` |
| `tools/cat01-work/stealth-excel/index.html` | `/tools/cat01-work/stealth-excel/` | `/tools/cat01-work/stealth-excel` |
| `index.html` | `/` | — |

**규칙 요약**
- 파일이 `index.html` → 주소 끝에 **슬래시 필수**
- 단일 `.html` 파일 → 주소에 **슬래시 금지**, 확장자 제거

이 규칙을 지키지 않으면 308 리다이렉트가 한 번 더 발생해 크롤 예산과 속도를 낭비한다.
`build/build-sitemap.mjs` 가 이 규칙을 자동으로 지킨다.

## 3. 사이트맵 운영

```bash
npm run sitemap     # sitemap.xml 재생성
```

- 수집 대상: `index.html` 이 있는 모든 디렉터리 + 단일 `.html` 페이지
- 제외: `header.html`, `footer.html`, `404.html`, `sitemap.html`, 네이버 검증 파일, `docs/`, `build/`, `locales/`, `framework/tool-template.html`, 레거시 스텁 11개
- `lastmod`: 해당 파일의 **마지막 git 커밋 날짜**(없으면 파일 수정시각)
- 결과: 141개 URL

**도구를 추가/삭제하면 반드시 재생성 후 커밋한다.**

## 4. 검색엔진·수집 상태

| 엔진 | 상태 | 할 일 |
|---|---|---|
| Google | GA4 설치됨. Search Console 소유확인 흔적 없음 | GSC에서 `tossgpt.online` 속성 확인 → sitemap 제출 |
| 네이버 | 소유확인 파일 존재 | 서치어드바이저에서 사이트맵 재제출 |
| Bing | 미확인 | Webmaster Tools 등록 권장 |
| AI 검색(ChatGPT·Perplexity) | robots.txt가 AI 학습 크롤러를 차단 | `llms.txt` 로 참조용 요약 제공 (추가됨) |

### robots.txt 주의

- **저장소의 `robots.txt` 와 라이브 응답이 다르다.**
- 라이브에는 Cloudflare 관리형 규칙이 적용되어 GPTBot·ClaudeBot·Google-Extended·CCBot·Bytespider 등이 `Disallow: /` 로 차단되고, `Content-Signal: search=yes,ai-train=no,use=reference` 가 붙는다.
- 즉 **robots.txt를 고치려면 저장소가 아니라 Cloudflare 대시보드**(Security → Bots → AI Crawl Control / Managed robots.txt)에서 해야 한다.
- 현재 방침은 "검색 허용 / AI 학습 불허 / 참조 허용" — 의도된 정책이라면 유지.

## 5. 배포 후 확인 5종

```bash
# 1) 홈·대표 페이지 200 확인
for u in / /about /tools/cat01-work/stealth-excel/ /tests/office-survival /category/cat01-work/; do
  curl -s -o /dev/null -w "%{http_code} $u\n" "https://tossgpt.online$u"; done

# 2) 308/404 없어야 할 곳에 없는지
curl -s -o /dev/null -w "%{http_code} about.html\n" https://tossgpt.online/about.html

# 3) 사이트맵 URL 수
curl -s https://tossgpt.online/sitemap.xml | grep -c "<loc>"

# 4) 이미지 교체 확인 (Content-Type 이 image/webp 인지)
curl -sI https://tossgpt.online/images/hero_game_main.webp | grep -i content-type

# 5) 홈 로드 속도
curl -s -o /dev/null -w "ttfb=%{time_starttransfer}s total=%{time_total}s\n" https://tossgpt.online/
```

브라우저 확인: 홈 → 카테고리 → 도구 3단계 이동, 다크모드 토글, 언어 토글, 모바일 폭 390px 에서 가로 스크롤 없음.

## 5-1. 서비스 워커(sw.js) 캐시 — 배포할 때 꼭 확인

`sw.js` 가 정적 자산을 **stale-while-revalidate** 로 캐시한다(`CACHE_NAME = 'toolbox-pwa-v4'`).
캐시 대상에 `/header.html`, `/footer.html`, `/assets/tailwind.css`, `framework/core.css`, `framework/core.js` 가 포함되므로,
내비게이션·아이콘·스타일을 바꾼 배포는 **재방문자에게 한 박자 늦게** 반영된다.

- 헤더/푸터/CSS/JS 를 바꿨다면 `sw.js` 의 `CACHE_NAME` 을 올린다 (예: `toolbox-pwa-v4` → `v5`).
- `core.js` 가 fetch 하는 `/header.html?v=455` 같은 쿼리 버전도 같이 올리면 즉시 반영된다.


## 5-2. CSS 빌드 — 배포 전 필수

Tailwind 를 CDN 에서 쓰지 않으므로, 클래스를 새로 쓰거나 `tailwind.config.js` 를 고치면
**반드시 CSS 를 다시 만들고 커밋**해야 한다.

```bash
npm run css     # assets/tailwind.css 재생성 (약 10초, 197KB / br 20KB)
npm run check   # 깨진 링크 확인
npm run sitemap # 사이트맵 재생성
```

- `npm run verify` 가 위 세 가지를 한 번에 실행한다.
- `assets/tailwind.css` 를 커밋하지 않으면 새 클래스가 사이트에서 **아무 효과도 없다**.
- 페이지별 강조색을 바꾸려면 `<html style="--c-primary: R G B">` 만 수정한다(빌드 불필요).


## 5-3. OG 이미지·공유 바·분석 로더 (배포 후 확인)

| 항목 | 확인 명령 | 정상 값 |
|---|---|---|
| OG 이미지 | `curl -sI https://tossgpt.online/images/og/home-v3.jpg` | `200`, `Cache-Control: public, max-age=31536000, immutable` |
| `_headers` 비노출 | `curl -s -o /dev/null -w "%{http_code}" https://tossgpt.online/_headers` | `404` (Pages 가 파일 자체는 서빙하지 않음) |
| 공유 바 | `curl -s <도구URL> | grep -o 'framework/share.js?v=[0-9]*'` | 1건 |
| 분석 로더 | `curl -s <도구URL> | grep -c 'analytics.js'` | 1 (홈·밈 생성기는 자체 gtag 스니펫이라 0 이 정상) |
| 로컬 자동 검증 | `node build/test-share.mjs` · `node build/test-share-live.mjs` · `node build/test-analytics.mjs` | 모두 ✅ |

- OG 이미지는 **페이지 메타가 바뀌면 다시 만들어야 한다**: `node build/og-images.mjs` (약 25초, 142장).
- 캐시가 1년 immutable 이라 **같은 경로의 이미지를 갱신해도 스크래퍼/브라우저가 옛 파일을 계속 쓴다** → 내용을 바꿀 때는 `build/og-images.mjs` 의 `NAME` 규칙에 버전을 붙이거나 새 파일명을 쓸 것.
- 공유 바는 `document.title`·`og:description` 을 그대로 사용하므로 **제목/설명 품질 = 공유 품질**.

## 6. 보안·노출 점검

`assets.directory: "."` 이므로 저장소에 있는 파일이 **원칙적으로 전부 웹에 공개**된다.
2026-11-29 실측 결과:

| URL | 응답 | 판정 |
|---|---|---|
| `/.git/config` | 404 | ✅ 노출 안 됨(작업자 런타임이 dotfile 디렉터리 제외) |
| `/package.json`, `/wrangler.jsonc`, `/.gitignore`, `/README.md` | 200 | ⚠️ 공개됨 |
| `/docs/blueprint.md`, `/docs/PROJECT_100_TOOLS_MASTERPLAN.md` | 200 | ⚠️ 내부 기획서 공개됨 |
| `/dev.nix`, `/agent-fixes.css` | 200 | ⚠️ 불필요 파일 공개됨 |

**조치(이번에 적용): 루트에 `.assetsignore` 추가** — `.git`, `.gitignore`, `node_modules`, `docs`, `build`, `*.md`, `package.json`, `package-lock.json`, `wrangler.jsonc`, `dev.nix`, `agent-fixes.css` 를 배포 대상에서 제외.
→ 배포 후 위 URL들이 **404** 인지 반드시 재확인한다(5장 확인 5종에 포함).

주의: `_redirects` 는 절대 제외하지 말 것(301 규칙이 죽는다).

## 7. 롤백

| 상황 | 방법 |
|---|---|
| 방금 배포한 커밋이 문제 | `git revert <commit>` → push (자동 배포 환경이면 자동 반영) |
| 수동 배포 환경 | `npx wrangler rollback` 또는 대시보드 Deployments → 이전 버전 Promote |
| 이미지·파일만 문제 | 해당 파일만 이전 커밋에서 `git checkout <commit> -- path` 후 재배포 |

## 8. 정기 점검 (월 1회, 10분)

- [ ] `npm run check` 결과 0건
- [ ] `npm run sitemap` 후 변경 없음(또는 의도한 변경만)
- [ ] GA4 지난달 사용자·페이지뷰·상위 5개 도구 확인
- [ ] GSC 색인 오류·Core Web Vitals 알림 확인
- [ ] Lighthouse 모바일 1회 측정(홈 + 도구 1개)
- [ ] 애드센스 승인 상태(가동 시) 정책 위반 알림 확인

## 9. 배포 기록

| 날짜(KST) | 커밋 | 내용 | 라이브 확인 |
|---|---|---|---|
| 2026-12-09 | `b75c3de` | 공유 카드 B2 라이트 페이퍼 + 소형 400px 판, OG **142장 v3** 리디자인, 파비콘 5종, 최소 폰트 14px | og `-v3` 200 + `immutable`, 파비콘 200, SW `v9`, 라이브 카드 넘침 0·QR 정상, 내부링크 137개 오류 0 |
| 2026-12-09 | `ebdea72` | 옛 주소 스텁 11개 삭제(301 유지) + 가이드 내부링크 7건을 canonical 직결로 치환 | 옛 주소 11개 전부 `301` 유지 확인, 16 files +12/−936 |
| 2026-12-09 | `a873782`→`ef2ef9d` | **애드센스 사이트 코드 삽입**(계정 메타 + async 스크립트) 142페이지, `404.html` noindex | 홈·도구 페이지 `adsbygoogle.js?client=ca-pub-…` 200, `404` noindex 확인 |
| 2026-12-10 | `62c4231` | 모바일 하단 겹침 해소: 설치 배너를 플로팅 독 위로, 공유 FAB를 배너/독 위로(transform 기반). `core.js?v=534`, `share.js?v=104`, SW `toolbox-pwa-v10` | 라이브 390×844: FAB 624 / 배너 684 / 독 812 → **겹침 0**, 배너 닫으면 FAB 752로 복귀, 데스크톱 1280 겹침 0 |

**남은 정리 후보**: 옛 주소 스텁 11개는 **삭제 완료**(`ebdea72`) — `_redirects` 301만 남아 원본으로 합쳐진다. 이후 남은 것: ① 애드센스 재신청 — **2026-12-12 제출 완료(검토 중)**, 결과 대기 ② 페이지 간 중복 문장(보일러플레이트 `"반응형 모바일 웹 표준"` 이 100개 HTML에 존재) 축소 ③ `/guide`·`/faq` 404(정책상 필수는 아님).

## 10. 애드센스 재심사 제출 (2026-12-12)

| 항목 | 내용 |
|---|---|
| 사이트 / 계정 | tossgpt.online / `ca-pub-4357372719394664` |
| 제출 전 상태 | **주의 필요** — 사유 "가치가 별로 없는 콘텐츠" (최종 업데이트 2026-09-20 19:54 KST) |
| 제출 시각 | 2026-12-12 **18:48 KST** |
| 제출 경로 | AdSense → 사이트 → tossgpt.online 상세 → "문제를 수정했음을 확인합니다" 체크 → **검토 요청** |
| 제출 후 상태 | **준비 중** / "사이트의 광고 게재 가능 여부 검토 중" / "리뷰가 요청됨" (새로고침 후 유지 확인) |
| 증빙 | `C:\Users\aaaaa\Pictures\leadmeta-cards\adsense-review-submitted-20261212.png` |

**제출 전 통과 확인(실측)**: 사이트 코드 142페이지 1회씩 · `ads.txt` 정상 · robots.txt에 `AdsBot`/`Mediapartners` 차단 규칙 없음 · 개인정보처리방침에 쿠키·광고 문구 포함 · `sitemap.xml` 141 URL · 주요 10 URL 전부 200.

**다음 확인**: 통상 2~4주. 결과는 AdSense 콘솔 알림·이메일로 온다. 반려되면 **사유 원문을 이 문서에 그대로 기록**하고 ②중복 문장 축소 → ③`/guide`·`/faq` 신설 순으로 대응한다. 검토 중에는 재요청이 불가능하므로 그 사이 콘텐츠 개선만 진행한다.

## 11. 페이지 간 중복 문장 제거 (2026-12-12, `1e47164`)

애드센스 반려 사유가 "가치가 별로 없는 콘텐츠"였고 코드·정책면은 이미 전부 통과 상태였으므로, 남은 변수인 **페이지 간 동일 문장**을 없앴다.

| 항목 | 내용 |
|---|---|
| 대상 | `tools/cat01~cat10/*/index.html` **100페이지** (가이드 4블록 앵커 보유 페이지) |
| 이전 상태 | 25자 이상 문장 중 **18문장이 정확히 100페이지에 동일**, 5~19페이지 공유 30문장 |
| 이후 상태 | **100페이지 공유 문장 0**, 5~19페이지 공유 10문장(카테고리·홈 템플릿), 고유 문장 2,836 |
| 방식 | 파이썬 `HTMLParser`로 **텍스트 노드만** 교체(태그 불변). 재료는 각 페이지의 이름·설명·프리셋·UI 라벨뿐 — 외부 사실 창작 없음 |
| 동기화 | 화면 FAQ 3장과 `FAQPage` JSON-LD를 **같은 문장**으로 함께 갱신 |
| diff | 100 files, +2,203 / −3,395 |
| 검증 | JSON-LD 3블록 전부 파싱 성공 · FAQ 화면=구조화 일치 · 태그 수 HEAD 대비 변화 0 · 조사 오류 0 · 본문 단어수 최소 266/중앙 416 · 라이브 4페이지 로컬=원격 텍스트 해시 일치 |

**함정(재발 방지)**: ① 정규식으로 블록을 잡으면 앞 JSON-LD·아이콘 `<span>`이 삭제된다 → 파서 필수 ② `body`에 `font-mono`가 붙은 4페이지는 "아이콘 텍스트" 판별이 전체 스킵으로 번진다 → 스킵 판정은 대상 요소 내부로 한정 ③ `h1` 안 아이콘 글리프(`smart_toy`, `self_improvement‍male`)가 이름에 섞인다 → `build/ms-names.txt` + 제로폭 문자 제거 ④ 텍스트 노드는 `convert_charrefs=False`라 `&amp;`가 그대로 들어 있어 **한 번 더 이스케이프하면 `&amp;amp;`**가 된다.

**남은 것**: 앵커가 없는 5페이지(`classic/TextCount`, `classic/lotto`, `classic/meme-generator`, `games/Rock-paper-scissors`, `games/carrot-dodger`)는 본문이 300단어 미만 → 별도 보강 대상.

## 12. 앵커 없는 5페이지 보강 + `/guide`·`/faq` 허브 신설 (2026-12-13, `06012ed`·`5188b1c`)

§11 대상 100페이지에서 빠진 5페이지를 마저 채우고, 심사자가 첫 화면에서 사이트 구조를 파악할 수 있는 허브 두 장을 추가했다.

| 작업 | 내용 |
|---|---|
| 5페이지 | 앵커 주석이 없는 `classic` 3장·`games` 2장에 **새 가이드 섹션을 통째로 삽입**(860px 카드, 3블록 + FAQ 카드 3장). 삽입 위치는 `main` **밖**(`main`이 `display:flex` 행이라 안에 넣으면 옆으로 붙는다) |
| 게임 문장 | 입력 폼이 없는 게임에 "입력 칸" 문장을 쓰면 **거짓 안내**가 된다 → 실제 화면 UI(시작 버튼·생존 시간·현재 점수·연속 콤보·점수 저장·A/D·마우스·터치)만으로 게임 전용 문장을 따로 작성 |
| 구조화 데이터 | 게임·클래식 5장은 **원래 `@graph` 안에 FAQPage가 이미 있었다** → 새 블록을 붙이면 중복 선언이 된다. 기존 FAQPage의 `mainEntity`만 **화면에 보이는 3문항으로 교체** |
| `/guide` | 카테고리 12종 표(도구 수 + 대표 3링크), 도구를 여는 세 가지 길, 결과 남기기, 데이터·광고, 문의. `WebPage`+`BreadcrumbList`+`HowTo` JSON-LD |
| `/faq` | 12문항 Q/A 카드 + `FAQPage` JSON-LD **1:1 동기화**. 무료 여부·로그인·데이터·저작권·모바일·광고·언어·즐겨찾기·오류 제보·도구 요청·계산 근거·개인정보 |
| 배포 반영 | `footer.html` 에 사용 안내·자주 묻는 질문 링크 추가(전 페이지 공통), `sitemap.xml` 143 URL로 재생성, OG 이미지 `images/og/guide.jpg`·`faq.jpg` 생성 |
| 검증 | 5페이지 라이브: FAQPage **1개**·파싱 실패 0·화면=구조화 일치·가이드 860px·모바일/데스크톱 넘침 0. `/guide`·`/faq` 라이브 200·JSON-LD 파싱 0·FAQ 12문항 일치·OG 이미지 200. 전 도구 페이지 본문 **300단어 미만 0**(최소 324) |

**함정(재발 방지)**: ① 같은 페이지에 FAQPage가 2개면 검색엔진이 한쪽을 버린다 — 삽입 전에 `"FAQPage"` 개수를 세고, 있으면 **기존 블록을 갱신** ② 이 5페이지는 `/style.css`(구 디자인)와 `game.css`를 함께 쓰지만 `/assets/tailwind.css`도 로드하므로 새 디자인 클래스가 그대로 먹는다 ③ `h1`에 `data-lang-ko`가 없는 페이지가 있어 `<title>` 폴백만 쓰면 이름이 잘린다 — `h1` 텍스트를 먼저 쓰고 아이콘 글리프·제로폭 문자를 제거 ④ `footer.html`은 `core.js`가 런타임에 fetch하므로, 배포 후 `/footer.html`은 308이고 실제 확인은 **`/footer`**. ⑤ 브라우저 데몬이 타임아웃이면 `build/og-images.mjs`가 쓰는 puppeteer로 직접 렌더해 지표를 얻는다.

## 13. 카테고리 허브 10장 고유화 (2026-12-13, `e77ac37`)

허브 10장은 12문장 중 9개가 페이지끼리 동일했다(75%). 도구 목록 카드는 이미 고유했고, **가이드 3문단과 FAQ 2문항**만 보일러플레이트였다.

| 항목 | 내용 |
|---|---|
| 교체 범위 | `category/*/index.html` 의 `.fw-guide-section` 안 `01`·`02` 문단 + FAQ 카드 2장 |
| 재료 | 페이지 자신의 카테고리 이름·소개 한 줄·도구 10종(라벨/이름/설명/링크) — 새 사실 창작 없음 |
| 결과 | **10페이지 공유 문장 0**, 페이지당 문장 13~15, 본문 565~627단어 유지 |
| 구조화 데이터 | 허브에는 FAQPage가 없었다 → **화면 2문항과 1:1인 FAQPage 신설**(ld+json 2→3블록) |
| 검증 | 10장 모두 FAQ 화면=JSON 일치, 파싱 실패 0, HEAD 대비 태그 수 동일, 데스크톱/모바일 넘침 0 |

**함정(재발 방지)**: ① 같은 생성기를 **반복 적용**하면 ld+json 블록이 적용 횟수만큼 쌓인다(실제로 3개까지 쌓였다) — 생성기에 `write_faq()` 같은 **merge 모드**를 넣고 블록 수 기대값(`+1 if appended`)을 검증한다 ② 문장을 쪼갤 때 **한 문장만 고유 토큰을 가지면** 나머지 문장이 다시 10페이지 공유가 된다 — 25자 이상 모든 문장에 카테고리 이름을 넣는다 ③ `/guide` 표의 카테고리 이름을 상수로 두면 페이지가 개명했을 때 어긋난다(cat10: `게임 & 놀이 연구소` → `킬링타임 & 감각 인터랙티브 토이`) — **카테고리 페이지의 `h1`을 읽어 표시**한다.

## 14. 옛 페이지 영어 매뉴얼·FAQ 한국어화 (2026-12-13, `1223444`)

`classic`·`games` 7페이지는 한국어 UI 안에 **영어 장문 섹션**(매뉴얼 5~6개 + FAQ)이 남아 있었다. 사이트 전체에서 마지막으로 남은 25자 이상 공유 문장이 이 영어 FAQ 제목이었고, 심사자가 보면 "한국어 사이트인데 영어 본문"으로 읽힌다.

| 항목 | 내용 |
|---|---|
| 대상 | `classic/lotto`·`meme-generator`·`TextCount`, `games/keycap`·`ladder`·`eat`·`stairs` |
| 방법 | `html.parser` 로 요소(h2·h3·h4·p·li·td·th) **innerHTML 단위 교체**. 아이콘 `<span class="mi">`·`<img>` 접두는 **중첩까지 소비해 보존** |
| 번역 | 원문의 뜻을 그대로 옮긴 한국어. 새 사실 창작 없음. 표 헤더·표 셀(`₩40.72 Billion`→`407억 2,000만원`)·목록 항목까지 포함 |
| 구조화 데이터 | 화면의 **모든 `Q…` 카드**(기존 한국어 FAQ + 새로 번역한 FAQ)를 `FAQPage.mainEntity` 에 1:1로 넣는다 |
| 결과 | 7페이지 영어 장문 **0**, 사이트 전체 **2~19페이지 공유 문장 0**, 본문 423~1,783단어 유지, 태그 수 HEAD와 동일 |

**함정(재발 방지)**: ① 아이콘 접두를 정규식 `(<span…>.*?</span>)+` 로 잡으면 **중첩 span의 첫 `</span>`까지만** 소비해 래퍼가 깨진다 — `<span>`/`</span>` 토큰을 depth로 세며 소비한다 ② 키를 만들 때 아이콘 글리프 텍스트(`help`, `lightbulb`, `menu_book`)를 빼야 번역 사전과 맞는다 ③ `&amp;` 는 텍스트 노드에 그대로 있어 **키 비교 시 unescape** 필요 ④ 한 페이지에 FAQ가 **둘 이상** 있을 수 있다(기존 한국어 FAQ + 영어 FAQ) — JSON 은 "보이는 모든 Q/A"로 맞춘다 ⑤ `FAQ_SYNC` 같은 사전을 절대경로로 조회하면 조용히 아무것도 하지 않는다 — 상대 경로를 따로 넘겨 확인한다.

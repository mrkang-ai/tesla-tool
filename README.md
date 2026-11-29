# ToolBox — 100+ 온라인 스마트 도구모음

> **tossgpt.online** · 한국어 사용자를 겨냥한 "심심풀이 + 실무" 웹 도구 111종 + 심리테스트 10종 + 지식 가이드 5종.
> 설치·로그인·회원가입 없이 브라우저에서 바로 실행되는 정적 사이트입니다.

| 항목 | 값 |
|---|---|
| 서비스 주소 | https://tossgpt.online |
| 저장소 | https://github.com/mrkang-ai/tesla-tool |
| 호스팅 | Cloudflare Workers (Static Assets) — `wrangler.jsonc` |
| 기술 스택 | 정적 HTML + Tailwind CSS(CDN) + Vanilla JS |
| 페이지 수 | 158개 HTML (도구 111 / 테스트 10 / 가이드 5 / 카테고리 10 / 정적 4 / 기타) |
| 분석 | Google Analytics 4 `G-NL87MVDM35` |

---

## 1. 빠른 시작

```bash
cd tesla_tool
npx serve -p 3000      # 또는 npm start
# http://localhost:3000
```

빌드 과정은 없습니다. HTML 파일을 고치면 그대로 반영됩니다.
단, **사이트맵만은 자동 생성**입니다(아래 참고).

## 2. 폴더 구조

```
tesla_tool/
├─ index.html              # 홈 (게임 스테이지 선택형 포털)
├─ about / contact / privacy / terms / 404 / sitemap.html
├─ tools/                  # 도구 111개
│  ├─ cat01-work/ … cat10-toy/   # 테마별 10개씩 (총 100)
│  ├─ games/               # 미니게임 8개
│  └─ classic/             # 유틸 3개 (로또·글자수·밈)
├─ tests/                  # 심리·바이럴 테스트 10개 (test-engine.js 공용)
├─ guides/                 # SEO 롱테일 지식 가이드 5개
├─ category/               # 테마 허브 10개 (cat01~cat10)
├─ framework/
│  ├─ core.css / core.js   # 공통 프레임(헤더 마운트·테마·사운드·퀵내비)
│  └─ tool-template.html   # 새 도구 만들 때 복사하는 원본
├─ scripts/                # 홈·테스트·토이 전용 스크립트
├─ images/                 # 이미지 (webp 우선, og:image 용 jpg 병행)
├─ locales/                # 정적 번역 사전 (en/ko)
├─ build/                  # 빌드 스크립트 (사이트맵 생성 등)
├─ docs/                   # 기획·구조·운영·감사·로드맵 문서
├─ header.html / footer.html  # 모든 페이지가 fetch 로 불러오는 공통 조각
├─ _redirects              # Cloudflare 301 규칙 (레거시 URL → 신규 URL)
├─ robots.txt / sitemap.xml / ads.txt / rss.xml / sw.js / site.webmanifest
└─ wrangler.jsonc          # Cloudflare 배포 설정
```

## 3. 자주 쓰는 명령

```bash
npm start            # 로컬 미리보기 (npx serve -p 3000)
npm run sitemap      # sitemap.xml 재생성 (파일 시스템 + git 날짜 기준)
npm run check        # 내부 링크·이미지 경로 검사
```

## 4. 새 도구 추가 5단계

1. `framework/tool-template.html` 복사 → `tools/catXX-name/tool-slug/index.html`
2. `<title>`, `meta description`, `canonical`, OG/Twitter, JSON-LD 4종을 새 URL로 수정
3. 카드 등록: 홈(`index.html`)의 해당 카테고리 그리드 + `category/catXX/index.html`
4. `npm run sitemap` 실행 (자동 포함됨)
5. `npm run check` → 로컬 확인 → 커밋

## 5. 배포 규칙

- **배포·발행은 대표 승인 후에만** 수행합니다.
- 상세 절차와 롤백 방법: [`docs/OPERATIONS.md`](docs/OPERATIONS.md)
- 현재 진단 결과와 개선 우선순위: [`docs/AUDIT-2026-11-29.md`](docs/AUDIT-2026-11-29.md)

## 6. 문서

| 문서 | 내용 |
|---|---|
| [docs/PROJECT.md](docs/PROJECT.md) | 서비스 정의·정보구조·페이지 인벤토리 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 기술 구조·스크립트 역할·알려진 부채 |
| [docs/OPERATIONS.md](docs/OPERATIONS.md) | 배포·도메인·검색엔진·수익화 운영 |
| [docs/AUDIT-2026-11-29.md](docs/AUDIT-2026-11-29.md) | 2026-11-29 전수 진단 결과 |
| [docs/ROADMAP.md](docs/ROADMAP.md) | P0~P3 개선 로드맵 |
| [docs/VIRAL-PLAN.md](docs/VIRAL-PLAN.md) | 바이럴·유입 계획 |
| [docs/PROJECT_100_TOOLS_MASTERPLAN.md](docs/PROJECT_100_TOOLS_MASTERPLAN.md) | 최초 100개 도구 기획서(역사 자료) |

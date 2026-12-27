# ToolBox Unified Design System Specification (v3.0)

> **주축**: **Apple Human Interface Guidelines (HIG)** — 명확성(Clarity), 절제(Deference), 깊이(Depth), **사용성 및 접근성 최우선**  
> **참조 및 비교 시스템**: Google Material Design 3 (M3), Microsoft Fluent 2, IBM Carbon Design System, Atlassian Design System (ADS), Ant Design 5  
> **적용 범위**: `tesla_tool` 전체 149개 HTML 페이지 및 모든 공통 컴포넌트 (`framework/tokens.css`, `framework/core.css`, `header.html`, `footer.html`, `index.html`, `tools/**`, `category/**`, `guides/**`, `tests/**`)

---

## 1. 6대 디자인 시스템 비교 분석

| 항목 | **Apple HIG (주축)** | Material Design 3 | Microsoft Fluent 2 | IBM Carbon | Atlassian (ADS) | Ant Design 5 | **ToolBox v3.0 채택 규칙** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **기본 스페이싱 단위** | 8pt 리듬 (4pt 보조) | 4dp / 8dp | 4px (**2/6/10px 예외 포함**) | 8px mini unit (2/4px 미세) | 8px (`space.100`) | 8px (`8 × n`) | **단일 4px 베이스 / 8px 주 리듬 (2·6·10·14px 배제)** |
| **그리드 컬럼** | 유동 적응형 (Safe Area / Margins) | 4 / 8 / 12 col | 12 col (Baseline + Column) | 16 col (`2x Grid`) | Stack/Inline + 12 col | 24 col | **4 (모바일) / 8 (태블릿) / 12 (데스크톱)** |
| **컨테이너 마진/거터** | 16–20pt (모바일) / 유동 | 16dp (compact) → 24dp | 유동 | 16px (sm) / 32px (lg+) | 토큰 기반 | 16 / 24px | **모바일 16px · 태블릿 24px · 데스크톱 32px / 거터 16→24px** |
| **최소 터치 타깃** | **44 × 44 pt** | **48 × 48 dp** | 32–44px (포인터/터치) | WCAG 2.2 AA 준수 | 32 / 40 / 48px | 32 / 40px | **터치(모바일/태블릿) 44×44px 필수 · 데스크톱 포인터 36px+ (주요 버튼 44px)** |
| **본문 타이포그래피** | **17pt** (Dynamic Type 200%+) | 16sp (`body-large`) | 14px (Body) | 14–16px (Productive/Expressive) | 14px (최소 12px) | 14px / 22px (`1.571`) | **17px 본문 / 16px 보조·입력 / 15px 캡션 / 14px 법정고지 하한** |
| **반응형 브레이크포인트** | Size Classes (`compact`/`regular`) | `<600 / 600 / 840 / 1200 / 1600` | `<768` 축소 기준 | `0 / 672 / 1056 / 1312 / 1584` | 표준 뷰포트 유동 | `576 / 768 / 992 / 1200 / 1600` | **`640 / 768 / 1024 / 1280 / 1536px` (단일 5단계)** |
| **색상 대비 / 접근성** | **WCAG AA + Bold/Contrast 대응** | WCAG AA + 48dp | Semantic Tokens | **WCAG AA (4.5:1 / 3:1) + 키보드** | Semantic Tokens Light/Dark | 대비 토큰 + 키보드 | **일반 4.5:1 · 대형/UI 3:1 · 색상 단독 전달 금지 · `:focus-visible` 필수** |

### 충돌 해소 원칙
1. **스페이싱 스케일 혼합 금지**: Fluent 2의 `2px, 6px, 10px`나 Carbon의 `2px` 미세 간격, 임의의 `14px(3.5)` 패딩은 **레이아웃/컴포넌트 간격에서 전면 배제**한다. 유일한 예외는 헤어라인 보더(`1px`), 포커스 링(`2px`/`3px`)이다.
2. **가독성 우선 (한글 획 밀도 보정)**: Ant/Fluent/Atlassian의 `14px` 본문은 영문 고밀도 B2B 환경 기준이다. **Apple HIG의 `17pt`**와 **M3의 `16sp`**를 주축으로 삼아, 한글 가독성을 위해 **본문 `17px`, 절대 하한 `14px`**를 유지한다.
3. **터치 타깃**: Apple HIG **`44×44px`**를 모바일/태블릿 필수 하한으로 채택하고, 데스크톱 헤더 아이콘처럼 공간이 제약된 포인터 전용 요소는 `36×36px` 이상(`padding`으로 히트 영역 확장)을 유지한다.

---

## 2. 단일 스페이싱 스케일 (Strict 4px Base / 8px Rhythm)

모든 `padding`, `margin`, `gap`은 **아래 11개 토큰만 사용**한다. 반단계(`0.5` = 2px, `1.5` = 6px, `2.5` = 10px, `3.5` = 14px)는 사용하지 않는다.

| 토큰 | 값 (px) | 값 (rem) | Tailwind 대응 | 사용 용도 |
| :--- | :---: | :---: | :---: | :--- |
| `--tb-space-0` | `0px` | `0rem` | `0` | 리셋 |
| `--tb-space-1` | `4px` | `0.25rem` | `1` | 아이콘-라벨 미세 간격, 배지 수직 패딩 |
| `--tb-space-2` | `8px` | `0.5rem` | `2` | **기본 리듬 단위**. 칩·버튼 내부 간격, 인라인 요소 |
| `--tb-space-3` | `12px` | `0.75rem` | `3` | 컴팩트 카드/입력 패딩, 밀집 리스트 간격 |
| `--tb-space-4` | `16px` | `1rem` | `4` | 모바일 페이지 마진, 기본 카드/모달 간격, 섹션 내 그룹 |
| `--tb-space-6` | `24px` | `1.5rem` | `6` | 태블릿 페이지 마진, 그리드 거터, 카드 내부 패딩(데스크톱) |
| `--tb-space-8` | `32px` | `2rem` | `8` | 데스크톱 페이지 마진, 주요 블록 간 간격 |
| `--tb-space-10` | `40px` | `2.5rem` | `10` | 대형 섹션 구분 |
| `--tb-space-12` | `48px` | `3rem` | `12` | 페이지 헤더/섹션 상하 여백 |
| `--tb-space-16` | `64px` | `4rem` | `16` | 대형 히어로/푸터 상단 구분 |
| `--tb-space-24` | `96px` | `6rem` | `24` | 플로팅 독 하단 안전 여백 (`footer pb-28` → `96px+`) |

---

## 3. 타이포그래피 스케일 (Apple HIG 주축 · 4px 행간 리듬)

모든 글꼴은 `--font-display` (`Plus Jakarta Sans`, `Pretendard`, `Noto Sans KR`, 시스템 UI)를 사용한다.

| 역할 / 토큰 | 크기 | 행간 (px / 배율) | 굵기 | 용도 |
| :--- | :---: | :---: | :---: | :--- |
| `--tb-fs-display` | `clamp(2rem, 4vw, 2.5rem)` (`32–40px`) | `1.2` | `800` | 포털 히어로 `<h1>` |
| `--tb-fs-title-1` | `28px` (`1.75rem`) | `36px` (`1.29`) | `800` | 도구·가이드 페이지 `<h1>` |
| `--tb-fs-title-2` | `24px` (`1.5rem`) | `32px` (`1.33`) | `800` | 주요 섹션 `<h2>` |
| `--tb-fs-title-3` | `20px` (`1.25rem`) | `28px` (`1.40`) | `700` | 카드·하위 섹션 `<h3>` |
| `--tb-fs-body` | **`17px`** (`1.0625rem`) | **`28px`** (`1.65`) | `400` | 본문, 문단, 카드 설명 |
| `--tb-fs-sub` | **`16px`** (`1rem`) | **`24px`** (`1.50`) | `500–600` | 보조 본문, 버튼, 목록, `<input>`/`<select>`/`<textarea>` (iOS 확대 방지) |
| `--tb-fs-cap` | **`15px`** (`0.9375rem`) | **`22px`** (`1.47`) | `500–700` | 캡션, 배지, 표 머리글, 칩 |
| `--tb-fs-legal` | **`14px`** (`0.875rem`) | **`20px`** (`1.43`) | `400` | 법정 고지, 면책 (절대 하한 — 14px 미만 금지) |

---

## 4. 반응형 그리드 & 3계층 컨테이너

### 브레이크포인트 (단일 5단계)
- **Compact (`< 640px`)**: 4컬럼, 좌우 마진 `16px`, 거터 `16px`
- **sm (`640px–767px`)**: 8컬럼, 좌우 마진 `24px`, 거터 `16px`
- **md (`768px–1023px`)**: 8컬럼, 좌우 마진 `24px`, 거터 `24px`
- **lg (`1024px–1279px`)**: 12컬럼, 좌우 마진 `32px`, 거터 `24px`
- **xl (`≥ 1280px`)**: 12컬럼, 좌우 마진 `32px`, 거터 `24px`
- **2xl (`≥ 1536px`)**: 12컬럼, 좌우 마진 `32px`, 거터 `24px`

### 3계층 컨테이너 (8px 배수 통일)
| 계층 | 토큰 | 최대 너비 | 적용 대상 |
| :--- | :--- | :---: | :--- |
| **Tier 1 · Portal** | `--tb-container-portal` | **`1200px`** | `header.html`, `footer.html`, `index.html`, `category/*`, `sitemap.html` |
| **Tier 2 · Tool** | `--tb-container-tool` | **`880px`** | 모든 도구 워크스페이스 (`tools/*`) |
| **Tier 3 · Guide** | `--tb-container-guide` | **`720px`** | 읽기 전용 문서·가이드 (`guides/*`, `about`, `privacy`, `terms`, `faq`, `contact`) |

---

## 5. 모서리 반경 (Radius — 4역할 + Pill)

| 토큰 | 값 | Tailwind 대응 | 용도 |
| :--- | :---: | :---: | :--- |
| `--tb-radius-sm` | `8px` | `rounded-lg` | `<kbd>`, 인라인 태그, 작은 메뉴 아이템 |
| `--tb-radius-md` | `12px` | `rounded-xl` | 버튼, 입력 필드, 드롭다운 항목, 썸네일 |
| `--tb-radius-lg` | `16px` | `rounded-2xl` | 카드, 패널, 모달, 드롭다운 메뉴 |
| `--tb-radius-xl` | `24px` | `rounded-3xl` | 히어로 쇼케이스 배너 (예외적 대형 프레임) |
| `--tb-radius-pill` | `9999px` | `rounded-full` | 칩, 배지, 플로팅 독, 원형 아이콘 버튼 |

---

## 6. 사용성 & 접근성 체크리스트 (WCAG 2.2 AA + Apple HIG)

- [x] **라이트 우선, 다크 완벽 지원**: 기본 `light`, `html.dark` 토글 시 모든 표면·테두리·텍스트 토큰 일괄 전환.
- [x] **명도 대비**: 일반 텍스트 `≥ 4.5:1`, 대형 텍스트(24px+ / 19px+ bold) 및 UI 경계 `≥ 3:1`.
- [x] **키보드 포커스**: 모든 인터랙티브 요소에 `:focus-visible` 링 (`2px solid var(--tb-accent); outline-offset: 2px;`) 보장.
- [x] **터치 타깃**: 모바일/태블릿(`< 1024px`) 모든 버튼·링크·탭 `min-height: 44px` (`min-width: 44px` for icon-only).
- [x] **모션 절제**: `@media (prefers-reduced-motion: reduce)`에서 애니메이션·트랜지션 최소화.
- [x] **색상 단독 전달 금지**: 오류·성공·상태는 반드시 아이콘 또는 텍스트 라벨과 병행.
- [x] **한글 조판**: `word-break: keep-all; overflow-wrap: break-word;` 전역 적용.
- [x] **iOS 자동 확대 방지**: `<input>`, `<select>`, `<textarea>` 최소 `16px`.

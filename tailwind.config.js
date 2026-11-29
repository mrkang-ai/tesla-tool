/**
 * Tailwind 정적 빌드 설정 (CDN 대체)
 *
 * 왜 CSS 변수를 쓰나:
 *   ToolBox 는 페이지마다 `primary` 색이 다르다(기본 하늘색 / 캐럿 주황 / 룰렛 보라).
 *   정적 CSS 한 장으로 158페이지를 덮으려면 색은 변수로 두고, 페이지에서 값만 덮어써야 한다.
 *   `rgb(var(--c-primary) / <alpha-value>)` 형태라 `bg-primary/10` 같은 투명도 표기도 그대로 동작한다.
 *
 * 페이지별 값 지정:
 *   :root 기본값(하늘색)은 build/tailwind.entry.css 에 있고,
 *   예외 페이지는 <html style="--c-primary: 249 115 22"> 처럼 덮어쓴다.
 */
module.exports = {
  darkMode: "class",
  content: [
    "./*.html",
    "./category/**/*.html",
    "./tools/**/*.html",
    "./tests/**/*.html",
    "./guides/**/*.html",
    "./framework/**/*.js",
    "./scripts/**/*.js",
    "./tools/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--c-primary) / <alpha-value>)",
        "primary-hover": "rgb(var(--c-primary-hover) / <alpha-value>)",
        "background-light": "var(--c-bg-light)",
        "background-dark": "var(--c-bg-dark)",
        "text-main": "var(--c-text-main)",
        "text-muted": "var(--c-text-muted)",
        "card-bg-light": "var(--c-card-light)",
        "card-bg-dark": "var(--c-card-dark)",
        "accent-light": "var(--c-accent-light)",
        "accent-dark": "var(--c-accent-dark)",
      },
      fontFamily: {
        display: ["Plus Jakarta Sans", "sans-serif"],
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/typography"),
    require("@tailwindcss/container-queries"),
  ],
};

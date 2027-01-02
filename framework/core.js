/**
 * ToolBox Universal Core Framework (framework/core.js)
 * High-reliability Header/Footer Smart Mounter, Safe Dropdown Engine, Theme & Sound Sync,
 * Global Floating Quick Nav Dock (Home/Menu/Top), and Tool Screen Related Tools Switcher.
 */
(function() {
    'use strict';
    // 아이콘 헬퍼: Material Symbols 이름을 받아 인라인 span 으로 반환
    function ico(name, extraClass) {
        var cls = 'material-symbols-outlined ' + (extraClass || 'mi-lg');
        return '<span class="' + cls + '" aria-hidden="true">' + (name || 'construction') + '</span>';
    }

    // Canonical Host Redirect: Ensures users landing on *.pages.dev are seamlessly redirected to official domain
    if (typeof window !== 'undefined' && window.location && window.location.hostname === 'tesla-tool.pages.dev') {
        window.location.replace('https://toolbox100.com' + window.location.pathname + window.location.search + window.location.hash);
        return;
    }

    // 0. Suppress benign third-party production warnings (e.g. Tailwind CDN)
    if (typeof console !== 'undefined' && console.warn) {
        const _origWarn = console.warn;
        console.warn = function(...args) {
            if (args[0] && typeof args[0] === 'string' && (
                args[0].includes('cdn.tailwindcss.com should not be used in production') ||
                args[0].includes('should not be used in production')
            )) {
                return;
            }
            _origWarn.apply(console, args);
        };
    }

    // 0b. Global Procedural SoundFX Engine (Web Audio API - 0 external files)
    let audioCtx = null;
    let isSoundEnabled = localStorage.getItem('sound_enabled') === 'true';

    function getAudioContext() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) audioCtx = new AudioContext();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    // 0c. Global Language Helper
    function getActiveLang() {
        return (window.getLanguage && window.getLanguage()) ||
               (new URLSearchParams(window.location.search).get('lang')) ||
               localStorage.getItem('language') || 'ko';
    }

    const SoundFX = {
        isEnabled() { return isSoundEnabled; },
        toggle() {
            isSoundEnabled = !isSoundEnabled;
            localStorage.setItem('sound_enabled', isSoundEnabled ? 'true' : 'false');
            this.updateUI();
            if (isSoundEnabled) {
                getAudioContext();
                this.playPop();
            }
            return isSoundEnabled;
        },
        setEnabled(val) {
            isSoundEnabled = !!val;
            localStorage.setItem('sound_enabled', isSoundEnabled ? 'true' : 'false');
            this.updateUI();
        },
        updateUI() {
            const lang = getActiveLang();
            const soundOn = lang === 'en' ? 'Sound Enabled' : '사운드 켜짐';
            const soundOff = lang === 'en' ? 'Sound Muted' : '사운드 꺼짐';
            document.querySelectorAll('.sound-toggle-btn').forEach(btn => {
                const icon = btn.querySelector('.material-symbols-outlined') || btn.querySelector('span');
                if (icon) icon.textContent = isSoundEnabled ? 'volume_up' : 'volume_off';
                btn.setAttribute('aria-label', isSoundEnabled ? soundOn : soundOff);
                if (isSoundEnabled) {
                    btn.classList.add('text-primary');
                    btn.classList.remove('text-text-muted', 'dark:text-slate-400');
                } else {
                    btn.classList.remove('text-primary');
                    btn.classList.add('text-text-muted', 'dark:text-slate-400');
                }
            });
        },
        playPop() {
            if (!isSoundEnabled) return;
            const ctx = getAudioContext();
            if (!ctx) return;
            try {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                const now = ctx.currentTime;
                osc.frequency.setValueAtTime(320, now);
                osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.08);
            } catch(e) {}
        },
        playClick() {
            if (!isSoundEnabled) return;
            const ctx = getAudioContext();
            if (!ctx) return;
            try {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                const now = ctx.currentTime;
                osc.frequency.setValueAtTime(140, now);
                osc.frequency.exponentialRampToValueAtTime(40, now + 0.04);
                gain.gain.setValueAtTime(0.25, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.05);
            } catch(e) {}
        },
        playTick() {
            if (!isSoundEnabled) return;
            const ctx = getAudioContext();
            if (!ctx) return;
            try {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                const now = ctx.currentTime;
                osc.frequency.setValueAtTime(950, now);
                osc.frequency.exponentialRampToValueAtTime(400, now + 0.025);
                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.03);
            } catch(e) {}
        },
        playWin() {
            if (!isSoundEnabled) return;
            const ctx = getAudioContext();
            if (!ctx) return;
            try {
                const notes = [523.25, 659.25, 783.99, 1046.50];
                const now = ctx.currentTime;
                notes.forEach((freq, idx) => {
                    const startTime = now + idx * 0.09;
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, startTime);
                    gain.gain.setValueAtTime(0.25, startTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(startTime);
                    osc.stop(startTime + 0.36);
                });
            } catch(e) {}
        },
        play(type) {
            if (type === 'click') return this.playClick();
            if (type === 'pop') return this.playPop();
            if (type === 'tick') return this.playTick();
            if (type === 'win') return this.playWin();
            this.playClick();
        }
    };
    window.SoundFX = SoundFX;


    // 1. Determine site root path safely
    function getRootPrefix() {
        const path = window.location.pathname;
        const depth = (path.match(/\//g) || []).length - 1;
        if (depth <= 0) return './';
        let prefix = '';
        for (let i = 0; i < depth; i++) {
            prefix += '../';
        }
        return prefix;
    }

    const rootPrefix = getRootPrefix();

    // 1b. Load Platform Shell v2 tokens & Audio v2 once per page
    (function loadPlatformAssets() {
        if (!document.querySelector('link[href*="/framework/tokens.css"]')) {
            const lk = document.createElement('link');
            lk.rel = 'stylesheet';
            lk.href = '/framework/tokens.css?v=3';
            document.head.appendChild(lk);
        }
        if (!document.querySelector('script[src*="/framework/audio.js"]')) {
            const sc = document.createElement('script');
            sc.src = '/framework/audio.js?v=4';
            sc.defer = true;
            document.head.appendChild(sc);
        }
        if (!document.querySelector('script[src*="/framework/retention.js"]')) {
            const rc = document.createElement('script');
            rc.src = '/framework/retention.js?v=2';
            rc.defer = true;
            document.head.appendChild(rc);
        }
    })();

    // 2. Theme Engine (Light-first default, full Dark support)
    const ThemeEngine = {
        init() {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'dark') {
                document.documentElement.classList.add('dark');
                document.documentElement.classList.remove('light');
            } else {
                document.documentElement.classList.remove('dark');
                document.documentElement.classList.add('light');
            }
            this.syncShellAttr();
            this.updateIcons();
        },
        syncShellAttr() {
            const isDark = document.documentElement.classList.contains('dark');
            if (isDark) {
                document.documentElement.setAttribute('data-shell', 'dark');
            } else {
                document.documentElement.removeAttribute('data-shell');
            }
        },
        toggle() {
            const isDark = document.documentElement.classList.toggle('dark');
            document.documentElement.classList.toggle('light', !isDark);
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            this.syncShellAttr();
            this.updateIcons();
            if (window.ToolBoxAudio) window.ToolBoxAudio.play('click');
            else if (window.SoundFX) window.SoundFX.play('click');
        },
        updateIcons() {
            const isDark = document.documentElement.classList.contains('dark');
            const glyph = isDark ? 'light_mode' : 'dark_mode';
            document.querySelectorAll('.theme-toggle-icon').forEach(icon => {
                // header.html: <span class="theme-toggle-icon"><span class="mi">dark_mode</span></span>
                //  → 안쪽 .mi 글리프만 바꾼다. 바깥 스팬에 textContent 를 넣으면 .mi 래퍼가
                //    사라져 아이콘 폰트가 풀리고 'dark_mode' 라는 글자가 36px 버튼 밖으로
                //    삐져나와 옆 버튼(복사)을 가린다. (2026-12-21 실측)
                //  인라인 폴백 헤더는 스팬 자체에 material-symbols-outlined 가 붙어 있어
                //  (mi === icon) 기존처럼 textContent 를 쓴다.
                const mi = icon.querySelector('.mi, .material-symbols-outlined');
                if (mi && mi !== icon) {
                    mi.textContent = glyph;
                } else {
                    icon.textContent = glyph;
                }
            });
        }
    };

    window.ToolboxTheme = ThemeEngine;

    // 3. Robust HTML Loader with Anti-404 Guard & Built-in In-memory Fallback
    const INLINE_FALLBACKS = {
        'header.html': `
<header class="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky top-0 z-50 transition-colors w-full">
    <div class="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-2.5">
        <div class="flex items-center gap-6 lg:gap-8">
            <a href="/" class="flex items-center gap-2.5 text-slate-900 dark:text-white cursor-pointer group select-none">
                <div class="w-8 h-8 flex items-center justify-center bg-primary rounded-xl text-white shadow-md shadow-sky-200 dark:shadow-none group-hover:scale-105 transition-transform">
                    <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                </div>
                <div class="flex flex-col">
                    <span class="text-base font-extrabold leading-none tracking-tight">ToolBox</span>
                    <span class="text-sm font-bold text-primary leading-none mt-0.5 tracking-wider">100+ UTILS</span>
                </div>
            </a>
            <nav class="hidden md:flex items-center gap-2 text-sm font-semibold">
                <a href="/" class="px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-primary transition-colors" data-lang-ko="홈" data-lang-en="Home">홈</a>
                <a href="/#tools-100" class="px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-primary transition-colors" data-lang-ko="100대 도구모음" data-lang-en="100 Tools">100대 도구모음</a>
            </nav>
        </div>
        <div class="flex items-center gap-2">
            <button type="button" class="sound-toggle-btn p-2 rounded-xl text-text-muted dark:text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Sound FX">
                <span class="material-symbols-outlined text-[20px]">volume_up</span>
            </button>
            <button type="button" class="theme-toggle-btn p-2 rounded-xl text-text-muted dark:text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Theme">
                <span class="theme-toggle-icon material-symbols-outlined" aria-hidden="true">dark_mode</span>
            </button>
        </div>
    </div>
</header>`,
        'footer.html': `
<footer class="border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 py-8 text-center text-sm text-slate-500 dark:text-slate-400 mt-auto">
    <div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>© 2026 ToolBox. All rights reserved. 100+ Productivity Web Apps.</div>
        <div class="flex items-center gap-4">
            <a href="/privacy.html" class="hover:underline" data-lang-ko="개인정보처리방침" data-lang-en="Privacy Policy">개인정보처리방침</a>
            <a href="/terms.html" class="hover:underline" data-lang-ko="이용약관" data-lang-en="Terms of Service">이용약관</a>
            <a href="/sitemap.html" class="hover:underline" data-lang-ko="사이트맵" data-lang-en="Sitemap">사이트맵</a>
            <a href="/" class="hover:underline font-bold text-primary" data-lang-ko="홈으로" data-lang-en="Home">홈으로</a>
        </div>
    </div>
</footer>`
    };

    function isInvalidPartialHtml(html) {
        if (!html || typeof html !== 'string' || !html.trim()) return true;
        const lower = html.toLowerCase();
        // Check for 404 page hallmarks
        if (lower.includes('페이지를 찾을 수 없습니다') || lower.includes('page not found') || lower.includes('요청하신 페이지를 찾을 수 없습니다')) {
            return true;
        }
        if (/<h1[^>]*>404<\/h1>/i.test(html)) {
            return true;
        }
        // Partials must NOT be complete HTML documents (like 404.html)
        if (html.trim().toLowerCase().startsWith('<!doctype') || html.includes('<html') || html.includes('<body')) {
            return true;
        }
        return false;
    }

    // --- 4-Zone Shell Sync: 페이지 바탕 밝기를 재서 헤더/푸터 톤을 결정 ---
    function _parseRgb(str) {
        if (!str) return null;
        const m = String(str).match(/rgba?\(([^)]+)\)/i);
        if (!m) return null;
        const p = m[1].split(',').map(v => parseFloat(v));
        if (p.length < 3) return null;
        const alpha = p.length > 3 ? p[3] : 1;
        if (alpha === 0) return null; // 투명 배경은 상속 대상
        return { r: p[0], g: p[1], b: p[2] };
    }

    function _bodyGroundColor() {
        let node = document.body;
        while (node) {
            const c = _parseRgb(getComputedStyle(node).backgroundColor);
            if (c) return c;
            node = node.parentElement;
        }
        return null;
    }

    function syncShellLuminance() {
        try {
            const root = document.documentElement;
            const ground = _bodyGroundColor();
            let dark;
            if (!ground) {
                dark = root.classList.contains('dark') || !!root.dataset.theme && root.dataset.theme === 'dark';
            } else {
                const lum = 0.2126 * ground.r + 0.7152 * ground.g + 0.0722 * ground.b;
                dark = lum < 132; // sRGB 상대휘도 임계값: 어두운 바탕 판정
            }
            const next = dark ? 'dark' : 'light';
            if (root.dataset.shell !== next) root.dataset.shell = next;
            return next;
        } catch (e) {
            return null;
        }
    }

    function watchShellLuminance() {
        syncShellLuminance();
        let queued = false;
        const requeue = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => {
                queued = false;
                syncShellLuminance();
            });
        };
        try {
            const mo = new MutationObserver(requeue);
            mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
            if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
            setTimeout(requeue, 300);
            setTimeout(requeue, 1200);
        } catch (e) { /* noop */ }
    }

    async function fetchAndMount(url, candidateIds, callback) {
        let targetEl = null;
        for (const id of candidateIds) {
            const el = document.getElementById(id);
            if (el) {
                targetEl = el;
                break;
            }
        }
        if (!targetEl || targetEl.getAttribute('data-mounted') === 'true') return;
        targetEl.setAttribute('data-mounted', 'true');

        const cleanUrl = url.replace(/^\//, '');
        const noExtUrl = cleanUrl.replace(/\.html$/, '');

        // Candidate endpoints to attempt in order of priority:
        // 1. Root with extension (/header.html, /footer.html)
        // 2. Relative fallback (../../../header.html)
        // 3. Extensionless path (/header, /footer) for Pretty URLs
        const endpoints = [];
        endpoints.push('/' + cleanUrl);
        endpoints.push(rootPrefix + cleanUrl);
        if (noExtUrl !== cleanUrl) {
            endpoints.push('/' + noExtUrl);
            endpoints.push(rootPrefix + noExtUrl);
        }

        let mountedHtml = null;

        for (const ep of endpoints) {
            try {
                const res = await fetch(ep + '?v=456', { cache: 'no-cache' });
                if (!res.ok) continue;
                const text = await res.text();
                if (!isInvalidPartialHtml(text)) {
                    mountedHtml = text;
                    break;
                }
            } catch (e) {
                // Endpoint fetch failed, proceed to next candidate
            }
        }

        if (mountedHtml) {
            targetEl.innerHTML = mountedHtml;
        } else {
            // Apply safe inline fallback (prevents ANY 404 injection or broken layout)
            const fallbackKey = cleanUrl.endsWith('.html') ? cleanUrl : cleanUrl + '.html';
            if (INLINE_FALLBACKS[fallbackKey]) {
                targetEl.innerHTML = INLINE_FALLBACKS[fallbackKey];
            }
        }

        // --- 4-Zone Shell Sync: 헤더 · 푸터를 현재 페이지 바탕색에 맞춘다 ---
        try {
            const shellNode = targetEl.querySelector('header') || targetEl.querySelector('footer');
            if (shellNode) {
                shellNode.classList.add(shellNode.tagName.toLowerCase() === 'header' ? 'site-header' : 'site-footer');
                syncShellLuminance();
            }
        } catch (shellErr) {
            console.warn('[ToolBox Framework] Shell sync skipped:', shellErr);
        }

        if (callback) {
            try {
                callback(targetEl);
            } catch (cbErr) {
                console.warn('[ToolBox Framework] Callback error after mount:', cbErr);
            }
        }
    }

    // 4. Dropdown & Navigation Safe Controller
    function setupNavDropdowns(headerEl) {
        if (!headerEl) return;

        const dropdowns = headerEl.querySelectorAll('.dropdown, .nav-dropdown, .fw-dropdown');
        dropdowns.forEach(dropdown => {
            const btn = dropdown.querySelector('.dropbtn, [data-toggle="dropdown"]');
            const menu = dropdown.querySelector('.dropdown-content, .fw-dropdown-menu');

            if (!btn || !menu) return;

            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = menu.classList.contains('show') || menu.classList.contains('is-active');
                
                document.querySelectorAll('.dropdown-content.show, .fw-dropdown-menu.is-active').forEach(openMenu => {
                    openMenu.classList.remove('show', 'is-active');
                });

                if (!isOpen) {
                    menu.classList.add('show', 'is-active');
                }
            });

            menu.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    menu.classList.remove('show', 'is-active');
                });
            });

            const closeBtn = menu.querySelector('.dropdown-close-btn');
            if (closeBtn) {
                closeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    menu.classList.remove('show', 'is-active');
                });
            }
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown, .nav-dropdown, .fw-dropdown')) {
                document.querySelectorAll('.dropdown-content.show, .fw-dropdown-menu.is-active').forEach(openMenu => {
                    openMenu.classList.remove('show', 'is-active');
                });
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.dropdown-content.show, .fw-dropdown-menu.is-active').forEach(openMenu => {
                    openMenu.classList.remove('show', 'is-active');
                });
            }
        });
    }

    
    // 5b. Mega Menu Tabs Controller
    function setupMegaMenuTabs(headerEl) {
        const root = headerEl || document;
        const tabs = root.querySelectorAll('.mega-menu-tab');
        const panels = root.querySelectorAll('.mega-menu-panel');
        if (!tabs.length || !panels.length) return;

        const switchTab = (targetTab) => {
            tabs.forEach(t => {
                t.classList.remove('active', 'bg-sky-50', 'dark:bg-sky-950/40', 'text-primary', 'font-bold');
                t.classList.add('text-slate-600', 'dark:text-slate-400');
            });
            targetTab.classList.add('active', 'bg-sky-50', 'dark:bg-sky-950/40', 'text-primary', 'font-bold');
            targetTab.classList.remove('text-slate-600', 'dark:text-slate-400');

            const targetId = targetTab.dataset.target;
            panels.forEach(p => {
                if (p.id === targetId) {
                    p.classList.remove('hidden');
                } else {
                    p.classList.add('hidden');
                }
            });
        };

        tabs.forEach(tab => {
            tab.addEventListener('mouseenter', () => switchTab(tab));
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                switchTab(tab);
            });
        });
    }
    window.setupMegaMenuTabs = setupMegaMenuTabs;

    // 5. Mobile Menu Controller
    function setupMobileMenu(headerEl) {
        if (!headerEl) return;
        const toggleBtn = headerEl.querySelector('#mobile-menu-button, .mobile-menu-toggle');
        const mobileMenu = headerEl.querySelector('#mobile-menu, .mobile-menu-drawer');
        if (toggleBtn && mobileMenu) {
            toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                mobileMenu.classList.toggle('hidden');
            });
            document.addEventListener('click', (e) => {
                if (!e.target.closest('#mobile-menu, #mobile-menu-button, .mobile-menu-drawer, .mobile-menu-toggle')) {
                    mobileMenu.classList.add('hidden');
                }
            });
        }
    }

    // 6. Header Action Buttons (Share, Copy, Sound, Theme)
    function setupHeaderActions(headerEl) {
        if (!headerEl) return;

        const copyBtn = headerEl.querySelector('#copy-link-btn, .action-copy-link');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                const lang = getActiveLang();
                const copySuccess = lang === 'en' ? 'Page URL copied to clipboard!' : '현재 페이지 URL이 클립보드에 복사되었습니다.';
                const copyPrompt = lang === 'en' ? 'Copy the URL below:' : '아래 URL을 복사하세요:';
                navigator.clipboard.writeText(window.location.href)
                    .then(() => alert(copySuccess))
                    .catch(() => prompt(copyPrompt, window.location.href));
            });
        }

        headerEl.querySelectorAll('.theme-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => ThemeEngine.toggle());
        });

        headerEl.querySelectorAll('.sound-toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (window.ToolBoxAudio && typeof window.ToolBoxAudio.toggleMixer === 'function') {
                    window.ToolBoxAudio.toggleMixer(btn);
                } else if (window.SoundFX) {
                    window.SoundFX.toggle();
                }
            });
        });

        const feedbackBtns = headerEl.querySelectorAll('#header-feedback-btn, #mobile-feedback-btn, .open-feedback-btn');
        feedbackBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.ToolBoxFeedback) window.ToolBoxFeedback.openModal();
            });
        });

        ThemeEngine.updateIcons();
    }

    // ===================================================================
    // 7. Global Floating Quick Nav Dock (Home / 10 Hubs Launcher / Scroll Top)
    // ===================================================================
    const CATEGORIES_DATA = [
        { id: 'cat01', slug: 'cat01-work', icon: 'work', name_ko: 'K-직장인 생존 키트', name_en: 'K-Workplace Survival Kit', count: 10 },
        { id: 'cat02', slug: 'cat02-public', icon: 'account_balance', name_ko: '공직 & 행정 생존기', name_en: 'Public & Civil Service', count: 10 },
        { id: 'cat03', slug: 'cat03-campus', icon: 'school', name_ko: '캠퍼스 & Z/알파 세대', name_en: 'Campus & Gen Z Life Hacks', count: 10 },
        { id: 'cat04', slug: 'cat04-military', icon: 'military_tech', name_ko: '밀리터리 & 국방 생존기', name_en: 'Military & Defense', count: 10 },
        { id: 'cat05', slug: 'cat05-sns', icon: 'smartphone', name_ko: 'SNS & 인플루언서 랩', name_en: 'Social Media & Creator Lab', count: 10 },
        { id: 'cat06', slug: 'cat06-tech', icon: 'smart_toy', name_ko: 'AI & 미래 테크 샌드박스', name_en: 'AI & Future Tech Sandbox', count: 10 },
        { id: 'cat07', slug: 'cat07-mind', icon: 'auto_awesome', name_ko: '심리 & 멘탈 & 운명', name_en: 'Psychology & Mental Care', count: 10 },
        { id: 'cat08', slug: 'cat08-sf', icon: 'rocket_launch', name_ko: '기상천외 SF & 우주', name_en: 'Outrageous SF & Space', count: 10 },
        { id: 'cat09', slug: 'cat09-life', icon: 'construction', name_ko: '초경량 실전 일상 유틸', name_en: 'Essential Daily Utilities', count: 10 },
        { id: 'cat10', slug: 'cat10-toy', icon: 'sports_esports', name_ko: '킬링타임 & 감각 토이', name_en: 'Dopamine & Arcade Toys', count: 10 }
    ];

    function getCategoryName(c, lang) {
        if (!c) return '';
        if (lang === 'en') return c.name_en || c.name || '';
        return c.name_ko || c.name || '';
    }

    function setupGlobalFloatingDock() {
        if (document.getElementById('fw-floating-dock')) return;

        // 7a. Floating Dock HTML
        const dockEl = document.createElement('div');
        dockEl.id = 'fw-floating-dock';
        dockEl.className = 'fw-floating-dock';

        // 7b. Quick Launcher Popover HTML
        const popoverEl = document.createElement('div');
        popoverEl.id = 'fw-quick-launcher-popover';
        popoverEl.className = 'fw-quick-launcher-popover';

        function attachDockEvents() {
            const topBtn = document.getElementById('fw-dock-top-btn');
            if (topBtn) {
                topBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            const feedbackBtn = document.getElementById('fw-dock-feedback-btn');
            if (feedbackBtn) {
                feedbackBtn.onclick = (e) => {
                    e.preventDefault();
                    if (window.ToolBoxFeedback) window.ToolBoxFeedback.openModal();
                };
            }

            const menuBtn = document.getElementById('fw-dock-menu-btn');
            if (menuBtn) {
                menuBtn.onclick = (e) => {
                    e.stopPropagation();
                    const isOpen = popoverEl.classList.contains('is-open');
                    if (isOpen) {
                        popoverEl.classList.remove('is-open');
                        menuBtn.classList.remove('is-active');
                    } else {
                        popoverEl.classList.add('is-open');
                        menuBtn.classList.add('is-active');
                    }
                };
            }

            const popoverClose = document.getElementById('fw-popover-close');
            if (popoverClose) {
                popoverClose.onclick = () => {
                    popoverEl.classList.remove('is-open');
                    if (menuBtn) menuBtn.classList.remove('is-active');
                };
            }
        }

        function renderDockContent(lang) {
            lang = lang || getActiveLang();
            const homeLabel = lang === 'en' ? 'Home' : '홈';
            const menuLabel = lang === 'en' ? 'Menu' : '메뉴';
            const suggestLabel = lang === 'en' ? 'Suggest' : '건의';
            const topLabel = lang === 'en' ? 'Top' : '맨위로';
            const homeTitle = lang === 'en' ? 'Go to Main Home' : '메인 홈으로 이동';
            const menuTitle = lang === 'en' ? '10 Themed Hubs & Quick Menu' : '10대 테마 및 퀵 메뉴';
            const suggestTitle = lang === 'en' ? 'Suggest a New Tool' : '새 도구 건의하기';
            const topTitle = lang === 'en' ? 'Scroll to Top' : '맨 위로 스크롤';
            const popoverTitle = lang === 'en' ? '10 Themed Tool Hubs' : '10대 테마 도구 허브 바로가기';
            const countLabel = lang === 'en' ? '10 Tools' : '10개 도구';
            const all100Label = lang === 'en' ? 'View All 100 Tools' : '전체 100대 도구 보기';
            const gamesLabel = lang === 'en' ? 'Games' : '게임';
            const classicLabel = lang === 'en' ? 'Classic' : '클래식';

            dockEl.innerHTML = `
                <a href="/" class="fw-dock-btn" title="${homeTitle}">
                    <span class="material-symbols-outlined mi">home</span>
                    <span class="dock-label">${homeLabel}</span>
                </a>
                <div class="fw-dock-divider"></div>
                <button type="button" id="fw-dock-menu-btn" class="fw-dock-btn" title="${menuTitle}">
                    <span class="material-symbols-outlined mi">target</span>
                    <span class="dock-label">${menuLabel}</span>
                </button>
                <div class="fw-dock-divider"></div>
                <button type="button" id="fw-dock-feedback-btn" class="fw-dock-btn text-amber-500 hover:text-amber-400" title="${suggestTitle}">
                    <span class="material-symbols-outlined mi">lightbulb</span>
                    <span class="dock-label">${suggestLabel}</span>
                </button>
                <div class="fw-dock-divider"></div>
                <button type="button" id="fw-dock-top-btn" class="fw-dock-btn" title="${topTitle}">
                    <span>⬆</span>
                    <span class="dock-label">${topLabel}</span>
                </button>
            `;

            const catItemsHtml = CATEGORIES_DATA.map(c => `
                <a href="/category/${c.slug}/" class="flex items-center gap-2.5 p-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors group">
                    <span class="text-base p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">${ico(c.icon)}</span>
                    <div class="overflow-hidden">
                        <div class="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary truncate">${getCategoryName(c, lang)}</div>
                        <div class="text-sm text-slate-400 font-mono">${countLabel}</div>
                    </div>
                </a>
            `).join('');

            popoverEl.innerHTML = `
                <div class="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200/80 dark:border-slate-800">
                    <div class="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                        <span class="material-symbols-outlined mi">target</span> <span>${popoverTitle}</span>
                    </div>
                    <button type="button" id="fw-popover-close" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm p-1 rounded-lg"><span class="material-symbols-outlined mi">close</span></button>
                </div>
                <div class="grid grid-cols-2 gap-1.5 mb-3">
                    ${catItemsHtml}
                </div>
                <div class="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm">
                    <a href="/#tools-100" class="text-primary font-bold hover:underline">${all100Label}</a>
                    <div class="flex items-center gap-2">
                        <a href="/#group-games" class="text-slate-500 hover:text-primary">${gamesLabel}</a>
                        <a href="/#group-classic" class="text-slate-500 hover:text-primary">${classicLabel}</a>
                    </div>
                </div>
            `;

            attachDockEvents();
        }

        renderDockContent(getActiveLang());

        document.body.appendChild(dockEl);
        document.body.appendChild(popoverEl);

        // Scroll listener for dock visibility
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const scrollY = window.scrollY || document.documentElement.scrollTop;
                    if (scrollY > 250) {
                        dockEl.classList.add('is-visible');
                    } else {
                        dockEl.classList.remove('is-visible');
                        popoverEl.classList.remove('is-open');
                        const menuBtn = document.getElementById('fw-dock-menu-btn');
                        if (menuBtn) menuBtn.classList.remove('is-active');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        });

        // Global dismiss for popover
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#fw-quick-launcher-popover') && !e.target.closest('#fw-dock-menu-btn')) {
                popoverEl.classList.remove('is-open');
                const menuBtn = document.getElementById('fw-dock-menu-btn');
                if (menuBtn) menuBtn.classList.remove('is-active');
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                popoverEl.classList.remove('is-open');
                const menuBtn = document.getElementById('fw-dock-menu-btn');
                if (menuBtn) menuBtn.classList.remove('is-active');
            }
        });

        // Listen for language changes
        window.addEventListener('languagechange', (e) => {
            renderDockContent(e.detail && e.detail.lang ? e.detail.lang : getActiveLang());
        });
    }

    // ===================================================================
    // 8. Tool Screen Related Tools Switcher (Top Strip & Side Drawer)
    // ===================================================================
    async function setupToolScreenSwitcher() {
        const path = window.location.pathname;
        if (!path.includes('/tools/')) return;

        // Parse category slug and tool slug from path
        // Pattern: /tools/{category_slug}/{tool_slug}/
        const match = path.match(/\/tools\/([^\/]+)\/([^\/]+)/);
        if (!match) return;

        const currentCatSlug = match[1];
        const currentToolSlug = match[2];

        // Find Category Meta
        let catMeta = CATEGORIES_DATA.find(c => c.slug === currentCatSlug);
        if (!catMeta) {
            if (currentCatSlug === 'games') {
                catMeta = { id: 'games', slug: 'games', icon: 'sports_esports', name_ko: '미니 게임', name_en: 'Mini Games', count: 7 };
            } else if (currentCatSlug === 'classic') {
                catMeta = { id: 'classic', slug: 'classic', icon: 'settings', name_ko: '클래식 유틸', name_en: 'Classic Tools', count: 8 };
            } else {
                catMeta = { id: currentCatSlug, slug: currentCatSlug, icon: 'construction', name_ko: currentCatSlug, name_en: currentCatSlug, count: 10 };
            }
        }

        // Create container elements once
        let stripEl = document.getElementById('fw-related-strip');
        if (!stripEl) {
            stripEl = document.createElement('div');
            stripEl.id = 'fw-related-strip';
            stripEl.className = 'fw-related-strip';
            const headerPlaceholder = document.getElementById('header-placeholder') || document.querySelector('header');
            if (headerPlaceholder && headerPlaceholder.parentNode) {
                headerPlaceholder.parentNode.insertBefore(stripEl, headerPlaceholder.nextSibling);
            }
        }

        let triggerBtn = document.getElementById('fw-floating-trigger');
        if (!triggerBtn) {
            triggerBtn = document.createElement('button');
            triggerBtn.id = 'fw-floating-trigger';
            triggerBtn.className = 'fw-floating-trigger';
            document.body.appendChild(triggerBtn);
        }

        let backdropEl = document.getElementById('fw-drawer-backdrop');
        if (!backdropEl) {
            backdropEl = document.createElement('div');
            backdropEl.id = 'fw-drawer-backdrop';
            backdropEl.className = 'fw-drawer-backdrop';
            document.body.appendChild(backdropEl);
        }

        let drawerEl = document.getElementById('fw-side-drawer');
        if (!drawerEl) {
            drawerEl = document.createElement('div');
            drawerEl.id = 'fw-side-drawer';
            drawerEl.className = 'fw-side-drawer';
            document.body.appendChild(drawerEl);
        }

        const openDrawer = () => {
            drawerEl.classList.add('is-open');
            backdropEl.classList.add('is-open');
        };

        const closeDrawer = () => {
            drawerEl.classList.remove('is-open');
            backdropEl.classList.remove('is-open');
        };

        triggerBtn.onclick = openDrawer;
        backdropEl.onclick = closeDrawer;

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeDrawer();
        });

        async function renderSwitcher(lang) {
            lang = lang || getActiveLang();

            // Fetch tools dictionary
            let toolsData = {};
            try {
                const res = await fetch(`/locales/${lang}/tools.json?v=440`);
                if (res.ok) {
                    toolsData = await res.json();
                }
            } catch (e) {
                console.warn('[ToolBox Framework] Unable to load tools.json:', e);
            }

            // Filter tools belonging to this category
            const catTools = [];
            for (const [slug, info] of Object.entries(toolsData)) {
                if (info.category === catMeta.id || (info.url && info.url.includes(currentCatSlug))) {
                    catTools.push({
                        slug,
                        name: info.name,
                        desc: info.desc,
                        badge: info.badge || '',
                        url: info.url || `/tools/${currentCatSlug}/${slug}/`
                    });
                }
            }

            if (catTools.length === 0) return;

            // Calculate prev / next tools
            const currentIdx = catTools.findIndex(t => t.slug === currentToolSlug);
            const prevTool = catTools[(currentIdx - 1 + catTools.length) % catTools.length];
            const nextTool = catTools[(currentIdx + 1) % catTools.length];

            const localizedCatName = getCategoryName(catMeta, lang);
            const countLabel = lang === 'en' ? `${catTools.length} Tools` : `${catTools.length}종`;
            const prevLabel = lang === 'en' ? 'Prev' : '이전';
            const nextLabel = lang === 'en' ? 'Next' : '다음';
            const listBtnLabel = lang === 'en' ? 'Tool List' : '도구 목록';
            const relatedTriggerLabel = lang === 'en' ? `Related (${catTools.length})` : `관련 도구 (${catTools.length})`;
            const otherThemesLabel = lang === 'en' ? 'Jump to Other Themes:' : '다른 테마로 바로가기:';
            const hubLinkLabel = lang === 'en' ? 'View Theme Hub →' : '테마 허브 보기 →';
            const homeLinkLabel = lang === 'en' ? 'Back to Home' : '메인 홈으로';

            triggerBtn.innerHTML = `
                <span class="material-symbols-outlined mi">bolt</span>
                <span>${relatedTriggerLabel}</span>
            `;

            // 8a. Top Related Tools Strip
            const chipsHtml = catTools.map((t, idx) => {
                const isCurr = t.slug === currentToolSlug;
                return `
                    <a href="${t.url}" class="fw-tool-chip ${isCurr ? 'is-current' : ''}" title="${t.name}: ${t.desc}">
                        <span>#${(idx + 1).toString().padStart(2, '0')}</span>
                        <span>${t.name}</span>
                    </a>
                `;
            }).join('');

            stripEl.innerHTML = `
                <!-- Desktop / Tablet Layout (>=640px) -->
                <div class="hidden sm:flex items-center justify-between w-full gap-2">
                    <div class="flex items-center gap-2 shrink-0">
                        <a href="/category/${catMeta.slug}/" class="text-sm font-bold flex items-center gap-1.5 text-slate-800 dark:text-white hover:text-primary transition-colors">
                            <span class="text-base">${ico(catMeta.icon)}</span>
                            <span class="hidden md:inline font-extrabold">${localizedCatName}</span>
                        </a>
                        <span class="text-xs font-mono px-1.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-primary font-bold shrink-0">${countLabel}</span>
                    </div>

                    <div class="fw-chips-scroll flex-1 mx-2">
                        ${chipsHtml}
                    </div>

                    <div class="flex items-center gap-1 shrink-0">
                        <a href="${prevTool.url}" class="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-bold transition-colors flex items-center gap-0.5" title="${prevLabel}: ${prevTool.name}">
                            <span>◀</span><span class="hidden lg:inline text-xs">${prevLabel}</span>
                        </a>
                        <a href="${nextTool.url}" class="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-bold transition-colors flex items-center gap-0.5" title="${nextLabel}: ${nextTool.name}">
                            <span class="hidden lg:inline text-xs">${nextLabel}</span><span>▶</span>
                        </a>
                        <button type="button" class="fw-open-drawer-btn ml-1 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 hover:bg-primary hover:text-white text-primary dark:text-sky-300 text-sm font-bold border border-sky-200 dark:border-sky-800 transition-colors flex items-center gap-1 cursor-pointer">
                            <span>${listBtnLabel}</span>
                        </button>
                        <button type="button" class="fw-fullscreen-btn ml-0.5 sm:ml-1 p-1 sm:px-2 sm:py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1 cursor-pointer" title="모바일 / PC 전체화면 (화면 켜짐 유지)">
                            <span class="material-symbols-outlined text-sm sm:text-base leading-none">fullscreen</span>
                            <span class="hidden sm:inline text-xs font-bold">전체화면</span>
                        </button>
                    </div>
                </div>

                <!-- Mobile Responsive Strip (<640px) -->
                <div class="flex sm:hidden items-center justify-between w-full gap-2">
                    <a href="/category/${catMeta.slug}/" class="text-sm font-bold flex items-center gap-1.5 text-slate-800 dark:text-white hover:text-primary transition-colors truncate max-w-[50%]">
                        <span class="text-base shrink-0">${ico(catMeta.icon)}</span>
                        <span class="font-extrabold truncate text-xs sm:text-sm">${localizedCatName}</span>
                        <span class="text-xs font-mono px-1.5 py-0.2 rounded-full bg-sky-100 dark:bg-sky-950 text-primary font-bold shrink-0">${countLabel}</span>
                    </a>

                    <div class="flex items-center gap-1 shrink-0">
                        <a href="${prevTool.url}" class="w-8 h-8 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold transition-colors flex items-center justify-center border border-slate-200 dark:border-slate-800" title="${prevLabel}: ${prevTool.name}">◀</a>
                        <a href="${nextTool.url}" class="w-8 h-8 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold transition-colors flex items-center justify-center border border-slate-200 dark:border-slate-800" title="${nextLabel}: ${nextTool.name}">▶</a>
                        <button type="button" class="fw-open-drawer-btn px-2.5 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 hover:bg-primary hover:text-white text-primary dark:text-sky-300 text-xs font-bold border border-sky-200 dark:border-sky-800 transition-colors flex items-center gap-1 cursor-pointer">
                            <span>도구목록</span>
                        </button>
                        <button type="button" class="fw-fullscreen-btn w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center cursor-pointer" title="전체화면">
                            <span class="material-symbols-outlined text-sm leading-none">fullscreen</span>
                        </button>
                    </div>
                </div>
            `;

            stripEl.querySelectorAll('.fw-open-drawer-btn').forEach(btn => {
                btn.onclick = openDrawer;
            });

            // Universal Fullscreen & Wake Lock Controller
            let exitPill = document.getElementById('fw-fullscreen-exit-pill');
            let fsHideTimer = null;

            const showExitPillTemporarily = () => {
                const targetPill = document.getElementById('fw-fullscreen-exit-pill');
                if (!targetPill || !targetPill.classList.contains('is-active')) return;
                targetPill.classList.remove('is-faded');
                if (fsHideTimer) clearTimeout(fsHideTimer);
                fsHideTimer = setTimeout(() => {
                    if (targetPill && targetPill.classList.contains('is-active')) {
                        targetPill.classList.add('is-faded');
                    }
                }, 3000);
            };

            const onFsActivity = () => {
                const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement || document.body.classList.contains('fw-fullscreen-mode'));
                if (isFs) {
                    showExitPillTemporarily();
                }
            };

            if (!window._fwFsEventsBound) {
                window._fwFsEventsBound = true;
                ['mousemove', 'touchstart', 'scroll'].forEach(evt => {
                    window.addEventListener(evt, onFsActivity, { passive: true });
                });
            }

            if (!exitPill) {
                exitPill = document.createElement('button');
                exitPill.id = 'fw-fullscreen-exit-pill';
                exitPill.type = 'button';
                exitPill.className = 'fw-fullscreen-exit-pill';
                exitPill.innerHTML = `
                    <span class="material-symbols-outlined text-sm">fullscreen_exit</span>
                    <span>전체화면 종료</span>
                `;
                const exitAction = (e) => {
                    if (e && e.type === 'touchend') e.preventDefault();
                    if (fsHideTimer) clearTimeout(fsHideTimer);
                    if (document.fullscreenElement || document.webkitFullscreenElement) {
                        if (document.exitFullscreen) document.exitFullscreen().catch(()=>{});
                        else if (document.webkitExitFullscreen) document.webkitExitFullscreen().catch(()=>{});
                    }
                    document.body.classList.remove('fw-fullscreen-mode');
                    exitPill.classList.remove('is-active', 'is-faded');
                    stripEl.querySelectorAll('.fw-fullscreen-btn span.material-symbols-outlined').forEach(icon => {
                        icon.textContent = 'fullscreen';
                    });
                    if (window._toolWakeLock) {
                        window._toolWakeLock.release().catch(()=>{});
                        window._toolWakeLock = null;
                    }
                };
                exitPill.onclick = exitAction;
                exitPill.ontouchend = exitAction;

                exitPill.addEventListener('mouseenter', () => {
                    if (fsHideTimer) clearTimeout(fsHideTimer);
                    exitPill.classList.remove('is-faded');
                });
                exitPill.addEventListener('mouseleave', () => {
                    showExitPillTemporarily();
                });

                document.body.appendChild(exitPill);
            }

            const toggleToolFullscreen = async (e) => {
                if (e && e.type === 'touchend') e.preventDefault();
                try {
                    const isFsNative = !!(document.fullscreenElement || document.webkitFullscreenElement);
                    const isFsCSS = document.body.classList.contains('fw-fullscreen-mode');

                    if (!isFsNative && !isFsCSS) {
                        // Enter Fullscreen
                        try {
                            if (document.documentElement.requestFullscreen) {
                                await document.documentElement.requestFullscreen();
                            } else if (document.documentElement.webkitRequestFullscreen) {
                                await document.documentElement.webkitRequestFullscreen();
                            }
                        } catch(err) {
                            console.warn('[ToolBox] Native requestFullscreen note:', err);
                        }

                        // Always apply CSS Fullscreen (vital for iPhone iOS Safari where requestFullscreen is unsupported)
                        document.body.classList.add('fw-fullscreen-mode');
                        if (exitPill) {
                            exitPill.classList.add('is-active');
                            showExitPillTemporarily();
                        }
                        stripEl.querySelectorAll('.fw-fullscreen-btn span.material-symbols-outlined').forEach(icon => {
                            icon.textContent = 'fullscreen_exit';
                        });

                        if ('wakeLock' in navigator) {
                            try { window._toolWakeLock = await navigator.wakeLock.request('screen'); } catch(e){}
                        }
                    } else {
                        // Exit Fullscreen
                        if (document.fullscreenElement || document.webkitFullscreenElement) {
                            if (document.exitFullscreen) await document.exitFullscreen().catch(()=>{});
                            else if (document.webkitExitFullscreen) await document.webkitExitFullscreen().catch(()=>{});
                        }
                        document.body.classList.remove('fw-fullscreen-mode');
                        if (fsHideTimer) clearTimeout(fsHideTimer);
                        if (exitPill) exitPill.classList.remove('is-active', 'is-faded');
                        stripEl.querySelectorAll('.fw-fullscreen-btn span.material-symbols-outlined').forEach(icon => {
                            icon.textContent = 'fullscreen';
                        });

                        if (window._toolWakeLock) {
                            window._toolWakeLock.release().catch(()=>{});
                            window._toolWakeLock = null;
                        }
                    }
                } catch (e) {
                    console.warn('[ToolBox] Fullscreen toggle error:', e);
                }
            };

            stripEl.querySelectorAll('.fw-fullscreen-btn').forEach(btn => {
                btn.onclick = toggleToolFullscreen;
                btn.ontouchend = toggleToolFullscreen;
            });

            const handleFsStateChange = () => {
                const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
                stripEl.querySelectorAll('.fw-fullscreen-btn span.material-symbols-outlined').forEach(icon => {
                    icon.textContent = isFs ? 'fullscreen_exit' : 'fullscreen';
                });
                if (exitPill) {
                    if (isFs) {
                        exitPill.classList.add('is-active');
                        showExitPillTemporarily();
                    } else {
                        if (fsHideTimer) clearTimeout(fsHideTimer);
                        exitPill.classList.remove('is-active', 'is-faded');
                    }
                }
                if (!isFs && window._toolWakeLock) {
                    window._toolWakeLock.release().catch(()=>{});
                    window._toolWakeLock = null;
                }
            };

            document.removeEventListener('fullscreenchange', handleFsStateChange);
            document.removeEventListener('webkitfullscreenchange', handleFsStateChange);
            document.addEventListener('fullscreenchange', handleFsStateChange);
            document.addEventListener('webkitfullscreenchange', handleFsStateChange);

            // 8b. Side Drawer Content
            const drawerItemsHtml = catTools.map((t, idx) => {
                const isCurr = t.slug === currentToolSlug;
                return `
                    <a href="${t.url}" class="p-3 rounded-xl flex items-start gap-3 transition-colors ${isCurr ? 'bg-sky-50 dark:bg-sky-950/70 border border-sky-300 dark:border-sky-700' : 'hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'}">
                        <span class="text-sm font-mono font-bold px-2 py-1 rounded-md ${isCurr ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'} shrink-0">#${(idx + 1).toString().padStart(2, '0')}</span>
                        <div class="overflow-hidden flex-1">
                            <div class="flex items-center gap-1.5 mb-0.5">
                                <span class="text-sm font-bold text-slate-900 dark:text-white truncate">${t.name}</span>
                                ${t.badge ? `<span class="text-sm font-bold px-1.5 py-0.2 rounded bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-100 shrink-0">${t.badge}</span>` : ''}
                            </div>
                            <p class="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">${t.desc}</p>
                        </div>
                    </a>
                `;
            }).join('');

            const catShortcutsHtml = CATEGORIES_DATA.map(c => `
                <a href="/category/${c.slug}/" class="p-1.5 rounded-lg text-center bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 text-sm transition-colors" title="${getCategoryName(c, lang)}">
                    <span>${ico(c.icon)}</span>
                </a>
            `).join('');

            drawerEl.innerHTML = `
                <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <span class="text-xl p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">${ico(catMeta.icon)}</span>
                        <div>
                            <div class="text-sm font-mono text-primary font-bold">${catMeta.id.toUpperCase()} • ${countLabel}</div>
                            <h3 class="text-sm font-black text-slate-900 dark:text-white">${localizedCatName}</h3>
                        </div>
                    </div>
                    <button type="button" id="fw-drawer-close-btn" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 text-sm"><span class="material-symbols-outlined mi">close</span></button>
                </div>

                <div class="flex-1 overflow-y-auto p-3 space-y-1.5">
                    ${drawerItemsHtml}
                </div>

                <div class="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                    <div class="text-sm font-bold text-slate-400 mb-2">${otherThemesLabel}</div>
                    <div class="grid grid-cols-5 gap-1.5">
                        ${catShortcutsHtml}
                    </div>
                    <div class="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-sm">
                        <a href="/category/${catMeta.slug}/" class="text-primary font-bold hover:underline">${hubLinkLabel}</a>
                        <a href="/" class="text-slate-500 hover:underline">${homeLinkLabel}</a>
                    </div>
                </div>
            `;

            const closeBtn = document.getElementById('fw-drawer-close-btn');
            if (closeBtn) closeBtn.onclick = closeDrawer;

            // 8c. CAEN-Benchmarked Related Tools (Sidebar on .tb-shell pages, Bottom 4-col otherwise)
            const sidebarHost = document.getElementById('tb-sidebar-related');
            if (sidebarHost) {
                const sideTools = catTools.filter(t => t.slug !== currentToolSlug).slice(0, 8);
                const sideTitle = lang === 'en' ? 'More Tools' : '다른 도구';
                const randTool = sideTools[Math.floor(Math.random() * sideTools.length)];
                const randLbl = lang === 'en' ? 'Random' : '랜덤';
                const cardsHtml = sideTools.map(t => `
                    <a href="${t.url}" class="tb-sidebar-card">
                        <div class="tb-sidebar-thumb">
                            <img src="/images/previews/${t.slug}.webp?v=3" alt="${(t.name || '').replace(/"/g, '&quot;')}" loading="lazy" decoding="async" width="640" height="400">
                        </div>
                        <span class="tb-sidebar-name">${t.name}</span>
                    </a>
                `).join('');
                sidebarHost.innerHTML = `
                    <div class="tb-sidebar-head">
                        <h2 class="tb-sidebar-title">${sideTitle}</h2>
                        ${randTool ? `<a href="${randTool.url}" class="tb-action-btn" style="height:32px;padding:0 0.65rem;font-size:0.8rem;text-decoration:none;">${randLbl}</a>` : ''}
                    </div>
                    <div class="tb-sidebar-grid">${cardsHtml}</div>
                    <a href="/category/${catMeta.slug}/" class="tb-sidebar-more">${localizedCatName} ${lang === 'en' ? 'Hub →' : '전체 보기 →'}</a>
                `;
            }

            // Fallback bottom 4-col grid for legacy pages without #tb-sidebar-related
            const otherTools = catTools.filter(t => t.slug !== currentToolSlug).slice(0, 8);
            if (!sidebarHost && otherTools.length > 0 && !document.body.classList.contains('no-related-grid')) {
                let relSec = document.getElementById('caen-related-section');
                if (!relSec) {
                    relSec = document.createElement('section');
                    relSec.id = 'caen-related-section';
                    relSec.className = 'caen-related-section';
                    const footerPh = document.getElementById('footer-placeholder') || document.querySelector('footer');
                    if (footerPh && footerPh.parentNode) {
                        footerPh.parentNode.insertBefore(relSec, footerPh);
                    } else {
                        document.body.appendChild(relSec);
                    }
                }
                const secTitle = lang === 'en' ? `More in ${localizedCatName}` : `${localizedCatName} 다른 도구`;
                const randomLbl = lang === 'en' ? 'Random Tool' : '랜덤 이동';
                const randomTarget = otherTools[Math.floor(Math.random() * otherTools.length)];
                const cardsHtml = otherTools.map(t => {
                    const thumbSrc = `/images/previews/${t.slug}.webp?v=3`;
                    return `
                        <a href="${t.url}" class="caen-card group">
                            <div class="caen-thumb-wrap" style="aspect-ratio:16/10;">
                                <img src="${thumbSrc}" alt="${(t.name || '').replace(/"/g, '&quot;')}" loading="lazy" decoding="async" width="640" height="400" class="caen-thumb" onerror="this.style.visibility='hidden'">
                            </div>
                            <div class="caen-caption">
                                <h3 class="caen-title">${t.name}</h3>
                                <p class="caen-meta">${t.desc || ''}</p>
                            </div>
                        </a>
                    `;
                }).join('');

                relSec.innerHTML = `
                    <div class="caen-related-head">
                        <h2 class="caen-related-title">${secTitle}</h2>
                        <div class="flex items-center gap-2">
                            <a href="${randomTarget.url}" class="caen-random-btn" style="height:38px;padding:0 0.85rem;font-size:0.875rem;text-decoration:none;">
                                <span class="material-symbols-outlined text-base" aria-hidden="true">casino</span>
                                <span>${randomLbl}</span>
                            </a>
                            <a href="/category/${catMeta.slug}/" class="caen-pill no-underline" style="min-height:38px;padding:0 0.85rem;font-size:0.875rem;">
                                <span>${hubLinkLabel}</span>
                            </a>
                        </div>
                    </div>
                    <div class="caen-related-grid">${cardsHtml}</div>
                `;
            }

            // Scroll current chip into view
            setTimeout(() => {
                const currentChip = stripEl.querySelector('.fw-tool-chip.is-current');
                if (currentChip) {
                    currentChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }
            }, 100);
        }

        // Initial render
        await renderSwitcher(getActiveLang());

        // Real-time language switch listener
        window.addEventListener('languagechange', (e) => {
            renderSwitcher(e.detail && e.detail.lang ? e.detail.lang : getActiveLang());
        });
    }

    // ===================================================================
    // Toast Notification System
    // ===================================================================
    function showToast(message, icon = 'auto_awesome', duration = 2500) {
        let toastContainer = document.getElementById('fw-toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'fw-toast-container';
            toastContainer.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center gap-2 pointer-events-none transition-all px-4 w-full max-w-md';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = 'pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-900/95 dark:bg-slate-100/95 text-white dark:text-slate-900 shadow-2xl backdrop-blur-md border border-slate-700/50 dark:border-slate-200 text-sm font-bold transition-all duration-300 transform translate-y-3 opacity-0';
        toast.innerHTML = `${ico(icon, 'text-base')}<span>${message}</span>`;
        toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-3', 'opacity-0');
            toast.classList.add('translate-y-0', 'opacity-100');
        });

        setTimeout(() => {
            toast.classList.remove('translate-y-0', 'opacity-100');
            toast.classList.add('translate-y-2', 'opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
    window.ToolBoxToast = { show: showToast };

    // ===================================================================
    // ToolBoxHub: Central Data Provider & Korean Chosung Engine
    // ===================================================================
    const CHOSUNG_LIST = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
    function extractChosung(str) {
        if (!str) return '';
        let result = '';
        for (let i = 0; i < str.length; i++) {
            const code = str.charCodeAt(i) - 44032;
            if (code >= 0 && code <= 11171) {
                result += CHOSUNG_LIST[Math.floor(code / 588)];
            } else {
                result += str.charAt(i).toLowerCase();
            }
        }
        return result;
    }

    let _toolsPromise = null;
    function loadTools100Data() {
        if (window.TOOLS_100_DATA && window.TOOLS_100_DATA.length > 0) {
            return Promise.resolve(window.TOOLS_100_DATA);
        }
        if (_toolsPromise) return _toolsPromise;
        _toolsPromise = new Promise((resolve) => {
            const existingScript = document.querySelector('script[src*="tools100-data.js"]');
            if (existingScript) {
                existingScript.addEventListener('load', () => resolve(window.TOOLS_100_DATA || []));
                return;
            }
            const script = document.createElement('script');
            script.src = '/scripts/tools100-data.js?v=450';
            script.async = true;
            script.onload = () => resolve(window.TOOLS_100_DATA || []);
            script.onerror = () => resolve([]);
            document.head.appendChild(script);
        });
        return _toolsPromise;
    }

    async function getAllTools() {
        const cats = await loadTools100Data();
        const list = [];
        cats.forEach(cat => {
            if (cat.tools) {
                cat.tools.forEach(t => {
                    list.push({
                        ...t,
                        catId: cat.id,
                        catName: cat.name,
                        catIcon: cat.icon,
                        chosung: extractChosung(t.name)
                    });
                });
            }
        });
        return list;
    }

    function getCurrentToolSlug() {
        const path = window.location.pathname.replace(/\/index\.html$/, '').replace(/^\/+|\/+$/g, '');
        const parts = path.split('/');
        return parts[parts.length - 1] || '';
    }

    window.ToolBoxHub = {
        loadTools100Data,
        getAllTools,
        extractChosung,
        getCurrentToolSlug,
        async getRandomTool() {
            const tools = await getAllTools();
            if (!tools || tools.length === 0) return null;
            const currentSlug = getCurrentToolSlug();
            const candidates = tools.filter(t => t.slug !== currentSlug);
            return candidates[Math.floor(Math.random() * candidates.length)] || tools[0];
        }
    };

    // ===================================================================
    // [과제 1] ToolBoxShare: High-Resolution Canvas Card Export & Web Share
    // ===================================================================
    const ToolBoxShare = {
        // --- QR (local, lazy-loaded: framework/qr.min.js) ---
        _qrCache: Object.create(null),
        _qrPromise: null,

        loadQR() {
            if (typeof window.qrcode === 'function') return Promise.resolve(true);
            if (this._qrPromise) return this._qrPromise;
            this._qrPromise = new Promise((resolve) => {
                // 이미 다른 곳에서 로딩 중이면 잠시 대기
                const existing = document.querySelector('script[data-toolbox-qr]');
                if (existing) {
                    existing.addEventListener('load', () => resolve(typeof window.qrcode === 'function'));
                    existing.addEventListener('error', () => resolve(false));
                    return;
                }
                const s = document.createElement('script');
                s.src = '/framework/qr.min.js?v=100';
                s.async = true;
                s.setAttribute('data-toolbox-qr', '1');
                s.onload = () => resolve(typeof window.qrcode === 'function');
                s.onerror = () => resolve(false);
                document.head.appendChild(s);
            });
            return this._qrPromise;
        },

        _qrCanvas(text, px) {
            if (typeof window.qrcode !== 'function') return null;
            const key = px + '|' + text;
            if (this._qrCache[key]) return this._qrCache[key];

            let qr = null;
            for (const level of ['M', 'L']) {
                try {
                    qr = window.qrcode(0, level);
                    qr.addData(text);
                    qr.make();
                    break;
                } catch (e) {
                    qr = null;
                }
            }
            if (!qr) return null;

            const count = qr.getModuleCount();
            const quiet = 4;
            const cell = Math.max(2, Math.floor(px / (count + quiet * 2)));
            const size = cell * (count + quiet * 2);
            const cv = document.createElement('canvas');
            cv.width = size;
            cv.height = size;
            const c = cv.getContext('2d');
            c.fillStyle = '#ffffff';
            c.fillRect(0, 0, size, size);
            c.fillStyle = '#0f172a';
            for (let row = 0; row < count; row++) {
                for (let col = 0; col < count; col++) {
                    if (qr.isDark(row, col)) {
                        c.fillRect((col + quiet) * cell, (row + quiet) * cell, cell, cell);
                    }
                }
            }
            this._qrCache[key] = cv;
            return cv;
        },

        getShareUrl(options = {}) {
            const raw = options.shareUrl || window.location.href;
            try {
                const u = new URL(raw);
                return u.origin + u.pathname + u.search;
            } catch (e) {
                return raw;
            }
        },

        generateCardCanvas(options) {
            /* ── B2 라이트 페이퍼 (확정 시안) ──────────────────────────
               원칙: 배경은 옅게, 글자는 크게, 요소는 적게.
               작은 크기(300~96px)로 줄여도 제목·핵심 수치가 살아남도록
               정보 위계를 '제목 → 수치 → 인용 → 주소' 순으로 고정한다. */
            const isStory = options.ratio === '9:16';
            const W = 1080;
            const H = isStory ? 1920 : 1080;
            const canvas = document.createElement('canvas');
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext('2d');

            const FONT = "'Pretendard Variable','Pretendard','Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
            const INK = '#0f172a';
            const SUB = '#64748b';
            const MUTE = '#94a3b8';
            const LINE = '#e2eefb';
            const ACC = '#0284c7';
            const ACC2 = '#6366f1';

            const roundRect = (x, y, w, h, r, fill, stroke, lw) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.arcTo(x + w, y, x + w, y + h, r);
                ctx.arcTo(x + w, y + h, x, y + h, r);
                ctx.arcTo(x, y + h, x, y, r);
                ctx.arcTo(x, y, x + w, y, r);
                ctx.closePath();
                if (fill) { ctx.fillStyle = fill; ctx.fill(); }
                if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
            };
            const wrap = (text, maxW, font) => {
                const out = [];
                ctx.save();
                ctx.font = font;
                const paras = String(text).split('\n');
                paras.forEach((para, pi) => {
                    if (pi > 0) out.push('');   /* 문단 사이 한 줄 띄움 */
                    if (!para) { out.push(''); return; }
                    /* 단어(공백) 단위로 먼저 끊고, 한 단어가 폭을 넘을 때만 글자 단위로 자른다 */
                    let line = '';
                    para.split(' ').forEach((word) => {
                        const cand = line ? line + ' ' + word : word;
                        if (ctx.measureText(cand).width <= maxW) { line = cand; return; }
                        if (line) { out.push(line); line = ''; }
                        if (ctx.measureText(word).width <= maxW) { line = word; return; }
                        for (const ch of word) {
                            if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; }
                            else line += ch;
                        }
                    });
                    if (line) out.push(line);
                });
                ctx.restore();
                return out;
            };
            const clampLines = (lines, max, maxW, font) => {
                const cut = lines.slice(0, max);
                if (lines.length > cut.length) {
                    let last = cut[cut.length - 1] || '';
                    ctx.save();
                    ctx.font = font;
                    while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
                    ctx.restore();
                    cut[cut.length - 1] = last + '…';
                }
                return cut;
            };

            /* 1) 배경 — 흰색 → 연한 하늘, 미세 격자 */
            const bg = ctx.createLinearGradient(0, 0, W, H);
            bg.addColorStop(0, '#ffffff');
            bg.addColorStop(1, '#e9f4ff');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = 'rgba(15,23,42,.045)';
            for (let y = 16; y < H; y += 22) {
                for (let x = 16; x < W; x += 22) {
                    ctx.beginPath();
                    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            /* 2) 카드 본체 — 2겹 그림자 */
            const CARD_X = 40, CARD_Y = 40, CARD_W = W - 80, CARD_H = H - 80, CARD_R = 48;
            ctx.save();
            ctx.shadowColor = 'rgba(15,23,42,.10)';
            ctx.shadowBlur = 24;
            ctx.shadowOffsetY = 8;
            roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, '#ffffff');
            ctx.restore();
            ctx.save();
            ctx.shadowColor = 'rgba(2,132,199,.14)';
            ctx.shadowBlur = 60;
            ctx.shadowOffsetY = 22;
            roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, 'rgba(255,255,255,.001)');
            ctx.restore();
            roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, null, LINE, 2);

            /* 3) 상단 그라디언트 띠 (카드 모서리에 맞춰 자름) */
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(CARD_X + CARD_R, CARD_Y);
            ctx.arcTo(CARD_X + CARD_W, CARD_Y, CARD_X + CARD_W, CARD_Y + CARD_H, CARD_R);
            ctx.arcTo(CARD_X + CARD_W, CARD_Y + CARD_H, CARD_X, CARD_Y + CARD_H, CARD_R);
            ctx.arcTo(CARD_X, CARD_Y + CARD_H, CARD_X, CARD_Y, CARD_R);
            ctx.arcTo(CARD_X, CARD_Y, CARD_X + CARD_W, CARD_Y, CARD_R);
            ctx.closePath();
            ctx.clip();
            const barG = ctx.createLinearGradient(CARD_X, 0, CARD_X + CARD_W, 0);
            barG.addColorStop(0, '#38bdf8');
            barG.addColorStop(0.45, '#0ea5e9');
            barG.addColorStop(1, ACC2);
            ctx.fillStyle = barG;
            ctx.fillRect(CARD_X, CARD_Y, CARD_W, 10);
            ctx.restore();

            /* 4) 브랜드 헤더 */
            const PAD_L = 88;
            const markY = CARD_Y + 52;
            const markG = ctx.createLinearGradient(PAD_L, markY, PAD_L + 88, markY + 88);
            markG.addColorStop(0, '#38bdf8');
            markG.addColorStop(1, ACC);
            roundRect(PAD_L, markY, 88, 88, 26, markG);
            ctx.fillStyle = '#ffffff';
            ctx.font = `800 46px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('T', PAD_L + 44, markY + 47);

            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.fillStyle = INK;
            ctx.font = `800 44px ${FONT}`;
            ctx.fillText('ToolBox', PAD_L + 112, markY + 40);
            ctx.fillStyle = SUB;
            ctx.font = `600 26px ${FONT}`;
            ctx.fillText('100+ 무료 도구', PAD_L + 112, markY + 78);

            if (options.badge) {
                ctx.font = `700 26px ${FONT}`;
                const bw = ctx.measureText(options.badge).width + 52;
                const bh = 56;
                const bx = CARD_X + CARD_W - PAD_L - bw;
                roundRect(bx, markY + 16, bw, bh, 28, '#eaf6ff', '#bae6fd', 2);
                ctx.fillStyle = '#0369a1';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(options.badge, bx + bw / 2, markY + 16 + bh / 2 + 1);
                ctx.textAlign = 'left';
                ctx.textBaseline = 'alphabetic';
            }

            /* 5) 레이아웃 예산 — 제목·타일 크기를 단계적으로 줄여 인용 공간을 확보
               (제목 2줄 + 수치 타일 + 긴 인용이 한 장에 들어가야 하므로
                고정 좌표 대신 '조합'을 먼저 고른 뒤 그린다) */
            const CONTENT_W = CARD_W - PAD_L * 2;
            const titleText = options.title || 'ToolBox 결과 카드';
            const subFont = `600 34px ${FONT}`;
            const subLines = options.subtitle
                ? clampLines(wrap(options.subtitle, CONTENT_W, subFont), 2, CONTENT_W, subFont)
                : [];
            const metrics = Array.isArray(options.metrics) ? options.metrics.slice(0, 3) : [];

            const bandH = isStory ? 330 : 268;
            const bandTop = CARD_Y + CARD_H - bandH - 24;
            const contentBottom = bandTop - 28;

            let LAY = null;
            for (const combo of [[76, 138, 54], [70, 128, 52], [64, 120, 50], [58, 112, 48]]) {
                const fs = combo[0], th = combo[1], gapT = combo[2];
                const tf = `800 ${fs}px ${FONT}`;
                const tl = clampLines(wrap(titleText, CONTENT_W, tf), 2, CONTENT_W, tf);
                const lead = Math.round(fs * (isStory ? 1.24 : 1.18));
                let yy = markY + 178 + (tl.length - 1) * lead + gapT + (tl.length === 1 ? 10 : 0);
                if (subLines.length) yy += (subLines.length - 1) * 46 + 54;
                const est = contentBottom - (yy + (metrics.length ? th + 26 : 0));
                LAY = { fs: fs, tf: tf, tl: tl, th: th, gapT: gapT, lead: lead, est: est };
                if (!options.quote || est >= 170) break;
            }

            /* 6) 제목 · 부제 */
            let y = markY + 178;
            ctx.fillStyle = INK;
            ctx.font = LAY.tf;
            LAY.tl.forEach((ln, i) => ctx.fillText(ln, PAD_L, y + i * LAY.lead));
            y += (LAY.tl.length - 1) * LAY.lead + LAY.gapT + (LAY.tl.length === 1 ? 10 : 0);
            if (subLines.length) {
                ctx.fillStyle = SUB;
                ctx.font = subFont;
                subLines.forEach((ln, i) => ctx.fillText(ln, PAD_L, y + i * 46));
                y += (subLines.length - 1) * 46 + 54;
            }

            /* 7) 핵심 수치 타일 */
            const tileH = LAY.th;
            let blockTop = y;
            if (isStory || !options.quote) {
                /* 9:16 이거나 인용이 없으면 남는 세로 공간에 블록을 가운데 놓는다
                   (아래가 텅 비어 보이는 것 방지) */
                const quoteFontTmp = `600 34px ${FONT}`;
                const qLinesTmp = options.quote ? wrap(options.quote, CONTENT_W - 96, quoteFontTmp).length : 0;
                const needH = (metrics.length ? tileH + 26 : 0) + (qLinesTmp ? Math.min(qLinesTmp, 8) * 52 + 96 : 0);
                blockTop = Math.max(y, y + Math.floor((contentBottom - y - needH) / 2));
            }
            let cursor = blockTop;
            if (metrics.length) {
                const gap = 24;
                const tw = (CONTENT_W - gap * (metrics.length - 1)) / metrics.length;
                metrics.forEach((m, i) => {
                    const tx = PAD_L + i * (tw + gap);
                    roundRect(tx, cursor, tw, tileH, 28, '#f4f9ff', '#dbeafe', 2);
                    ctx.save();
                    ctx.textAlign = 'center';
                    ctx.fillStyle = SUB;
                    ctx.font = `600 26px ${FONT}`;
                    ctx.fillText(String(m.label || ''), tx + tw / 2, cursor + 50);
                    ctx.fillStyle = m.highlight ? ACC : '#0b2a4a';
                    ctx.font = `800 ${isStory ? 56 : 52}px ${FONT}`;
                    ctx.textBaseline = 'middle';
                    ctx.fillText(String(m.value || ''), tx + tw / 2, cursor + 96);
                    ctx.restore();
                });
                cursor += tileH + 26;
            }

            /* 8) 인용/본문 박스 */
            if (options.quote) {
                /* 인용 박스는 '남은 높이'를 절대 넘지 않는다.
                   제목이 2줄이면 공간이 줄어드므로 글자를 단계적으로 줄이고,
                   한 줄도 안 들어가면 박스를 아예 그리지 않는다(밴드 침범 방지). */
                const boxPadY = 28;
                const availH = contentBottom - cursor;
                let qFont = null, qLH = 0, maxLines = 0, raw = [];
                for (const cand of [[34, 50], [29, 44], [25, 38]]) {
                    const fnt = `600 ${cand[0]}px ${FONT}`;
                    const lh = cand[1];
                    const cap = Math.floor((availH - boxPadY * 2) / lh);
                    if (cap >= 1) {
                        qFont = fnt; qLH = lh; maxLines = cap;
                        raw = wrap(options.quote, CONTENT_W - 96, fnt);
                        if (raw.length <= cap) break;
                    }
                }
                if (qFont) {
                    const lines = clampLines(raw, maxLines, CONTENT_W - 96, qFont);
                    const boxH = Math.min(availH, lines.length * qLH + boxPadY * 2);
                    roundRect(PAD_L, cursor, CONTENT_W, boxH, 32, '#ffffff', LINE, 2);
                    const accentG = ctx.createLinearGradient(0, cursor, 0, cursor + boxH);
                    accentG.addColorStop(0, '#38bdf8');
                    accentG.addColorStop(1, ACC2);
                    roundRect(PAD_L, cursor + 20, 8, Math.max(10, boxH - 40), 4, accentG);
                    ctx.fillStyle = '#334155';
                    ctx.font = qFont;
                    lines.forEach((ln, i) => ctx.fillText(ln, PAD_L + 48, cursor + boxPadY + 34 + i * qLH));
                    cursor += boxH + 24;
                }
            } else if (!metrics.length) {
                ctx.fillStyle = MUTE;
                ctx.font = `600 30px ${FONT}`;
                ctx.fillText('결과를 이미지로 저장해 보세요', PAD_L, cursor + 40);
            }

            /* 9) QR · 주소 밴드 */
            const shareUrl = this.getShareUrl(options);
            const qrSize = isStory ? 168 : 156;
            const qrX = PAD_L;
            const qrY = bandTop + 12;
            roundRect(qrX, qrY, qrSize, qrSize, 24, '#ffffff', LINE, 2);
            const qrInner = qrSize - 28;
            const qrCv = this._qrCanvas(shareUrl, qrInner);
            if (qrCv) {
                ctx.drawImage(qrCv, qrX + 14, qrY + 14, qrInner, qrInner);
            } else {
                ctx.save();
                ctx.fillStyle = INK;
                ctx.font = `800 26px ${FONT}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('QR', qrX + qrSize / 2, qrY + qrSize / 2);
                ctx.restore();
            }

            const textX = qrX + qrSize + 40;
            const textMax = CARD_X + CARD_W - PAD_L - textX;
            const host = shareUrl.replace(/^https?:\/\//, '').split('/')[0];
            const pathRaw = shareUrl.replace(/^https?:\/\/[^/]+/, '').replace(/\/index\.html$/, '/').replace(/^\//, '');
            const pathLabel = pathRaw && pathRaw !== '/' ? pathRaw.replace(/\?r=.*$/, '') : '100+ 무료 도구';

            ctx.save();
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            let hostFont = 40;
            ctx.font = `800 ${hostFont}px ${FONT}`;
            while (ctx.measureText(host).width > textMax && hostFont > 22) {
                hostFont -= 2;
                ctx.font = `800 ${hostFont}px ${FONT}`;
            }
            ctx.fillStyle = '#0b2a4a';
            ctx.fillText(host, textX, qrY + 62);

            ctx.font = `600 24px ${FONT}`;
            let pathOut = pathLabel;
            while (ctx.measureText(pathOut + '…').width > textMax && pathOut.length > 3) pathOut = pathOut.slice(0, -1);
            if (pathOut !== pathLabel) pathOut += '…';
            ctx.fillStyle = SUB;
            ctx.fillText(pathOut, textX, qrY + 104);

            ctx.font = `600 24px ${FONT}`;
            let hint = '카메라로 스캔하면 결과가 그대로 열려요';
            while (ctx.measureText(hint).width > textMax && hint.length > 6) hint = hint.slice(0, -1);
            ctx.fillStyle = MUTE;
            ctx.fillText(hint === '카메라로 스캔하면 결과가 그대로 열려요' ? hint : hint.trim() + '…', textX, qrY + 146);
            ctx.restore();

            /* 10) 바닥 워터마크 */
            const footY = CARD_Y + CARD_H - 44;
            ctx.save();
            ctx.textAlign = 'left';
            ctx.fillStyle = ACC;
            ctx.font = `700 26px ${FONT}`;
            ctx.fillText('toolbox100.com', PAD_L, footY);
            const now = new Date();
            ctx.textAlign = 'right';
            ctx.fillStyle = MUTE;
            ctx.font = `600 24px ${FONT}`;
            ctx.fillText(`${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`,
                CARD_X + CARD_W - PAD_L, footY);
            ctx.restore();

            return canvas;
        },

        /* ── 소형 전용 카드(400px) ─────────────────────────────────
           썸네일·즐겨찾기처럼 96~160px로 보이는 자리용.
           큰 카드를 줄이면 6px 글자가 되므로, 처음부터 작게 그려
           축소율을 낮추고 요소를 '브랜드 + 제목 + 핵심 수치'로 줄인다. */
        generateCompactCanvas(options = {}) {
            const S = 400;
            const canvas = document.createElement('canvas');
            canvas.width = S;
            canvas.height = S;
            const ctx = canvas.getContext('2d');
            const FONT = "'Pretendard Variable','Pretendard','Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
            const roundRect = (x, y, w, h, r, fill, stroke, lw) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.arcTo(x + w, y, x + w, y + h, r);
                ctx.arcTo(x + w, y + h, x, y + h, r);
                ctx.arcTo(x, y + h, x, y, r);
                ctx.arcTo(x, y, x + w, y, r);
                ctx.closePath();
                if (fill) { ctx.fillStyle = fill; ctx.fill(); }
                if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
            };

            const bg = ctx.createLinearGradient(0, 0, S, S);
            bg.addColorStop(0, '#ffffff');
            bg.addColorStop(1, '#e9f4ff');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, S, S);
            ctx.fillStyle = 'rgba(15,23,42,.04)';
            for (let y = 10; y < S; y += 16) for (let x = 10; x < S; x += 16) ctx.fillRect(x, y, 1.4, 1.4);

            const X = 16, Y = 16, CW = S - 32, CH = S - 32, R = 26;
            ctx.save();
            ctx.shadowColor = 'rgba(15,23,42,.10)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
            roundRect(X, Y, CW, CH, R, '#ffffff');
            ctx.restore();
            roundRect(X, Y, CW, CH, R, null, '#e2eefb', 2);

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(X + R, Y);
            ctx.arcTo(X + CW, Y, X + CW, Y + CH, R);
            ctx.arcTo(X + CW, Y + CH, X, Y + CH, R);
            ctx.arcTo(X, Y + CH, X, Y, R);
            ctx.arcTo(X, Y, X + CW, Y, R);
            ctx.closePath();
            ctx.clip();
            const barG = ctx.createLinearGradient(X, 0, X + CW, 0);
            barG.addColorStop(0, '#38bdf8'); barG.addColorStop(0.45, '#0ea5e9'); barG.addColorStop(1, '#6366f1');
            ctx.fillStyle = barG;
            ctx.fillRect(X, Y, CW, 7);
            ctx.restore();

            const markG = ctx.createLinearGradient(40, 36, 86, 82);
            markG.addColorStop(0, '#38bdf8'); markG.addColorStop(1, '#0284c7');
            roundRect(40, 36, 46, 46, 13, markG);
            ctx.fillStyle = '#fff';
            ctx.font = `800 24px ${FONT}`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('T', 63, 60);
            ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
            ctx.fillStyle = '#0f172a'; ctx.font = `800 26px ${FONT}`;
            ctx.fillText('ToolBox', 100, 68);
            ctx.fillStyle = '#64748b'; ctx.font = `600 15px ${FONT}`;
            ctx.fillText(options.badge ? String(options.badge) : '100+ 무료 도구', 100, 90);

            /* 제목 — 최대 2줄, 44px (96px로 줄여도 11px) */
            const titleFont = `800 44px ${FONT}`;
            ctx.font = titleFont;
            const maxW = CW - 56;
            const words = String(options.title || 'ToolBox').replace(/\n/g, ' ').split(' ');
            const lines = [];
            let line = '';
            words.forEach((w) => {
                const tryLine = line ? line + ' ' + w : w;
                if (ctx.measureText(tryLine).width > maxW && line) { lines.push(line); line = w; }
                else line = tryLine;
            });
            if (line) lines.push(line);
            const shown = lines.slice(0, 2);
            if (lines.length > 2) {
                let last = shown[1];
                while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
                shown[1] = last + '…';
            }
            ctx.fillStyle = '#0f172a';
            shown.forEach((ln, i) => ctx.fillText(ln, 44, 148 + i * 50));

            /* 핵심 수치 — 큰 값 3개까지만 */
            const vals = Array.isArray(options.metrics) && options.metrics.length
                ? options.metrics.slice(0, 3).map((m) => String(m.value))
                : null;
            if (vals) {
                ctx.font = `800 46px ${FONT}`;
                const step = (CW - 56) / vals.length;
                vals.forEach((v, i) => {
                    ctx.fillStyle = i === 0 ? '#0b2a4a' : '#0284c7';
                    ctx.fillText(v, 44 + i * step, 306);
                });
            } else if (options.quote) {
                ctx.fillStyle = '#334155';
                ctx.font = `700 30px ${FONT}`;
                let q = String(options.quote).split('\n')[0];
                while (q.length > 1 && ctx.measureText(q).width > maxW) q = q.slice(0, -1);
                ctx.fillText(q + (q.length < String(options.quote).length ? '…' : ''), 44, 316);
            }

            ctx.fillStyle = '#0284c7';
            ctx.font = `700 15px ${FONT}`;
            ctx.fillText('toolbox100.com', 44, 362);
            return canvas;
        },

        openModal(options = {}) {
            if (SoundFX.isEnabled()) SoundFX.playPop();

            let modal = document.getElementById('toolbox-share-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'toolbox-share-modal';
                modal.className = 'fixed inset-0 z-[10000] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 transition-all duration-300 opacity-0 pointer-events-none';
                modal.innerHTML = `
                    <div class="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[92vh] transform scale-95 transition-all duration-300">
                        <!-- Header -->
                        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-800">
                            <div class="flex items-center gap-2 font-bold text-white text-base">
                                <span class="material-symbols-outlined text-xl">photo_camera</span>
                                <span>결과 이미지 카드 생성 & 공유</span>
                            </div>
                            <button type="button" id="share-modal-close" class="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <!-- Ratio Switcher & Preview Container -->
                        <div class="p-6 flex flex-col items-center gap-4 overflow-y-auto">
                            <!-- Ratio Toggle -->
                            <div class="flex items-center p-1 bg-slate-800 rounded-xl border border-slate-700/60 text-xs font-bold text-slate-300">
                                <button type="button" id="share-ratio-1-1" class="px-4 py-1.5 rounded-lg bg-primary text-white shadow-sm transition-all">
                                    1:1 정방형 (피드/카톡)
                                </button>
                                <button type="button" id="share-ratio-9-16" class="px-4 py-1.5 rounded-lg hover:text-white transition-all">
                                    9:16 세로형 (인스타 스토리)
                                </button>
                            </div>

                            <!-- Live Canvas Preview Frame -->
                            <div class="w-full flex justify-center bg-slate-950/60 p-3 rounded-2xl border border-slate-800 shadow-inner">
                                <canvas id="share-preview-canvas" class="max-h-[46vh] w-auto max-w-full rounded-xl shadow-2xl object-contain"></canvas>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="px-6 py-4 bg-slate-950/70 border-t border-slate-800/80 flex flex-col sm:flex-row gap-2.5">
                            <button type="button" id="share-btn-download" class="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary hover:bg-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-900/30 transition-all cursor-pointer">
                                <span class="material-symbols-outlined mi">download</span> <span>이미지 저장 (PNG)</span>
                            </button>
                            <button type="button" id="share-btn-native" class="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-sm border border-slate-700 transition-all cursor-pointer">
                                <span class="material-symbols-outlined mi">smartphone</span> <span>SNS 공유하기</span>
                            </button>
                            <button type="button" id="share-btn-copy" class="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-sm border border-slate-700 transition-all cursor-pointer" title="결과 텍스트 및 링크 복사">
                                <span class="material-symbols-outlined mi">content_paste</span>
                            </button>
                            <button type="button" id="share-btn-compact" class="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-sm border border-slate-700 transition-all cursor-pointer" title="썸네일용(400px) 저장">
                                <span class="material-symbols-outlined mi">grid_view</span>
                            </button>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);

                // Modal close handler
                const closeModal = () => {
                    modal.classList.add('opacity-0', 'pointer-events-none');
                    modal.querySelector('.bg-slate-900').classList.add('scale-95');
                };
                modal.querySelector('#share-modal-close').onclick = closeModal;
                modal.onclick = (e) => { if (e.target === modal) closeModal(); };
            }

            let currentRatio = '1:1';
            const previewCanvas = modal.querySelector('#share-preview-canvas');
            const btn11 = modal.querySelector('#share-ratio-1-1');
            const btn916 = modal.querySelector('#share-ratio-9-16');
            const btnDownload = modal.querySelector('#share-btn-download');
            const btnNative = modal.querySelector('#share-btn-native');
            const btnCopy = modal.querySelector('#share-btn-copy');
            const btnCompact = modal.querySelector('#share-btn-compact');

            const render = () => {
                const fullCanvas = ToolBoxShare.generateCardCanvas({ ...options, ratio: currentRatio });
                previewCanvas.width = fullCanvas.width;
                previewCanvas.height = fullCanvas.height;
                const pCtx = previewCanvas.getContext('2d');
                pCtx.drawImage(fullCanvas, 0, 0);
            };

            btn11.onclick = () => {
                currentRatio = '1:1';
                btn11.className = 'px-4 py-1.5 rounded-lg bg-primary text-white shadow-sm transition-all';
                btn916.className = 'px-4 py-1.5 rounded-lg hover:text-white transition-all';
                render();
            };

            btn916.onclick = () => {
                currentRatio = '9:16';
                btn916.className = 'px-4 py-1.5 rounded-lg bg-primary text-white shadow-sm transition-all';
                btn11.className = 'px-4 py-1.5 rounded-lg hover:text-white transition-all';
                render();
            };

            // 썸네일(400px) 저장 — 작은 자리에서 읽히도록 따로 그린 카드
            btnCompact.onclick = () => {
                const cv = ToolBoxShare.generateCompactCanvas(options);
                cv.toBlob((blob) => {
                    if (!blob) return;
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    const cleanSlug = getCurrentToolSlug() || 'toolbox';
                    a.download = `ToolBox_${cleanSlug}_thumb400_${Date.now()}.png`;
                    a.href = url;
                    a.click();
                    URL.revokeObjectURL(url);
                    showToast('썸네일(400px)이 저장되었습니다!', '');
                });
            };

            // Download Handler
            btnDownload.onclick = () => {
                const fullCanvas = ToolBoxShare.generateCardCanvas({ ...options, ratio: currentRatio });
                fullCanvas.toBlob((blob) => {
                    if (!blob) return;
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    const cleanSlug = getCurrentToolSlug() || 'toolbox';
                    a.download = `ToolBox_${cleanSlug}_${Date.now()}.png`;
                    a.href = url;
                    a.click();
                    URL.revokeObjectURL(url);
                    showToast('이미지가 갤러리/다운로드에 저장되었습니다!', '');
                });
            };

            // Native Web Share API Handler
            btnNative.onclick = async () => {
                const fullCanvas = ToolBoxShare.generateCardCanvas({ ...options, ratio: currentRatio });
                fullCanvas.toBlob(async (blob) => {
                    if (!blob) return;
                    const file = new File([blob], `toolbox_result.png`, { type: 'image/png' });
                    const shareUrl = ToolBoxShare.getShareUrl(options);
                    const shareData = {
                        title: options.title || 'ToolBox 결과',
                        text: `${options.title}\n${options.subtitle || ''}\n${options.quote || ''}\n지금 확인하기: ${shareUrl}`,
                        url: shareUrl
                    };
                    if (navigator.canShare && navigator.canShare({ files: [file] })) {
                        try {
                            await navigator.share({ ...shareData, files: [file] });
                            showToast('공유되었습니다!', '');
                        } catch (err) {
                            if (err.name !== 'AbortError') showToast('공유가 취소되었습니다.');
                        }
                    } else if (navigator.share) {
                        try {
                            await navigator.share(shareData);
                            showToast('공유되었습니다!', '');
                        } catch (err) {
                            if (err.name !== 'AbortError') showToast('공유가 취소되었습니다.');
                        }
                    } else {
                        // Fallback: copy link
                        await navigator.clipboard.writeText(shareData.text);
                        showToast('클립보드에 결과 멘트와 링크가 복사되었습니다!', '');
                    }
                });
            };

            // Copy Text & Link Handler
            btnCopy.onclick = async () => {
                const text = `[ToolBox] ${options.title || ''}\n${options.subtitle || ''}\n\n${options.quote || ''}\n\n바로가기: ${ToolBoxShare.getShareUrl(options)}`;
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(text);
                    } else {
                        throw new Error('clipboard unavailable');
                    }
                    showToast('결과 멘트와 바로가기 링크가 복사되었습니다!', '');
                } catch (e) {
                    // 구형/권한 차단 브라우저 폴백
                    try {
                        const ta = document.createElement('textarea');
                        ta.value = text;
                        ta.setAttribute('readonly', '');
                        ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
                        document.body.appendChild(ta);
                        ta.select();
                        const ok = document.execCommand('copy');
                        ta.remove();
                        if (!ok) throw new Error('execCommand failed');
                        showToast('결과 멘트와 바로가기 링크가 복사되었습니다!', '');
                    } catch (e2) {
                        showToast('복사에 실패했습니다. 길게 눌러 직접 복사해 주세요.');
                    }
                }
            };

            // Open Animation (QR 모듈은 로컬에서 지연 로드한 뒤 다시 그림)
            render();
            ToolBoxShare.loadQR().then((ok) => { if (ok) render(); });
            modal.classList.remove('opacity-0', 'pointer-events-none');
            modal.querySelector('.bg-slate-900').classList.remove('scale-95');
        }
    };
    window.ToolBoxShare = ToolBoxShare;

    // ===================================================================
    // [과제 2] ToolBoxSearch: Command Palette (Ctrl + K) & Chosung Search
    // ===================================================================
    const ToolBoxSearch = {
        paletteEl: null,
        toolsCache: null,
        activeIndex: 0,

        async init() {
            // Global Shortcut Ctrl + K or Cmd + K
            document.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
                    e.preventDefault();
                    ToolBoxSearch.togglePalette();
                } else if (e.key === 'Escape' && ToolBoxSearch.isOpen()) {
                    ToolBoxSearch.closePalette();
                }
            });

            // Header and Mobile Button clicks
            document.addEventListener('click', (e) => {
                const btn = e.target.closest('#header-search-btn, #mobile-search-btn');
                if (btn) {
                    e.preventDefault();
                    ToolBoxSearch.openPalette();
                }
            });
        },

        isOpen() {
            return this.paletteEl && !this.paletteEl.classList.contains('pointer-events-none');
        },

        togglePalette() {
            if (this.isOpen()) this.closePalette();
            else this.openPalette();
        },

        async openPalette(initialQuery = '') {
            if (SoundFX.isEnabled()) SoundFX.playPop();

            if (!this.paletteEl) {
                this.buildPaletteModal();
            }

            if (!this.toolsCache) {
                this.toolsCache = await getAllTools();
            }

            const input = this.paletteEl.querySelector('#cmd-palette-input');
            input.value = initialQuery;
            this.paletteEl.classList.remove('opacity-0', 'pointer-events-none');
            this.paletteEl.querySelector('.cmd-modal-card').classList.remove('scale-95', 'translate-y-4');
            setTimeout(() => input.focus(), 50);

            this.renderResults(initialQuery);
        },

        closePalette() {
            if (!this.paletteEl) return;
            this.paletteEl.classList.add('opacity-0', 'pointer-events-none');
            this.paletteEl.querySelector('.cmd-modal-card').classList.add('scale-95', 'translate-y-4');
        },

        buildPaletteModal() {
            const el = document.createElement('div');
            el.id = 'toolbox-cmd-palette';
            el.className = 'fixed inset-0 z-[10001] bg-black/70 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4 transition-all duration-200 opacity-0 pointer-events-none';
            el.innerHTML = `
                <div class="cmd-modal-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh] transform scale-95 translate-y-4 transition-all duration-200">
                    <!-- Search Input Bar -->
                    <div class="flex items-center px-5 py-4 border-b border-slate-100 dark:border-slate-800 gap-3">
                        <span class="material-symbols-outlined mi">search</span>
                        <input type="text" id="cmd-palette-input" class="w-full bg-transparent border-none outline-none text-base sm:text-lg font-bold text-slate-900 dark:text-white placeholder-slate-400" placeholder="도구 이름, 설명 또는 초성 검색 (예: ㅋㅅㅇ, ㅇㅂ, ㄷㄱ)..." autocomplete="off" spellcheck="false" />
                        <kbd class="hidden sm:inline-flex px-2 py-0.5 text-xs font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700">ESC</kbd>
                    </div>

                    <!-- Quick Action Chips (Random, Favorites) -->
                    <div class="px-5 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-xs font-bold scrollbar-none">
                        <button type="button" id="cmd-random-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-100 dark:bg-sky-950 text-primary hover:bg-sky-200 dark:hover:bg-sky-900 transition-colors whitespace-nowrap cursor-pointer">
                            <span class="material-symbols-outlined mi">shuffle</span> <span>아무 도구나 랜덤 실행</span>
                        </button>
                        <button type="button" id="cmd-fav-filter-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900 transition-colors whitespace-nowrap cursor-pointer">
                            <span>⭐</span> <span>내 즐겨찾기 도구만 보기</span>
                        </button>
                    </div>

                    <!-- Results Scroll Container -->
                    <div id="cmd-palette-results" class="flex-1 overflow-y-auto p-3 space-y-1 max-h-[50vh]">
                        <!-- Dynamic Results injected here -->
                    </div>

                    <!-- Bottom Nav Hint -->
                    <div class="px-5 py-2.5 bg-slate-50 dark:bg-slate-950/80 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        <div class="flex items-center gap-3">
                            <span>↑↓ 이동</span>
                            <span>Enter 선택</span>
                            <span>ESC 닫기</span>
                        </div>
                        <span class="font-mono">100+ Total Smart Tools</span>
                    </div>
                </div>
            `;
            document.body.appendChild(el);
            this.paletteEl = el;

            // Close on backdrop
            el.onclick = (e) => { if (e.target === el) this.closePalette(); };

            // Input Listener with Hangul Chosung
            const input = el.querySelector('#cmd-palette-input');
            input.oninput = (e) => {
                this.renderResults(e.target.value.trim());
            };

            // Keyboard Navigation (ArrowUp, ArrowDown, Enter)
            input.onkeydown = (e) => {
                const resultsContainer = el.querySelector('#cmd-palette-results');
                const items = resultsContainer.querySelectorAll('.cmd-item');
                if (items.length === 0) return;

                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.activeIndex = (this.activeIndex + 1) % items.length;
                    this.updateActiveItem(items);
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    this.activeIndex = (this.activeIndex - 1 + items.length) % items.length;
                    this.updateActiveItem(items);
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    const active = items[this.activeIndex];
                    if (active) {
                        const url = active.getAttribute('data-url');
                        if (url) window.location.href = url;
                    }
                }
            };

            // Random Quick Button
            el.querySelector('#cmd-random-btn').onclick = async () => {
                const rand = await window.ToolBoxHub.getRandomTool();
                if (rand && rand.url) window.location.href = rand.url;
            };

            // Favorites Filter Button
            el.querySelector('#cmd-fav-filter-btn').onclick = () => {
                this.renderFavoritesOnly();
            };
        },

        updateActiveItem(items) {
            items.forEach((item, idx) => {
                if (idx === this.activeIndex) {
                    item.classList.add('bg-sky-50', 'dark:bg-slate-800', 'border-primary', 'dark:border-sky-500');
                    item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                } else {
                    item.classList.remove('bg-sky-50', 'dark:bg-slate-800', 'border-primary', 'dark:border-sky-500');
                }
            });
        },

        renderResults(query) {
            const container = this.paletteEl.querySelector('#cmd-palette-results');
            if (!this.toolsCache) return;

            let filtered = [];
            const favs = ToolBoxFavorites.getFavorites();

            if (!query) {
                // Empty query: Show Recent tools & Top Picks
                const recents = ToolBoxFavorites.getRecentTools();
                let html = '';

                if (recents && recents.length > 0) {
                    html += `<div class="text-xs font-bold text-slate-400 px-3 py-1">최근 방문한 도구</div>`;
                    recents.forEach((r, idx) => {
                        html += this.renderItemHtml(r, idx);
                    });
                }

                html += `<div class="text-xs font-bold text-slate-400 px-3 py-1 mt-2">인기 추천 도구 TOP 5</div>`;
                const topPicks = this.toolsCache.slice(0, 5);
                topPicks.forEach((t, idx) => {
                    html += this.renderItemHtml(t, idx + 10);
                });

                container.innerHTML = html;
                this.activeIndex = 0;
                this.bindItemEvents(container);
                return;
            }

            const qLower = query.toLowerCase();
            const qChosung = extractChosung(query);
            const isChosungQuery = /^[ㄱ-ㅎ]+$/.test(query);

            filtered = this.toolsCache.filter(t => {
                if (isChosungQuery) {
                    return t.chosung.includes(query);
                }
                const nameMatch = t.name.toLowerCase().includes(qLower);
                const descMatch = (t.desc || '').toLowerCase().includes(qLower);
                const catMatch = (t.catName || '').toLowerCase().includes(qLower);
                return nameMatch || descMatch || catMatch || t.chosung.includes(qChosung);
            });

            if (filtered.length === 0) {
                container.innerHTML = `
                    <div class="py-12 text-center text-slate-400 flex flex-col items-center gap-2">
                        <span class="material-symbols-outlined mi">search</span>
                        <p class="font-bold text-sm text-slate-600 dark:text-slate-300">검색 결과가 없습니다.</p>
                        <p class="text-xs text-slate-400">다른 검색어나 초성을 입력해 보세요 (예: ㅋㅅㅇ, ㅇㅂ, ㄷㄱ)</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = filtered.slice(0, 20).map((t, idx) => this.renderItemHtml(t, idx)).join('');
            this.activeIndex = 0;
            this.bindItemEvents(container);
            const items = container.querySelectorAll('.cmd-item');
            this.updateActiveItem(items);
        },

        renderFavoritesOnly() {
            const container = this.paletteEl.querySelector('#cmd-palette-results');
            const favSlugs = new Set(ToolBoxFavorites.getFavorites());
            const favTools = (this.toolsCache || []).filter(t => favSlugs.has(t.slug));

            if (favTools.length === 0) {
                container.innerHTML = `
                    <div class="py-12 text-center text-slate-400 flex flex-col items-center gap-2">
                        <span class="text-3xl">⭐</span>
                        <p class="font-bold text-sm text-slate-600 dark:text-slate-300">즐겨찾기한 도구가 아직 없습니다.</p>
                        <p class="text-xs text-slate-400">도구 상세 화면에서 상단의 별(⭐) 버튼을 눌러 즐겨찾기에 추가해 보세요!</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = `<div class="text-xs font-bold text-amber-500 px-3 py-1">내 즐겨찾기 도구 (${favTools.length})</div>` +
                favTools.map((t, idx) => this.renderItemHtml(t, idx)).join('');
            this.activeIndex = 0;
            this.bindItemEvents(container);
            const items = container.querySelectorAll('.cmd-item');
            this.updateActiveItem(items);
        },

        renderItemHtml(t, idx) {
            const isFav = ToolBoxFavorites.isFavorite(t.slug);
            return `
                <div class="cmd-item flex items-center justify-between p-3 rounded-2xl border border-transparent hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer transition-all duration-150 group select-none" data-url="${t.url}" data-slug="${t.slug}">
                    <div class="flex items-center gap-3 overflow-hidden">
                        <span class="text-2xl p-2 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:scale-105 transition-transform shrink-0">${ico(t.icon)}</span>
                        <div class="overflow-hidden">
                            <div class="flex items-center gap-2">
                                <span class="font-bold text-sm text-slate-900 dark:text-white group-hover:text-primary transition-colors truncate">${t.name}</span>
                                ${t.badge ? `<span class="text-xs px-2 py-0.2 rounded-md bg-sky-100 dark:bg-sky-950 text-primary font-bold shrink-0">${t.badge}</span>` : ''}
                            </div>
                            <div class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">${t.desc || ''}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-xs text-slate-400 font-medium hidden sm:inline">${t.catName || ''}</span>
                        ${isFav ? '<span class="text-amber-500 text-sm">⭐</span>' : ''}
                    </div>
                </div>
            `;
        },

        bindItemEvents(container) {
            container.querySelectorAll('.cmd-item').forEach((item, idx) => {
                item.onclick = () => {
                    const url = item.getAttribute('data-url');
                    if (url) window.location.href = url;
                };
                item.onmouseenter = () => {
                    this.activeIndex = idx;
                    const items = container.querySelectorAll('.cmd-item');
                    this.updateActiveItem(items);
                };
            });
        }
    };
    window.ToolBoxSearch = ToolBoxSearch;

    // ===================================================================
    // [과제 3] ToolBoxFavorites: Universal Favorites & Recent Tools
    // ===================================================================
    const FAV_KEY = 'toolbox_favorites_v1';
    const RECENT_KEY = 'toolbox_recent_v1';

    const ToolBoxFavorites = {
        getFavorites() {
            try {
                return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
            } catch (e) { return []; }
        },

        isFavorite(slug) {
            if (!slug) return false;
            return this.getFavorites().includes(slug);
        },

        toggleFavorite(slug, name = '') {
            const favs = this.getFavorites();
            const idx = favs.indexOf(slug);
            let isNowFav = false;
            if (idx !== -1) {
                favs.splice(idx, 1);
                isNowFav = false;
                showToast(`'${name || slug}' 즐겨찾기에서 해제되었습니다.`, '');
            } else {
                favs.push(slug);
                isNowFav = true;
                showToast(`'${name || slug}' 즐겨찾기에 추가되었습니다!`, '⭐');
            }
            try {
                localStorage.setItem(FAV_KEY, JSON.stringify(favs));
            } catch (e) {}

            if (SoundFX.isEnabled()) SoundFX.playPop();
            this.updateHeaderStar();
            window.dispatchEvent(new CustomEvent('favorites-updated', { detail: { slug, isNowFav } }));
            return isNowFav;
        },

        getRecentTools() {
            try {
                return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
            } catch (e) { return []; }
        },

        addRecent(tool) {
            if (!tool || !tool.slug) return;
            const recents = this.getRecentTools().filter(t => t.slug !== tool.slug);
            recents.unshift({
                slug: tool.slug,
                name: tool.name,
                icon: tool.icon || 'construction',
                url: tool.url,
                catName: tool.catName || '',
                time: Date.now()
            });
            try {
                localStorage.setItem(RECENT_KEY, JSON.stringify(recents.slice(0, 6)));
            } catch (e) {}
        },

        updateHeaderStar() {
            const headerFavBtn = document.getElementById('header-fav-btn');
            if (!headerFavBtn) return;
            const slug = getCurrentToolSlug();
            if (!slug) {
                headerFavBtn.classList.add('hidden');
                return;
            }
            headerFavBtn.classList.remove('hidden');
            headerFavBtn.classList.add('flex');

            const isFav = this.isFavorite(slug);
            const icon = headerFavBtn.querySelector('span');
            if (icon) {
                icon.textContent = isFav ? 'star' : 'star_border';
                if (isFav) {
                    headerFavBtn.classList.add('text-amber-500');
                    headerFavBtn.classList.remove('text-slate-400');
                    headerFavBtn.setAttribute('title', '즐겨찾기 해제');
                } else {
                    headerFavBtn.classList.remove('text-amber-500');
                    headerFavBtn.classList.add('text-slate-400');
                    headerFavBtn.setAttribute('title', '즐겨찾기 추가');
                }
            }
        },

        async setupPageIntegration() {
            const slug = getCurrentToolSlug();
            if (!slug) return;

            // Update Header Star Button
            this.updateHeaderStar();
            const headerFavBtn = document.getElementById('header-fav-btn');
            if (headerFavBtn) {
                headerFavBtn.onclick = () => {
                    const title = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : slug;
                    ToolBoxFavorites.toggleFavorite(slug, title);
                };
            }

            // Track into Recent Tools
            const allTools = await getAllTools();
            const currentTool = allTools.find(t => t.slug === slug);
            if (currentTool) {
                this.addRecent(currentTool);
            }
        }
    };
    window.ToolBoxFavorites = ToolBoxFavorites;

    // ===================================================================
    // [과제 4] ToolBoxStreak: Daily Attendance & Fortune Cookie
    // ===================================================================
    const STREAK_KEY = 'toolbox_streak_v1';
    const FORTUNES = [
        "오늘 하루, 퇴근 10분 전 기습 회의를 완벽 차단하는 행운이 따릅니다!",
        "숨만 쉬어도 월급 계좌에 착착 쌓이는 보너스 같은 하루가 펼쳐집니다.",
        "껄끄러운 부탁을 거절해도 아무도 섭섭해하지 않는 마법의 쿠션어가 함께합니다.",
        "오늘 당신의 집중력은 100%! 퇴근 시간 칼퇴 셔터가 번개처럼 내려옵니다.",
        "가장 까다로운 보고서나 과제가 단번에 'OK 승인'을 받는 기적이 찾아옵니다!",
        "기대하지 않았던 깜짝 커피 쿠폰이나 뜻밖의 간식 복이 쏟아지는 하루입니다.",
        "어떤 난관이 와도 여유롭게 미소 지으며 '넵, 확인했습니다'로 넘길 수 있습니다.",
        "당신의 노력이 마침내 큰 인정과 보상으로 되돌아오는 터닝 포인트의 날입니다!"
    ];

    const ToolBoxStreak = {
        getStreakData() {
            try {
                return JSON.parse(localStorage.getItem(STREAK_KEY) || '{}');
            } catch (e) { return {}; }
        },

        getTodayStr() {
            const now = new Date();
            return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
        },

        getYesterdayStr() {
            const d = new Date();
            d.setDate(d.getDate() - 1);
            return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
        },

        updateBadge() {
            const badge = document.getElementById('header-streak-badge');
            if (!badge) return;
            const data = this.getStreakData();
            const today = this.getTodayStr();
            const isChecked = data.lastCheckDate === today;

            if (data.streak && data.streak > 0) {
                badge.textContent = `${data.streak}일`;
                badge.classList.remove('hidden');
                if (isChecked) {
                    badge.classList.add('bg-emerald-500');
                    badge.classList.remove('bg-rose-500');
                } else {
                    badge.classList.add('bg-rose-500');
                    badge.classList.remove('bg-emerald-500');
                }
            } else {
                badge.textContent = '1일';
                badge.classList.remove('hidden');
            }
        },

        init() {
            this.updateBadge();
            document.addEventListener('click', (e) => {
                const btn = e.target.closest('#header-streak-btn, #mobile-streak-btn');
                if (btn) {
                    e.preventDefault();
                    this.openModal();
                }
            });
        },

        async openModal() {
            if (SoundFX.isEnabled()) SoundFX.playPop();

            const data = this.getStreakData();
            const today = this.getTodayStr();
            const yesterday = this.getYesterdayStr();
            const isAlreadyChecked = data.lastCheckDate === today;

            let currentStreak = data.streak || 0;
            let totalCount = data.total || 0;

            if (!isAlreadyChecked) {
                if (data.lastCheckDate === yesterday) {
                    currentStreak += 1;
                } else {
                    currentStreak = 1;
                }
                totalCount += 1;
                data.lastCheckDate = today;
                data.streak = currentStreak;
                data.total = totalCount;
                data.fortuneIndex = Math.floor(Math.random() * FORTUNES.length);
                try {
                    localStorage.setItem(STREAK_KEY, JSON.stringify(data));
                } catch (e) {}
                this.updateBadge();
            }

            const fortuneText = FORTUNES[data.fortuneIndex || 0];
            const luckyTool = await window.ToolBoxHub.getRandomTool();

            let modal = document.getElementById('toolbox-streak-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'toolbox-streak-modal';
                modal.className = 'fixed inset-0 z-[10002] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 transition-all duration-300 opacity-0 pointer-events-none';
                document.body.appendChild(modal);
            }

            modal.innerHTML = `
                <div class="bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col p-6 sm:p-8 text-center relative text-white">
                    <canvas id="streak-confetti-canvas" class="absolute inset-0 pointer-events-none w-full h-full z-10"></canvas>
                    
                    <button type="button" id="streak-modal-close" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors z-20">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>

                    <!-- Fortune Cookie Icon Animation -->
                    <div class="relative flex justify-center mb-4 z-20">
                        <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-5xl shadow-xl shadow-amber-500/30 animate-bounce">
                            <span class="material-symbols-outlined" style="font-size:40px;line-height:1">cookie</span>
                        </div>
                    </div>

                    <div class="inline-flex items-center justify-center gap-1.5 px-4 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold mb-2 border border-amber-500/30 mx-auto z-20">
                        <span class="material-symbols-outlined mi">local_fire_department</span> <span>연속 ${currentStreak}일째 출석 완료! (누적 ${totalCount}회)</span>
                    </div>

                    <h3 class="text-2xl font-black text-white mb-2 z-20">
                        ${isAlreadyChecked ? '오늘의 포춘 쿠키 (출석 완료)' : '오늘의 출석 체크 완료!'}
                    </h3>

                    <!-- Fortune Box -->
                    <div class="my-4 p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-200 text-sm font-semibold leading-relaxed relative z-20">
                        <div class="text-xs text-amber-400 font-bold mb-1">오늘의 직장인/학생 생존 포춘</div>
                        "${fortuneText}"
                    </div>

                    <!-- Recommended Lucky Tool -->
                    ${luckyTool ? `
                        <div class="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-left mb-5 z-20 flex items-center justify-between">
                            <div class="flex items-center gap-3 overflow-hidden">
                                <span class="text-2xl p-2 rounded-xl bg-slate-700/80 shrink-0">${ico(luckyTool.icon, '')}</span>
                                <div class="overflow-hidden">
                                    <div class="text-xs text-sky-400 font-bold">오늘의 행운 추천 도구</div>
                                    <div class="font-bold text-sm text-white truncate">${luckyTool.name}</div>
                                </div>
                            </div>
                            <a href="${luckyTool.url}" class="px-3 py-1.5 rounded-lg bg-primary hover:bg-sky-500 text-white font-bold text-xs shrink-0 transition-colors">
                                바로 실행 →
                            </a>
                        </div>
                    ` : ''}

                    <!-- Action Buttons -->
                    <div class="flex flex-col sm:flex-row gap-2.5 z-20">
                        <button type="button" id="streak-share-card-btn" class="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer">
                            출석 인증 카드 공유
                        </button>
                        <button type="button" id="streak-confirm-btn" class="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 transition-colors cursor-pointer">
                            확인
                        </button>
                    </div>
                </div>
            `;

            const closeModal = () => {
                modal.classList.add('opacity-0', 'pointer-events-none');
            };
            modal.querySelector('#streak-modal-close').onclick = closeModal;
            modal.querySelector('#streak-confirm-btn').onclick = closeModal;
            modal.onclick = (e) => { if (e.target === modal) closeModal(); };

            // Share Card integration
            modal.querySelector('#streak-share-card-btn').onclick = () => {
                closeModal();
                ToolBoxShare.openModal({
                    title: `연속 ${currentStreak}일 출석 달성!`,
                    subtitle: `ToolBox 데일리 포춘 & 습관 루틴`,
                    badge: `출석 스트릭 ${currentStreak}일차`,
                    metrics: [
                        { label: '연속 출석', value: `${currentStreak}일`, highlight: true },
                        { label: '누적 출석', value: `${totalCount}회`, highlight: false }
                    ],
                    quote: fortuneText + (luckyTool ? `\n\n오늘의 행운 추천 도구: ${luckyTool.name}` : '')
                });
            };

            // Confetti Trigger
            modal.classList.remove('opacity-0', 'pointer-events-none');
            this.runConfetti(modal.querySelector('#streak-confetti-canvas'));
        },

        runConfetti(canvas) {
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const w = canvas.width = canvas.offsetWidth;
            const h = canvas.height = canvas.offsetHeight;
            const pieces = [];
            const colors = ['#f59e0b', '#38bdf8', '#10b981', '#ec4899', '#8b5cf6', '#eab308'];

            for (let i = 0; i < 40; i++) {
                pieces.push({
                    x: w / 2,
                    y: h / 3,
                    vx: (Math.random() - 0.5) * 12,
                    vy: (Math.random() - 0.7) * 12,
                    size: Math.random() * 8 + 4,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    rot: Math.random() * 360,
                    vRot: (Math.random() - 0.5) * 10
                });
            }

            let frame = 0;
            const animate = () => {
                if (frame > 60) return;
                ctx.clearRect(0, 0, w, h);
                pieces.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;
                    p.vy += 0.35; // gravity
                    p.rot += p.vRot;
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rot * Math.PI / 180);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                    ctx.restore();
                });
                frame++;
                requestAnimationFrame(animate);
            };
            requestAnimationFrame(animate);
        }
    };
    window.ToolBoxStreak = ToolBoxStreak;

    // ===================================================================
    // [과제 5] ToolBoxPWA: Smart A2HS Banner & Mobile Guide
    // ===================================================================
    let deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        ToolBoxPWA.showBanner();
    });

    const ToolBoxPWA = {
        init() {
            // Check after a brief delay
            setTimeout(() => {
                this.checkIOSPrompt();
            }, 3000);
        },

        isDismissed() {
            const until = localStorage.getItem('toolbox_pwa_dismissed_until');
            return until && Number(until) > Date.now();
        },

        dismissBanner(days = 3) {
            try {
                localStorage.setItem('toolbox_pwa_dismissed_until', String(Date.now() + days * 86400000));
            } catch (e) {}
            const b = document.getElementById('toolbox-pwa-banner');
            if (b) b.remove();
        },

        showBanner() {
            if (this.isDismissed()) return;
            if (window.matchMedia('(display-mode: standalone)').matches) return;
            // 데스크톱에서 실제 설치 프롬프트 없이 콘텐츠·버튼을 가리는 플로팅 배너는 띄우지 않는다.
            if (!deferredInstallPrompt && !/iPad|iPhone|iPod/.test(navigator.userAgent)) return;
            if (document.getElementById('toolbox-pwa-banner')) return;

            const banner = document.createElement('div');
            banner.id = 'toolbox-pwa-banner';
            // 본문/체크박스/버튼을 가리지 않도록 fixed 오버레이 대신 푸터 직전 일반 흐름(inline) 배너로 배치한다.
            banner.className = 'mx-4 sm:mx-auto max-w-md my-6 bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 border border-slate-700/80 dark:border-slate-200 px-3.5 py-2.5 rounded-2xl shadow-lg flex items-center justify-between gap-2.5 animate-fade-in-up';
            banner.innerHTML = `
                <div class="flex items-center gap-2.5 overflow-hidden">
                    <div class="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shrink-0 shadow-md">
                        <span class="material-symbols-outlined" style="font-size:22px;line-height:1">construction</span>
                    </div>
                    <div class="overflow-hidden">
                        <div class="font-extrabold text-xs truncate">ToolBox 앱 홈 화면 추가</div>
                        <div class="text-xs text-slate-300 dark:text-slate-600 truncate">설치 용량 0MB • 1초 만에 실행</div>
                    </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" id="pwa-install-action-btn" class="px-3 py-1.5 rounded-xl bg-primary hover:bg-sky-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer whitespace-nowrap">
                        앱 설치
                    </button>
                    <button type="button" id="pwa-install-close-btn" class="p-1 text-slate-400 hover:text-white dark:hover:text-slate-900 rounded-lg transition-colors cursor-pointer" aria-label="닫기">
                        <span class="material-symbols-outlined mi">close</span>
                    </button>
                </div>
            `;
            const footerAnchor = document.getElementById('footer-placeholder') || document.querySelector('footer');
            if (footerAnchor && footerAnchor.parentNode) {
                footerAnchor.parentNode.insertBefore(banner, footerAnchor);
            } else {
                document.body.appendChild(banner);
            }

            banner.querySelector('#pwa-install-action-btn').onclick = async () => {
                if (deferredInstallPrompt) {
                    deferredInstallPrompt.prompt();
                    const choice = await deferredInstallPrompt.userChoice;
                    if (choice.outcome === 'accepted') {
                        showToast('ToolBox 앱이 홈 화면에 추가되었습니다!', '');
                    }
                    deferredInstallPrompt = null;
                } else {
                    this.showManualGuide();
                }
                banner.remove();
            };

            banner.querySelector('#pwa-install-close-btn').onclick = () => {
                this.dismissBanner(3);
            };
        },

        checkIOSPrompt() {
            if (this.isDismissed()) return;
            const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
            const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

            if (isIOS && !isStandalone) {
                this.showBanner();
            }
        },

        showManualGuide() {
            showToast('브라우저 메뉴에서 [홈 화면에 추가]를 눌러주세요!', '', 4000);
        }
    };
    window.ToolBoxPWA = ToolBoxPWA;

    // ===================================================================
    // ToolBoxFeedback: User Tool Suggestion & Idea Box
    // ===================================================================
    const ToolBoxFeedback = {
        modalEl: null,

        openModal(prefillCategory = '') {
            if (window.SoundFX && window.SoundFX.isEnabled()) window.SoundFX.playPop();
            if (!this.modalEl) {
                this.buildModal();
            }
            if (prefillCategory) {
                const catSelect = this.modalEl.querySelector('#feedback-cat');
                if (catSelect) catSelect.value = prefillCategory;
            }
            this.modalEl.classList.remove('opacity-0', 'pointer-events-none');
            const card = this.modalEl.querySelector('.feedback-modal-card');
            if (card) card.classList.remove('scale-95');
        },

        closeModal() {
            if (!this.modalEl) return;
            this.modalEl.classList.add('opacity-0', 'pointer-events-none');
            const card = this.modalEl.querySelector('.feedback-modal-card');
            if (card) card.classList.add('scale-95');
        },

        buildModal() {
            const el = document.createElement('div');
            el.id = 'toolbox-feedback-modal';
            el.className = 'fixed inset-0 z-[10002] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 transition-all duration-200 opacity-0 pointer-events-none';
            const lang = typeof getActiveLang === 'function' ? getActiveLang() : 'ko';
            const isEn = lang === 'en';

            el.innerHTML = `
                <div class="feedback-modal-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col transform scale-95 transition-all duration-200">
                    <!-- Modal Header -->
                    <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                        <div class="flex items-center gap-2.5">
                            <span class="material-symbols-outlined mi">lightbulb</span>
                            <div>
                                <h3 class="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white" data-lang-ko="이런 도구 만들어주세요!" data-lang-en="Suggest a New Tool!">
                                    ${isEn ? 'Suggest a New Tool!' : '이런 도구 만들어주세요!'}
                                </h3>
                                <p class="text-xs text-slate-500 dark:text-slate-400" data-lang-ko="원하시는 도구 아이디어를 남겨주시면 빠르게 검토 후 무료로 제작합니다." data-lang-en="Tell us your idea and we will build it as a free tool!">
                                    ${isEn ? 'Tell us your idea and we will build it as a free tool!' : '원하시는 도구 아이디어를 남겨주시면 빠르게 검토 후 무료로 제작합니다.'}
                                </p>
                            </div>
                        </div>
                        <button type="button" id="feedback-modal-close" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"><span class="material-symbols-outlined mi">close</span></button>
                    </div>

                    <!-- Modal Body Form -->
                    <form id="feedback-form" class="p-6 space-y-4 text-sm">
                        <div>
                            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1" data-lang-ko="카테고리 분야" data-lang-en="Category">
                                ${isEn ? 'Category' : '카테고리 분야'}
                            </label>
                            <select id="feedback-cat" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-primary outline-none">
                                <option value="cat01-work">K-직장인 생존 키트</option>
                                <option value="cat02-public">공직 & 행정 생존기</option>
                                <option value="cat03-campus">캠퍼스 & Z세대</option>
                                <option value="cat04-military">밀리터리 & 국방</option>
                                <option value="cat05-sns">SNS & 인플루언서</option>
                                <option value="cat06-tech">AI & 미래 테크</option>
                                <option value="cat07-mind">심리 & 멘탈 케어</option>
                                <option value="cat08-sf">SF & 공상 상상</option>
                                <option value="cat09-daily">일상 생활 밀착</option>
                                <option value="cat10-play">킬링타임 & 플레이</option>
                                <option value="other">기타 자유 아이디어</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1" data-lang-ko="원하시는 도구 이름 (아이디어)" data-lang-en="Tool Idea Title">
                                ${isEn ? 'Tool Idea Title' : '원하시는 도구 이름 (아이디어)'}
                            </label>
                            <input type="text" id="feedback-title" required class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary outline-none" placeholder="${isEn ? 'e.g. Salary take-home calculator, Pet age converter' : '예: 2026 연봉 실수령액 역산기, 강아지 나이 계산기'}" />
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1" data-lang-ko="어떤 기능이 있으면 좋겠나요?" data-lang-en="Details & How it works">
                                ${isEn ? 'Details & How it works' : '어떤 기능이 있으면 좋겠나요?'}
                            </label>
                            <textarea id="feedback-desc" rows="3" required class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary outline-none" placeholder="${isEn ? 'Describe key features, inputs and expected outputs...' : '필요한 입력값, 계산 공식, 또는 겪고 계신 불편한 점을 자유롭게 적어주세요.'}"></textarea>
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1" data-lang-ko="이메일 (선택 - 출시 알림용)" data-lang-en="Email (Optional, for notifications)">
                                ${isEn ? 'Email (Optional, for notifications)' : '이메일 (선택 - 출시 알림용)'}
                            </label>
                            <input type="email" id="feedback-email" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary outline-none" placeholder="name@example.com" />
                        </div>

                        <div class="pt-2 flex flex-col gap-2">
                            <button type="submit" class="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black rounded-xl text-sm transition-all shadow-lg shadow-amber-500/20 cursor-pointer active:scale-98">
                                ${ico('rocket_launch','mi')} ${isEn ? 'Submit Tool Suggestion' : '도구 제작 건의 제출하기'}
                            </button>
                            <div class="flex items-center justify-between text-xs text-slate-400 px-1 pt-1">
                                <span>개인정보는 안전하게 보호됩니다.</span>
                                <a href="mailto:support@leadmeta.xyz?subject=[ToolBox 도구 건의]" class="hover:text-primary transition-colors">이메일 직접 문의 →</a>
                            </div>
                        </div>
                    </form>
                </div>
            `;

            document.body.appendChild(el);
            this.modalEl = el;

            // Events
            el.querySelector('#feedback-modal-close').onclick = () => this.closeModal();
            el.onclick = (e) => { if (e.target === el) this.closeModal(); };

            const form = el.querySelector('#feedback-form');
            form.onsubmit = (e) => {
                e.preventDefault();
                const cat = el.querySelector('#feedback-cat').value;
                const title = el.querySelector('#feedback-title').value.trim();
                const desc = el.querySelector('#feedback-desc').value.trim();
                const email = el.querySelector('#feedback-email').value.trim();

                if (!title || !desc) return;

                const suggestion = {
                    id: 'sug_' + Date.now(),
                    category: cat,
                    title,
                    description: desc,
                    email,
                    createdAt: new Date().toISOString()
                };

                try {
                    const list = JSON.parse(localStorage.getItem('toolbox_user_suggestions_v1') || '[]');
                    list.unshift(suggestion);
                    localStorage.setItem('toolbox_user_suggestions_v1', JSON.stringify(list.slice(0, 50)));
                } catch (err) {}

                if (window.SoundFX && window.SoundFX.isEnabled()) window.SoundFX.playSuccess();
                if (typeof showToast === 'function') {
                    showToast(isEn ? 'Thank you! Your idea has been received!' : '소중한 아이디어가 접수되었습니다! 빠르게 검토하여 제작하겠습니다.', '', 3500);
                }

                form.reset();
                this.closeModal();
            };
        }
    };
    window.ToolBoxFeedback = ToolBoxFeedback;

    // ===================================================================
    // 9. Auto Initializer on DOM Ready
    // ===================================================================
    function initFramework() {
        ThemeEngine.init();
        watchShellLuminance();

        // Mount Header
        fetchAndMount('header.html', ['header-placeholder', 'header', 'site-header'], (headerEl) => {
            setupNavDropdowns(headerEl);
            setupMobileMenu(headerEl);
            setupHeaderActions(headerEl);

            setupMegaMenuTabs(headerEl);
            if (window.applyLanguage) {
                window.applyLanguage(getActiveLang(), true);
            }

            // Init Header integrations
            ToolBoxFavorites.setupPageIntegration();
            ToolBoxStreak.updateBadge();
        });

        // Mount Footer
        fetchAndMount('footer.html', ['footer-placeholder', 'footer', 'site-footer']);

        // Mount Global Floating Quick Nav Dock
        setupGlobalFloatingDock();

        // Mount Tool Screen Related Switcher
        setupToolScreenSwitcher();

        // Init Universal Modules
        ToolBoxSearch.init();
        ToolBoxStreak.init();
        ToolBoxPWA.init();
        ToolBoxFavorites.setupPageIntegration();
    }

    if (document.readyState !== 'loading') {
        initFramework();
    } else {
        document.addEventListener('DOMContentLoaded', initFramework);
    }
})();

// Register PWA Service Worker for instant loading & offline support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

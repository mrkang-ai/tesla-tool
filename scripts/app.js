document.addEventListener("DOMContentLoaded", function() {
    const loadHTML = (url, elementId, callback) => {
        fetch(url, { cache: 'no-cache' })
            .then(response => response.text())
            .then(data => {
                let element = document.getElementById(elementId);
                if (!element) {
                    // Fallback to alternative IDs
                    if (elementId === 'header-placeholder') element = document.getElementById('header');
                    if (elementId === 'footer-placeholder') element = document.getElementById('footer');
                    if (elementId === 'header') element = document.getElementById('header-placeholder');
                    if (elementId === 'footer') element = document.getElementById('footer-placeholder');
                }
                if (element) {
                    element.innerHTML = data;
                }
                if (callback) {
                    callback();
                }
            })
            .catch(error => console.error(`Error loading ${url}:`, error));
    };

    const initializeDropdowns = () => {
        const dropdowns = document.querySelectorAll('.dropdown, .fw-dropdown');
        dropdowns.forEach(dropdown => {
            const button = dropdown.querySelector('.dropbtn');
            const content = dropdown.querySelector('.dropdown-content, .fw-dropdown-menu');

            if (button && content) {
                button.addEventListener('click', (event) => {
                    event.stopPropagation();
                    const isAlreadyOpen = content.classList.contains('show') || content.classList.contains('is-active');
                    // Close all dropdowns first
                    document.querySelectorAll('.dropdown-content.show, .fw-dropdown-menu.is-active').forEach(openDropdown => {
                        openDropdown.classList.remove('show', 'is-active');
                    });
                    // If it wasn't already open, show it
                    if (!isAlreadyOpen) {
                        content.classList.add('show', 'is-active');
                    }
                });

                // Close on link click
                content.querySelectorAll('a').forEach(link => {
                    link.addEventListener('click', () => {
                        content.classList.remove('show', 'is-active');
                    });
                });

                // Close button inside dropdown
                const closeBtn = content.querySelector('.dropdown-close-btn');
                if (closeBtn) {
                    closeBtn.addEventListener('click', (event) => {
                        event.stopPropagation();
                        content.classList.remove('show', 'is-active');
                    });
                }
            }
        });

        // Close when clicking outside
        window.addEventListener('click', (event) => {
            if (!event.target.closest('.dropdown, .fw-dropdown')) {
                document.querySelectorAll('.dropdown-content.show, .fw-dropdown-menu.is-active').forEach(openDropdown => {
                    openDropdown.classList.remove('show', 'is-active');
                });
            }
        });

        // Close on ESC key
        window.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                document.querySelectorAll('.dropdown-content.show, .fw-dropdown-menu.is-active').forEach(openDropdown => {
                    openDropdown.classList.remove('show', 'is-active');
                });
            }
        });
    };

    const setupShareButtons = () => {
        const copyLinkBtn = document.getElementById('copy-link-btn');
        if (copyLinkBtn) {
            copyLinkBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(window.location.href)
                    .then(() => alert('Page URL copied to clipboard!'))
                    .catch(err => console.error('Failed to copy: ', err));
            });
        }

        const snsShareBtn = document.getElementById('sns-share-btn');
        if (snsShareBtn) {
            snsShareBtn.addEventListener('click', () => {
                if (navigator.share) {
                    navigator.share({
                        title: document.title,
                        text: document.querySelector('meta[name="description"]')?.content || document.title,
                        url: window.location.href,
                    })
                    .then(() => console.log('Successful share'))
                    .catch((error) => console.log('Error sharing', error));
                } else {
                    alert('Web Share API is not supported in this browser.');
                }
            });
        }
    };

    const setupMobileMenu = () => {
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileMenuIcon = document.getElementById('mobile-menu-icon');

        if (!mobileMenuBtn || !mobileMenu) return;

        const toggleMenu = (forceShow) => {
            const isCurrentlyHidden = mobileMenu.classList.contains('hidden');
            const shouldOpen = typeof forceShow === 'boolean' ? forceShow : isCurrentlyHidden;

            if (shouldOpen) {
                mobileMenu.classList.remove('hidden');
                if (mobileMenuIcon) mobileMenuIcon.textContent = 'close';
                mobileMenuBtn.setAttribute('aria-expanded', 'true');
            } else {
                mobileMenu.classList.add('hidden');
                if (mobileMenuIcon) mobileMenuIcon.textContent = 'menu';
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        };

        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (event) => {
            if (!event.target.closest('#mobile-menu') && !event.target.closest('#mobile-menu-btn')) {
                toggleMenu(false);
            }
        });

        // Close mobile menu when clicking any link inside it
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                toggleMenu(false);
            });
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                toggleMenu(false);
            }
        });
    };

    const updateCurrentServiceName = () => {
        const serviceNameElement = document.getElementById('current-service-name');
        if (!serviceNameElement) return;

        const path = window.location.pathname;
        const navDropdown = document.querySelector('.nav-dropdown');
        if (!navDropdown) return;

        const navLinks = navDropdown.querySelectorAll('.dropdown-content a');
        let currentServiceLink = null;

        navLinks.forEach(link => {
            if (path.includes(link.getAttribute('href'))) {
                currentServiceLink = link;
            }
        });

        const lang = document.documentElement.lang || 'ko';
        let serviceName;

        if (currentServiceLink) {
            serviceName = currentServiceLink.getAttribute(lang === 'en' ? 'data-lang-en' : 'data-lang-ko');
        } else {
            // Default to 'Menu' if on the main page
            const menuButton = navDropdown.querySelector('.dropbtn span');
            serviceName = menuButton ? menuButton.getAttribute(lang === 'en' ? 'data-lang-en' : 'data-lang-ko') : '';
        }
        serviceNameElement.textContent = serviceName;
    };
    
    // Expose the function to be called from language.js
    window.updateCurrentServiceName = updateCurrentServiceName;

    const basePath = '/';

    
    // =========================================================================
    // Favorites (⭐) Storage & Filter System
    // =========================================================================
    const FAV_STORAGE_KEY = 'toolbox_favorites_v1';

    const getFavorites = () => {
        try {
            const raw = localStorage.getItem(FAV_STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    };

    const saveFavorites = (favs) => {
        try {
            localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favs));
        } catch (e) {}
    };

    const updateFavoritesBadge = () => {
        const badge = document.getElementById('fav-count-badge');
        if (!badge) return;
        const favs = getFavorites();
        if (favs.length > 0) {
            badge.textContent = favs.length;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    };

    const getCardSlug = (card) => {
        const href = card.getAttribute('href') || '';
        const clean = href.replace(/\/index\.html$/, '').replace(/^\/+|\/+$/g, '');
        const parts = clean.split('/');
        return parts[parts.length - 1] || '';
    };

    const setupFavoriteStars = () => {
        const cards = document.querySelectorAll('.portal-card');
        const favs = new Set(getFavorites());

        cards.forEach(card => {
            const slug = getCardSlug(card);
            if (!slug) return;

            card.classList.add('relative');

            let starBtn = card.querySelector('.fav-star-btn');
            const isFav = favs.has(slug);

            if (!starBtn) {
                starBtn = document.createElement('button');
                starBtn.type = 'button';
                starBtn.className = 'fav-star-btn absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 shadow-sm border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center transition-all z-20 cursor-pointer hover:scale-110 active:scale-95';
                starBtn.setAttribute('aria-label', '즐겨찾기 토글');
                starBtn.setAttribute('title', isFav ? '즐겨찾기 해제' : '즐겨찾기 추가');

                starBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    if (window.SoundFX && window.SoundFX.playPop) window.SoundFX.playPop();

                    const currentFavs = getFavorites();
                    const idx = currentFavs.indexOf(slug);
                    if (idx !== -1) {
                        currentFavs.splice(idx, 1);
                    } else {
                        currentFavs.push(slug);
                    }
                    saveFavorites(currentFavs);

                    setupFavoriteStars();
                    updateFavoritesBadge();

                    // If currently on favorites filter, trigger filter update
                    const favFilterBtn = document.getElementById('filter-favorites-btn');
                    if (favFilterBtn && favFilterBtn.classList.contains('active')) {
                        const evt = new CustomEvent('filter-favorites-updated');
                        window.dispatchEvent(evt);
                    }
                });

                card.appendChild(starBtn);
            }

            if (isFav) {
                starBtn.innerHTML = '<span class="material-symbols-outlined text-base leading-none text-amber-500 fill-1">star</span>';
                starBtn.classList.add('text-amber-500');
                starBtn.setAttribute('title', '즐겨찾기 해제');
            } else {
                starBtn.innerHTML = '<span class="material-symbols-outlined text-base leading-none text-slate-400 hover:text-amber-500">star_border</span>';
                starBtn.classList.remove('text-amber-500');
                starBtn.setAttribute('title', '즐겨찾기 추가');
            }
        });

        updateFavoritesBadge();
    };

    const setupPortalSearchAndFilters = () => {
        const searchInput = document.getElementById('portal-search-input');
        const clearBtn = document.getElementById('search-clear-btn');
        const categoryBar = document.getElementById('category-filter-bar');
        const noResults = document.getElementById('no-search-results');
        const cards = document.querySelectorAll('.portal-card');

        if (!searchInput && !categoryBar) return;

        let currentCategory = 'all';
        let currentQuery = '';

        const filterItems = () => {
            let visibleCount = 0;
            const q = currentQuery.trim().toLowerCase();
            const arcadeShowcase = document.getElementById('arcade-showcase');

            cards.forEach(card => {
                const category = card.getAttribute('data-category') || '';
                const keywords = (card.getAttribute('data-keywords') || '').toLowerCase();
                const textContent = card.innerText.toLowerCase();

                let matchesCategory = false;
                if (currentCategory === 'all') {
                    matchesCategory = true;
                } else if (currentCategory === 'favorites') {
                    const favs = getFavorites();
                    const slug = getCardSlug(card);
                    matchesCategory = favs.includes(slug);
                } else if (currentCategory.startsWith('cat')) {
                    matchesCategory = category.split(' ').includes(currentCategory) || card.closest(`#group-${currentCategory}`) !== null;
                } else {
                    matchesCategory = category.split(' ').includes(currentCategory);
                }

                const matchesQuery = !q || keywords.includes(q) || textContent.includes(q);

                if (matchesCategory && matchesQuery) {
                    card.classList.remove('hidden');
                    visibleCount++;
                } else {
                    card.classList.add('hidden');
                }
            });

            // Hide/show each tool group section based on active filter and search query
            const groupSections = document.querySelectorAll('.tool-group-section');
            groupSections.forEach(section => {
                const groupAttr = section.getAttribute('data-group') || '';
                const visibleInGroup = section.querySelectorAll('.portal-card:not(.hidden)');
                
                let shouldShowSection = false;
                if (currentCategory === 'all') {
                    shouldShowSection = visibleInGroup.length > 0;
                } else if (currentCategory.startsWith('cat')) {
                    shouldShowSection = (groupAttr === currentCategory) && visibleInGroup.length > 0;
                } else if (currentCategory === 'games') {
                    shouldShowSection = (groupAttr === 'games') && visibleInGroup.length > 0;
                } else {
                    shouldShowSection = false;
                }

                if (shouldShowSection) {
                    section.classList.remove('hidden');
                } else {
                    section.classList.add('hidden');
                }
            });

            // Handle cat-extra-cards visibility based on search and category selection
            const extraContainers = document.querySelectorAll('.cat-extra-cards');
            extraContainers.forEach(container => {
                const section = container.closest('.tool-group-section');
                const groupAttr = section ? section.getAttribute('data-group') : '';
                const toggleBtn = section ? section.querySelector(`.btn-toggle-extra[data-target="${container.id}"]`) : null;
                const icon = toggleBtn ? toggleBtn.querySelector('.material-symbols-outlined') : null;
                const label = toggleBtn ? toggleBtn.querySelector('.toggle-label') : null;

                if (q) {
                    const visibleInside = container.querySelectorAll('.portal-card:not(.hidden)');
                    if (visibleInside.length > 0) {
                        container.classList.remove('hidden');
                    }
                } else if (currentCategory.startsWith('cat') && groupAttr === currentCategory) {
                    container.classList.remove('hidden');
                    if (toggleBtn) {
                        toggleBtn.setAttribute('aria-expanded', 'true');
                        if (icon) icon.textContent = 'expand_less';
                        if (label) label.textContent = '도구 접기';
                    }
                } else if (currentCategory === 'all') {
                    if (!q) {
                        container.classList.add('hidden');
                        if (toggleBtn) {
                            toggleBtn.setAttribute('aria-expanded', 'false');
                            if (icon) icon.textContent = 'expand_more';
                            if (label) label.textContent = '나머지 7개 도구 펼쳐보기 (더보기)';
                        }
                    }
                }
            });

            // Synchronize Arcade Showcase if category is selected
            if (arcadeShowcase) {
                if (currentCategory.startsWith('cat')) {
                    const catIndex = parseInt(currentCategory.replace('cat', ''), 10) - 1;
                    if (window.selectArcadeCategory && catIndex >= 0 && catIndex < 10) {
                        window.selectArcadeCategory(catIndex);
                    }
                    arcadeShowcase.classList.remove('hidden');
                } else if (currentCategory === 'all' && !q) {
                    arcadeShowcase.classList.remove('hidden');
                } else if (q || currentCategory === 'tests' || currentCategory === 'guides') {
                    arcadeShowcase.classList.add('hidden');
                }
            }

            // Hide/show guide section heading if in specific filter or empty
            const guidesSection = document.getElementById('guides');
            if (guidesSection) {
                if (currentCategory !== 'all' && currentCategory !== 'guides') {
                    guidesSection.classList.add('hidden');
                } else {
                    const visibleGuides = guidesSection.querySelectorAll('.portal-card:not(.hidden)');
                    if (visibleGuides.length === 0 && q) {
                        guidesSection.classList.add('hidden');
                    } else {
                        guidesSection.classList.remove('hidden');
                    }
                }
            }

            // Hide/show tests section heading if in specific filter or empty
            const testsSection = document.getElementById('tests');
            if (testsSection) {
                if (currentCategory !== 'all' && currentCategory !== 'tests') {
                    testsSection.classList.add('hidden');
                } else {
                    const visibleTests = testsSection.querySelectorAll('.portal-card:not(.hidden)');
                    if (visibleTests.length === 0 && q) {
                        testsSection.classList.add('hidden');
                    } else {
                        testsSection.classList.remove('hidden');
                    }
                }
            }

            const favEmpty = document.getElementById('favorites-empty-state');
            const tools100Section = document.getElementById('tools-100');

            if (currentCategory === 'favorites') {
                const favs = getFavorites();
                if (favs.length === 0) {
                    if (favEmpty) favEmpty.classList.remove('hidden');
                    if (noResults) noResults.classList.add('hidden');
                    if (tools100Section) tools100Section.classList.add('hidden');
                    if (arcadeShowcase) arcadeShowcase.classList.add('hidden');
                } else {
                    if (favEmpty) favEmpty.classList.add('hidden');
                    if (visibleCount === 0 && noResults) {
                        noResults.classList.remove('hidden');
                    } else if (noResults) {
                        noResults.classList.add('hidden');
                    }
                    if (tools100Section) tools100Section.classList.add('hidden');
                    if (arcadeShowcase) arcadeShowcase.classList.add('hidden');
                }
            } else {
                if (favEmpty) favEmpty.classList.add('hidden');
                if (tools100Section && (currentCategory === 'all' || currentCategory.startsWith('cat'))) {
                    tools100Section.classList.remove('hidden');
                } else if (tools100Section) {
                    tools100Section.classList.add('hidden');
                }
                if (noResults) {
                    if (visibleCount === 0) {
                        noResults.classList.remove('hidden');
                    } else {
                        noResults.classList.add('hidden');
                    }
                }
            }
        };

        const dropdown = document.getElementById('portal-search-dropdown');
        const renderSearchDropdown = (rawQ) => {
            if (!dropdown) return;
            const q = (rawQ || '').trim().toLowerCase();
            if (!q) {
                dropdown.innerHTML = '';
                dropdown.classList.add('hidden');
                return;
            }
            const matches = [];
            cards.forEach((card) => {
                const titleEl = card.querySelector('h3, h4') || card.querySelector('.font-bold');
                const linkEl = card.tagName === 'A' ? card : card.querySelector('a[href]');
                const href = linkEl ? linkEl.getAttribute('href') : '';
                if (!href) return;
                const title = (titleEl ? titleEl.textContent : '').replace(/\s+/g, ' ').trim();
                const keywords = (card.getAttribute('data-keywords') || '').toLowerCase();
                const fullText = (card.textContent || '').toLowerCase() + ' ' + keywords;
                if (title && (title.toLowerCase().includes(q) || fullText.includes(q))) {
                    const catRaw = (card.getAttribute('data-category') || '').trim().split(/\s+/);
                    const cat = catRaw[catRaw.length - 1] || '';
                    matches.push({ title, href, cat });
                }
            });
            const top = matches.slice(0, 8);
            if (!top.length) {
                dropdown.innerHTML = `<div class="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">일치하는 도구가 없습니다.</div>`;
            } else {
                dropdown.innerHTML = top.map((m) =>
                    `<a href="${m.href}" class="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-sky-50 dark:hover:bg-slate-800 border-b border-slate-100 dark:border-slate-800 last:border-b-0 transition-colors">
                        <span class="font-semibold text-slate-900 dark:text-white truncate">${m.title}</span>
                        <span class="text-xs font-mono text-slate-400 shrink-0">${m.cat}</span>
                    </a>`
                ).join('');
            }
            dropdown.classList.remove('hidden');
        };

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                currentQuery = e.target.value;
                if (clearBtn) {
                    if (currentQuery.length > 0) {
                        clearBtn.classList.remove('hidden');
                    } else {
                        clearBtn.classList.add('hidden');
                    }
                }
                filterItems();
                renderSearchDropdown(currentQuery);
            });
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && dropdown) {
                    dropdown.classList.add('hidden');
                } else if (e.key === 'Enter' && dropdown && !dropdown.classList.contains('hidden')) {
                    const first = dropdown.querySelector('a[href]');
                    if (first) {
                        e.preventDefault();
                        window.location.href = first.getAttribute('href');
                    }
                }
            });
            document.addEventListener('click', (e) => {
                if (dropdown && !dropdown.contains(e.target) && e.target !== searchInput) {
                    dropdown.classList.add('hidden');
                }
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                    currentQuery = '';
                    clearBtn.classList.add('hidden');
                    filterItems();
                    renderSearchDropdown('');
                    searchInput.focus();
                }
            });
        }

        if (categoryBar) {
            const buttons = categoryBar.querySelectorAll('.category-btn');
            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    buttons.forEach(b => {
                        b.classList.remove('active', 'bg-primary', 'bg-sky-600', 'text-white');
                        b.classList.add('bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
                    });
                    btn.classList.add('active', 'bg-sky-600', 'text-white');
                    btn.classList.remove('bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');

                    currentCategory = btn.getAttribute('data-filter') || 'all';
                    filterItems();
                });
            });
        }

        // Setup accordion toggle buttons for extra cards in each category
        const toggleButtons = document.querySelectorAll('.btn-toggle-extra');
        toggleButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-target');
                const targetEl = document.getElementById(targetId);
                if (!targetEl) return;

                const isHidden = targetEl.classList.contains('hidden');
                const icon = btn.querySelector('.material-symbols-outlined');
                const label = btn.querySelector('.toggle-label');

                const lang = document.documentElement.lang || 'ko';
                if (isHidden) {
                    targetEl.classList.remove('hidden');
                    btn.setAttribute('aria-expanded', 'true');
                    if (icon) icon.textContent = 'expand_less';
                    if (label) label.textContent = lang === 'en' ? 'Collapse Tools' : '도구 접기';
                } else {
                    targetEl.classList.add('hidden');
                    btn.setAttribute('aria-expanded', 'false');
                    if (icon) icon.textContent = 'expand_more';
                    if (label) label.textContent = lang === 'en' ? 'Expand Remaining 7 Tools' : '나머지 7개 도구 펼쳐보기 (더보기)';
                }
            });
        });

        window.addEventListener('languagechange', (e) => {
            const lang = e.detail.lang || 'ko';
            document.querySelectorAll('.btn-toggle-extra').forEach(btn => {
                const isExpanded = btn.getAttribute('aria-expanded') === 'true';
                const label = btn.querySelector('.toggle-label');
                if (label) {
                    label.textContent = isExpanded 
                        ? (lang === 'en' ? 'Collapse Tools' : '도구 접기')
                        : (lang === 'en' ? 'Expand Remaining 7 Tools' : '나머지 7개 도구 펼쳐보기 (더보기)');
                }
            });
        });

        window.addEventListener('filter-favorites-updated', () => {
            filterItems();
        });
        window.refreshPortalFilters = filterItems;
    };

    setupPortalSearchAndFilters();
    setupFavoriteStars();

    const setupSoundToggle = () => {
        const soundBtns = document.querySelectorAll('.sound-toggle-btn');
        soundBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (window.SoundFX) {
                    window.SoundFX.toggle();
                }
            });
        });
        if (window.SoundFX) {
            window.SoundFX.updateUI();
        }
    };

    const setupMegaMenuTabs = () => {
        const tabs = document.querySelectorAll('.mega-cat-tab');
        const panels = document.querySelectorAll('.mega-cat-panel');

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
    };

    // Framework core handles header/footer and soundfx mounting safely
    if (window.applyLanguage) {
        window.applyLanguage(localStorage.getItem('language') || 'ko', true);
    } else {
        updateCurrentServiceName();
    }



    // 3D Parallax Tilt & Dynamic Glare Engine
    const setup3DTiltCards = () => {
        const cards = document.querySelectorAll('.tilt-card, [data-tilt]');
        if (!cards.length) return;

        // Skip on touch-only small screens
        const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
        if (isTouchDevice && window.innerWidth < 768) return;

        cards.forEach(card => {
            let glare = card.querySelector('.tilt-glare');
            if (!glare) {
                glare = document.createElement('div');
                glare.className = 'tilt-glare';
                card.appendChild(glare);
            }

            let animationFrameId = null;

            const handleMouseMove = (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const maxTilt = 8; // degrees
                const rotateX = ((centerY - y) / centerY) * maxTilt;
                const rotateY = ((x - centerX) / centerX) * maxTilt;

                if (animationFrameId) cancelAnimationFrame(animationFrameId);

                animationFrameId = requestAnimationFrame(() => {
                    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
                    
                    const glareX = (x / rect.width) * 100;
                    const glareY = (y / rect.height) * 100;
                    glare.style.opacity = '1';
                    glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 65%)`;
                });
            };

            const handleMouseLeave = () => {
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
                glare.style.opacity = '0';
            };

            card.addEventListener('mousemove', handleMouseMove);
            card.addEventListener('mouseleave', handleMouseLeave);
        });
    };

    // Initialize 3D cards
    setup3DTiltCards();
    window.setup3DTiltCards = setup3DTiltCards;
});


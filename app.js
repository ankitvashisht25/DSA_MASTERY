/* ============================================
   DSA MASTERY — App Logic (No Auth)
   ============================================ */

(function () {
    'use strict';

    // --- State ---
    let currentDay = null;
    let completedDays = new Set(JSON.parse(localStorage.getItem('dsa-completed') || '[]'));
    let theme = localStorage.getItem('dsa-theme') || 'dark';

    // --- DOM ---
    const $ = (sel) => document.querySelector(sel);

    const sidebar = $('#sidebar');
    const sidebarOverlay = $('#sidebar-overlay');
    const sidebarClose = $('#sidebar-close');
    const hamburger = $('#hamburger');
    const nav = $('#nav');
    const landing = $('#landing');
    const landingStats = $('#landing-stats');
    const landingGrid = $('#landing-grid');
    const content = $('#content');
    const contentInner = $('#content-inner');
    const dayMeta = $('#day-meta');
    const bottomNav = $('#bottom-nav');
    const toc = $('#toc');
    const tocList = $('#toc-list');
    const topbarInfo = $('#topbar-info');
    const progressBar = $('#progress-bar');
    const progressText = $('#progress-text');
    const btnStart = $('#btn-start');
    const btnPrev = $('#btn-prev');
    const btnNext = $('#btn-next');
    const btnComplete = $('#btn-complete');
    const scrollTopBtn = $('#scroll-top');
    const searchInput = $('#search-input');
    const searchModal = $('#search-modal');
    const searchModalInput = $('#search-modal-input');
    const searchModalResults = $('#search-modal-results');
    const themeToggle = $('#theme-toggle');
    const themeLabel = $('#theme-label');

    // ============================================
    // MARKED + HIGHLIGHT.JS
    // ============================================
    const langDisplayNames = {
        java: 'Java', js: 'JavaScript', javascript: 'JavaScript',
        python: 'Python', py: 'Python', cpp: 'C++', c: 'C',
        html: 'HTML', css: 'CSS', sql: 'SQL', bash: 'Bash',
        shell: 'Shell', json: 'JSON', xml: 'XML', text: 'Text',
        plaintext: 'Text', typescript: 'TypeScript', ts: 'TypeScript',
    };

    if (typeof markedHighlight !== 'undefined') {
        marked.use(markedHighlight.markedHighlight({
            langPrefix: 'hljs language-',
            highlight(code, lang) {
                if (lang && hljs.getLanguage(lang)) {
                    return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
                }
                return hljs.highlightAuto(code).value;
            }
        }));
    }
    marked.setOptions({ gfm: true, breaks: true });

    // ============================================
    // SVG ICONS
    // ============================================
    const ICONS = {
        clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
        code: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
        problems: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
        copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>',
    };

    // ============================================
    // GAMIFICATION
    // ============================================
    function getProgressMessage() {
        const c = completedDays.size;
        if (c === 0) return 'Start your journey!';
        if (c <= 3) return 'Great start! Keep it up!';
        if (c <= 7) return 'One week strong!';
        if (c <= 14) return 'Halfway warrior!';
        if (c <= 21) return 'Unstoppable momentum!';
        if (c <= 29) return 'Almost there. Finish strong!';
        return 'DSA Master! You did it!';
    }

    function getRank() {
        const c = completedDays.size;
        if (c === 0) return { name: 'Beginner', color: 'var(--text-tertiary)' };
        if (c <= 5) return { name: 'Learner', color: 'var(--blue)' };
        if (c <= 10) return { name: 'Explorer', color: 'var(--cyan)' };
        if (c <= 15) return { name: 'Builder', color: 'var(--green)' };
        if (c <= 20) return { name: 'Warrior', color: 'var(--yellow)' };
        if (c <= 25) return { name: 'Expert', color: 'var(--accent)' };
        if (c <= 29) return { name: 'Champion', color: '#ff7b72' };
        return { name: 'DSA Master', color: '#ffd700' };
    }

    // ============================================
    // THEME
    // ============================================
    function applyTheme(t) {
        theme = t;
        document.documentElement.setAttribute('data-theme', t);
        localStorage.setItem('dsa-theme', t);
        themeLabel.textContent = t === 'dark' ? 'Dark Mode' : 'Light Mode';
    }
    themeToggle.addEventListener('click', () => applyTheme(theme === 'dark' ? 'light' : 'dark'));

    // ============================================
    // SIDEBAR NAV
    // ============================================
    function buildNav() {
        const weeks = {};
        const weekNames = { 1: 'Week 1 — Foundations', 2: 'Week 2 — Core Structures', 3: 'Week 3 — Linear & Trees', 4: 'Week 4 — Trees & Graphs', 5: 'Week 5 — DP & Greedy', 6: 'Week 6 — Advanced & Finale' };

        DSA_DAYS.forEach(d => { if (!weeks[d.week]) weeks[d.week] = []; weeks[d.week].push(d); });

        let html = '';
        for (const [wn, days] of Object.entries(weeks)) {
            html += `<div class="nav-week" data-week="${wn}">
                <div class="nav-week-header" onclick="this.parentElement.classList.toggle('collapsed')">
                    <span>${weekNames[wn] || 'Week ' + wn}</span><span class="chevron">▾</span>
                </div>
                <div class="nav-week-items">
                    ${days.map(d => `<div class="nav-item ${completedDays.has(d.day) ? 'completed' : ''}" data-day="${d.day}">
                        <span class="nav-item-text">${d.title}</span>
                        <span class="nav-item-day">${d.day}</span>
                        <span class="nav-item-check">✓</span>
                    </div>`).join('')}
                </div>
            </div>`;
        }
        nav.innerHTML = html;
        nav.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => { loadDay(parseInt(item.dataset.day)); closeSidebar(); });
        });
    }

    // ============================================
    // LANDING PAGE
    // ============================================
    function buildLanding() {
        const totalCode = DSA_DAYS.reduce((s, d) => s + d.codeExamples, 0);
        const totalProblems = DSA_DAYS.reduce((s, d) => s + d.problems, 0);
        const totalTime = DSA_DAYS.reduce((s, d) => s + d.readingTime, 0);

        landingStats.innerHTML = `
            <div class="stat"><span class="stat-num">30</span><span class="stat-label">Days</span></div>
            <div class="stat"><span class="stat-num">${totalCode}</span><span class="stat-label">Code Examples</span></div>
            <div class="stat"><span class="stat-num">${totalProblems}+</span><span class="stat-label">Problems</span></div>
            <div class="stat"><span class="stat-num">${Math.round(totalTime / 60)}h</span><span class="stat-label">Content</span></div>
        `;

        const weekNames = { 1: 'Week 1 — Foundations', 2: 'Week 2 — Core Structures', 3: 'Week 3 — Linear & Trees', 4: 'Week 4 — Trees & Graphs', 5: 'Week 5 — DP & Greedy', 6: 'Week 6 — Advanced & Finale' };
        let currentWeek = 0;
        let html = '';

        DSA_DAYS.forEach(d => {
            if (d.week !== currentWeek) {
                currentWeek = d.week;
                html += `<div class="week-label">${weekNames[d.week] || 'Week ' + d.week}</div>`;
            }
            const done = completedDays.has(d.day);
            html += `<div class="day-card ${done ? 'completed' : ''}" data-day="${d.day}">
                <div class="day-card-top">
                    <span class="day-card-num">Day ${d.day}</span>
                    <span class="day-card-diff ${d.difficulty}">${d.difficulty}</span>
                </div>
                <div class="day-card-title">${d.title}</div>
                <div class="day-card-tags">${d.tags.slice(0, 3).map(t => `<span class="day-card-tag">${t}</span>`).join('')}</div>
                <div class="day-card-footer">
                    <span>${ICONS.clock} ${d.readingTime}m</span>
                    <span>${ICONS.code} ${d.codeExamples}</span>
                    <span>${ICONS.problems} ${d.problems}</span>
                </div>
            </div>`;
        });
        landingGrid.innerHTML = html;

        landingGrid.querySelectorAll('.day-card').forEach(card => {
            card.addEventListener('click', () => loadDay(parseInt(card.dataset.day)));
        });
    }

    // ============================================
    // LOAD DAY
    // ============================================
    function loadDay(dayNum) {
        const day = DSA_DAYS.find(d => d.day === dayNum);
        if (!day) return;

        currentDay = dayNum;
        window.location.hash = `day-${dayNum}`;

        landing.classList.add('hidden');
        content.classList.add('visible');

        // Day metadata bar
        dayMeta.classList.add('visible');
        dayMeta.innerHTML = `
            <span class="day-meta-badge ${day.difficulty}">${day.difficulty}</span>
            <span class="day-meta-item">${ICONS.clock} ${day.readingTime} min read</span>
            <span class="day-meta-item">${ICONS.code} ${day.codeExamples} examples</span>
            <span class="day-meta-item">${ICONS.problems} ${day.problems} problems</span>
            <div class="day-meta-tags">${day.tags.map(t => `<span class="day-meta-tag">${t}</span>`).join('')}</div>
        `;

        // Render markdown
        contentInner.innerHTML = marked.parse(day.content);

        // Highlight fallback
        contentInner.querySelectorAll('pre code:not(.hljs)').forEach(block => hljs.highlightElement(block));

        // Enhance code blocks
        contentInner.querySelectorAll('pre').forEach(pre => {
            const code = pre.querySelector('code');
            if (!code) return;

            const langMatch = code.className.match(/language-(\w+)/);
            const rawLang = langMatch ? langMatch[1] : '';
            const displayLang = langDisplayNames[rawLang.toLowerCase()] || rawLang.toUpperCase() || 'CODE';

            const toolbar = document.createElement('div');
            toolbar.className = 'code-toolbar';

            const langLabel = document.createElement('div');
            langLabel.className = 'code-toolbar-lang';
            const dot = document.createElement('span');
            dot.className = 'code-lang-dot';
            const langColors = { java: '#e76f00', javascript: '#f7df1e', python: '#3776ab', 'c++': '#00599c', html: '#e34f26', css: '#1572b6', bash: '#4eaa25', json: '#6b7280' };
            dot.style.background = langColors[displayLang.toLowerCase()] || 'var(--accent)';
            langLabel.appendChild(dot);
            langLabel.appendChild(document.createTextNode(displayLang));

            const copyBtn = document.createElement('button');
            copyBtn.className = 'code-copy-btn';
            copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(code.textContent).then(() => {
                    copyBtn.innerHTML = `${ICONS.check}<span>Copied!</span>`;
                    copyBtn.classList.add('copied');
                    setTimeout(() => { copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`; copyBtn.classList.remove('copied'); }, 2000);
                });
            });

            toolbar.appendChild(langLabel);
            toolbar.appendChild(copyBtn);
            pre.insertBefore(toolbar, pre.firstChild);

            // Line numbers
            const lines = code.textContent.split('\n');
            if (lines.length > 3) {
                pre.classList.add('has-line-numbers');
                const lineNums = document.createElement('div');
                lineNums.className = 'line-numbers';
                lineNums.setAttribute('aria-hidden', 'true');
                const count = lines[lines.length - 1] === '' ? lines.length - 1 : lines.length;
                for (let i = 1; i <= count; i++) lineNums.appendChild(document.createElement('span'));
                pre.appendChild(lineNums);
            }
        });

        // Bottom nav
        buildBottomNav(dayNum);

        // Topbar
        topbarInfo.innerHTML = `<span class="topbar-category">${day.category}</span><span class="topbar-title">Day ${day.day}: ${day.title}</span>`;

        nav.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', parseInt(item.dataset.day) === dayNum));
        btnPrev.disabled = dayNum <= 1;
        btnNext.disabled = dayNum >= 30;
        updateCompleteButton();
        buildToc();
        window.scrollTo({ top: 0, behavior: 'instant' });
        toc.classList.add('visible');
    }

    // ============================================
    // BOTTOM NAVIGATION
    // ============================================
    function buildBottomNav(dayNum) {
        const prev = DSA_DAYS.find(d => d.day === dayNum - 1);
        const next = DSA_DAYS.find(d => d.day === dayNum + 1);

        let html = '';
        if (prev) {
            html += `<div class="bottom-nav-card prev" data-day="${prev.day}">
                <div class="bottom-nav-label">← Previous</div>
                <div class="bottom-nav-title">Day ${prev.day}: ${prev.title}</div>
                <span class="bottom-nav-diff ${prev.difficulty}">${prev.difficulty}</span>
            </div>`;
        } else {
            html += '<div></div>';
        }
        if (next) {
            html += `<div class="bottom-nav-card next" data-day="${next.day}">
                <div class="bottom-nav-label">Next →</div>
                <div class="bottom-nav-title">Day ${next.day}: ${next.title}</div>
                <span class="bottom-nav-diff ${next.difficulty}">${next.difficulty}</span>
            </div>`;
        }

        bottomNav.innerHTML = html;
        bottomNav.classList.add('visible');
        bottomNav.querySelectorAll('.bottom-nav-card').forEach(card => {
            card.addEventListener('click', () => loadDay(parseInt(card.dataset.day)));
        });
    }

    // ============================================
    // TOC
    // ============================================
    function buildToc() {
        const headings = contentInner.querySelectorAll('h2, h3');
        let html = '';
        headings.forEach((h, i) => {
            const id = 'heading-' + i;
            h.id = id;
            html += `<li><a href="#${id}" class="${h.tagName === 'H3' ? 'toc-h3' : ''}">${h.textContent}</a></li>`;
        });
        tocList.innerHTML = html;
        tocList.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById(link.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }

    function updateTocHighlight() {
        if (!currentDay) return;
        const headings = contentInner.querySelectorAll('h2, h3');
        const links = tocList.querySelectorAll('a');
        let activeIndex = 0;
        headings.forEach((h, i) => { if (h.getBoundingClientRect().top <= 80) activeIndex = i; });
        links.forEach((link, i) => link.classList.toggle('active', i === activeIndex));
    }

    // ============================================
    // PROGRESS
    // ============================================
    function saveProgress() {
        localStorage.setItem('dsa-completed', JSON.stringify([...completedDays]));
    }

    function updateProgress() {
        const count = completedDays.size;
        const rank = getRank();
        progressBar.style.width = (count / 30 * 100) + '%';
        progressText.innerHTML = `<span style="color:${rank.color};font-weight:600">${rank.name}</span> · ${count}/30 · ${getProgressMessage()}`;
        saveProgress();
        nav.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('completed', completedDays.has(parseInt(item.dataset.day))));
        // Refresh landing card states
        landingGrid.querySelectorAll('.day-card').forEach(card => {
            card.classList.toggle('completed', completedDays.has(parseInt(card.dataset.day)));
        });
    }

    function updateCompleteButton() {
        if (!currentDay) return;
        const done = completedDays.has(currentDay);
        btnComplete.classList.toggle('is-completed', done);
        btnComplete.querySelector('span').textContent = done ? 'Completed' : 'Mark Complete';
    }

    btnComplete.addEventListener('click', () => {
        if (!currentDay) return;
        if (completedDays.has(currentDay)) completedDays.delete(currentDay);
        else completedDays.add(currentDay);
        updateProgress();
        updateCompleteButton();
    });

    // ============================================
    // NAV
    // ============================================
    btnPrev.addEventListener('click', () => { if (currentDay > 1) loadDay(currentDay - 1); });
    btnNext.addEventListener('click', () => { if (currentDay < 30) loadDay(currentDay + 1); });
    btnStart.addEventListener('click', () => {
        const firstIncomplete = DSA_DAYS.find(d => !completedDays.has(d.day));
        loadDay(firstIncomplete ? firstIncomplete.day : 1);
    });

    function openSidebar() { sidebar.classList.add('open'); sidebarOverlay.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeSidebar() { sidebar.classList.remove('open'); sidebarOverlay.classList.remove('open'); document.body.style.overflow = ''; }
    hamburger.addEventListener('click', openSidebar);
    sidebarClose.addEventListener('click', closeSidebar);
    sidebarOverlay.addEventListener('click', closeSidebar);

    // ============================================
    // SEARCH
    // ============================================
    searchInput.addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase().trim();
        nav.querySelectorAll('.nav-item').forEach(item => {
            const text = item.querySelector('.nav-item-text').textContent.toLowerCase();
            item.style.display = (!q || text.includes(q) || item.dataset.day.includes(q)) ? '' : 'none';
        });
        if (q) nav.querySelectorAll('.nav-week').forEach(w => w.classList.remove('collapsed'));
    });

    function openSearchModal() {
        searchModal.classList.add('open');
        searchModalInput.value = '';
        searchModalInput.focus();
        searchModalResults.innerHTML = '<div class="search-no-results">Type to search across all 30 days...</div>';
    }
    function closeSearchModal() { searchModal.classList.remove('open'); }

    let searchDebounce;
    searchModalInput.addEventListener('input', (e) => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => performSearch(e.target.value), 150);
    });

    function performSearch(raw) {
        const q = raw.toLowerCase().trim();
        if (!q || q.length < 2) { searchModalResults.innerHTML = '<div class="search-no-results">Type at least 2 characters...</div>'; return; }

        const results = [];
        for (const day of DSA_DAYS) {
            const tagMatch = day.tags.some(t => t.toLowerCase().includes(q));
            if (tagMatch) results.push({ day: day.day, title: day.title, snippet: `Tags: ${day.tags.join(', ')}`, priority: 1 });

            const lines = day.content.split('\n');
            for (const line of lines) {
                if (line.toLowerCase().includes(q)) {
                    const snippet = line.replace(/[#*`_\[\]]/g, '').trim();
                    if (snippet.length > 5) results.push({ day: day.day, title: day.title, snippet: snippet.substring(0, 120), priority: 2 });
                    if (results.length >= 25) break;
                }
            }
            if (results.length >= 25) break;
        }

        results.sort((a, b) => a.priority - b.priority);
        if (!results.length) { searchModalResults.innerHTML = '<div class="search-no-results">No results found.</div>'; return; }

        const qr = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        searchModalResults.innerHTML = results.slice(0, 15).map(r => `
            <div class="search-result-item" data-day="${r.day}">
                <span class="search-result-day">Day ${r.day}</span>
                <div>
                    <div class="search-result-title">${r.title}</div>
                    <div class="search-result-snippet">${r.snippet.replace(qr, '<mark>$1</mark>')}</div>
                </div>
            </div>
        `).join('');

        searchModalResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => { loadDay(parseInt(item.dataset.day)); closeSearchModal(); });
        });
    }

    searchModal.addEventListener('click', (e) => { if (e.target === searchModal) closeSearchModal(); });

    // ============================================
    // KEYBOARD
    // ============================================
    document.addEventListener('keydown', (e) => {
        if ((e.key === '/' && !e.ctrlKey && !e.metaKey) || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
            if (document.activeElement.tagName === 'INPUT') return;
            e.preventDefault(); openSearchModal();
        }
        if (e.key === 'Escape') closeSearchModal();
        if (currentDay && !searchModal.classList.contains('open') && document.activeElement.tagName !== 'INPUT') {
            if (e.key === 'ArrowLeft' && currentDay > 1) { e.preventDefault(); loadDay(currentDay - 1); }
            if (e.key === 'ArrowRight' && currentDay < 30) { e.preventDefault(); loadDay(currentDay + 1); }
        }
    });

    // ============================================
    // SCROLL
    // ============================================
    window.addEventListener('scroll', () => {
        scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
        updateTocHighlight();
    });
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ============================================
    // HASH NAV
    // ============================================
    function checkHash() {
        const hash = window.location.hash;
        const match = hash.match(/^#day-(\d+)$/);
        if (match) { const n = parseInt(match[1]); if (n >= 1 && n <= 30) { loadDay(n); return; } }

        // If we're currently viewing a day and hash is an in-page anchor, do nothing
        if (currentDay && hash && hash !== '#') return;

        // Empty hash or no hash → go to landing
        showLanding();
    }

    function showLanding() {
        landing.classList.remove('hidden');
        content.classList.remove('visible');
        toc.classList.remove('visible');
        dayMeta.classList.remove('visible');
        bottomNav.classList.remove('visible');
        topbarInfo.innerHTML = '';
        currentDay = null;
    }

    window.addEventListener('hashchange', checkHash);

    // Intercept in-content anchor clicks (markdown links like [text](#section))
    contentInner.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        e.preventDefault();
        const targetId = link.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // ============================================
    // INIT
    // ============================================
    function init() {
        applyTheme(theme);
        buildNav();
        buildLanding();
        updateProgress();
        checkHash();
    }
    init();
})();

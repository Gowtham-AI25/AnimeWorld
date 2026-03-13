


function set_card_data(data){
    let card_grid = document.querySelector('.content-drama-grid');
    let cards = '';
    data.results.forEach(element => {
        cards+=`
                <div class="drama-card">
                    <div class="drama-card-image-wrapper">
                        <img src="${element.image_url}" alt="${element.title}" class="drama-card-image">
                        <div class="drama-card-overlay">
                            <a href="card.html" class="play-button"><i class="fas fa-play"></i></a>
                        </div>
                        <span class="drama-badge status-ongoing">Ongoing</span>
                        <span class="drama-quality">HD</span>
                    </div>
                    <div class="drama-card-content">
                        <h3 class="drama-card-title"><a href="card.html">${element.title}</a></h3>
                        <p class="drama-card-meta">J-Anime • ${element.year}</p>
                        <div class="drama-card-rating"><i class="fas fa-star"></i> ${element.score}</div>
                    </div>
                </div>
        `
    });
    card_grid.innerHTML=cards;

}

async function fetchContent(type) {
    console.log('Fetching content for type:', type);
    const response=await fetch(type);
    if(response.ok){
        const data=await response.json();
        return data;
    }else{
        console.error('Error fetching content:', response.status);
    }
}



document.addEventListener('DOMContentLoaded', function () {
    console.log("hello world")

    // ── 1. URL PARAMS ────────────────────────────────────
    const P       = new URLSearchParams(window.location.search);
    const type    = (P.get('type')   || '').toLowerCase();
    const letter  = (P.get('letter') || '').toLowerCase();
    const search  =  P.get('s')      || '';
    const sort    =  P.get('sort')   || 'latest';
    const page    =  Math.max(1, parseInt(P.get('page')) || 1);
    const genre   =  P.get('genre') || '';
    const country =  P.get('country') || '';
    const year    =  P.get('year') || '';
    const status  =  P.get('status') || '';


    // ── 2. PAGE TITLE + BREADCRUMB ───────────────────────
    const TITLES = {
        kdrama:  ['K-Drama List',     'fas fa-film'],
        cdrama:  ['C-Drama List',     'fas fa-video'],
        jdrama:  ['J-Drama List',     'fas fa-play-circle'],
        movies:  ['Movies',           'fas fa-ticket-alt'],
        variety: ['Variety Shows',    'fas fa-star'],
        adv_search: ['Advanced Search',   'fas fa-search']

    };

    const titleEl  = document.getElementById('page-main-title');
    const breadEl  = document.getElementById('breadcrumb-label');

    function setTitle(label, icon) {
        if (titleEl) titleEl.innerHTML = `<i class="${icon}"></i> ${label}`;
        if (breadEl) breadEl.textContent = label;
        document.title = `${label} — MyAsianTV`;
    }

    if (search) {
        setTitle(`Results for "${search}"`, 'fas fa-search');
    } else if (genre && country && year && status) {
        setTitle('Advanced Search', 'fas fa-search');
    } else if (letter && letter !== 'all') {
        setTitle(`Dramas — "${letter.toUpperCase()}"`, 'fas fa-font');
    } else if (TITLES[type]) {
        setTitle(...TITLES[type]);
    }
    // else keep whatever the HTML has (default K-Drama List)

    // ── 3. ACTIVE NAV LINK ───────────────────────────────
    document.querySelectorAll('.nav-link').forEach(a => {
        a.classList.remove('active');
        const h = a.getAttribute('href') || '';
        if (type && h.includes(`type=${type}`)) a.classList.add('active');
    });

    // ── 4. ACTIVE A-Z BUTTON ─────────────────────────────
    document.querySelectorAll('.az-btn').forEach(btn => {
        btn.classList.remove('active');
        const h = btn.getAttribute('href') || '';
        if (!letter || letter === 'all') {
            if (h.includes('letter=all')) btn.classList.add('active');
        } else {
            // exact match: letter=x, but not letter=all or letter=xy…
            const m = h.match(/[?&]letter=([^&]+)/);
            if (m && m[1] === letter) btn.classList.add('active');
        }
    });

    // ── 5. SORT SELECT SYNC ──────────────────────────────
    const sortSel = document.querySelector('.sort-select');
    if (sortSel) {
        const opt = sortSel.querySelector(`option[value="${sort}"]`);
        if (opt) opt.selected = true;
        sortSel.addEventListener('change', function () {
            const np = new URLSearchParams(window.location.search);
            np.set('sort', this.value);
            np.set('page', '1');
            window.location.search = np.toString();
        });
    }

    // ── 6. PAGINATION ────────────────────────────────────
    const TOTAL      = 1240;
    const PER_PAGE   = 30;
    const totalPages = Math.ceil(TOTAL / PER_PAGE);

    function buildUrl(p) {
        const np = new URLSearchParams(window.location.search);
        np.set('page', p);
        return '?' + np.toString();
    }

    // Prev button
    const prevBtn = document.querySelector('.page-btn.page-prev');
    if (prevBtn) {
        if (page <= 1) {
            prevBtn.classList.add('disabled');
            prevBtn.removeAttribute('href');
        } else {
            prevBtn.classList.remove('disabled');
            prevBtn.setAttribute('href', buildUrl(page - 1));
        }
    }

    // Next button
    const nextBtn = document.querySelector('.page-btn.page-next');
    if (nextBtn) {
        if (page >= totalPages) {
            nextBtn.classList.add('disabled');
            nextBtn.removeAttribute('href');
        } else {
            nextBtn.classList.remove('disabled');
            nextBtn.setAttribute('href', buildUrl(page + 1));
        }
    }

    // Numbered page links
    document.querySelectorAll('.page-num').forEach(btn => {
        btn.classList.remove('active');
        const n = parseInt(btn.textContent.trim());
        if (!isNaN(n)) {
            if (n === page) { btn.classList.add('active'); btn.setAttribute('aria-current', 'page'); }
            btn.setAttribute('href', buildUrl(n));
        }
    });

    // ── 7. RESULT COUNT ──────────────────────────────────
    const start  = (page - 1) * PER_PAGE + 1;
    const end    = Math.min(page * PER_PAGE, TOTAL);
    const rcEl   = document.querySelector('.content-result-count');
    if (rcEl) rcEl.innerHTML = `Showing <strong>${start}–${end}</strong> of <strong>${TOTAL.toLocaleString()}</strong> results`;

    const pgInfo = document.querySelector('.pagination-info');
    if (pgInfo) pgInfo.innerHTML = `Page <strong>${page}</strong> of <strong>${totalPages}</strong> — ${TOTAL.toLocaleString()} total dramas`;

    // ── 8. SEARCH INPUT PRE-FILL ─────────────────────────
    const searchInput = document.querySelector('.search-input');
    const searchForm  = document.querySelector('.search-form');
    if (searchForm) searchForm.setAttribute('action', 'content_display.html');
    if (searchInput && search) searchInput.value = search;
    if (searchForm) {
        searchForm.addEventListener('submit', e => {
            if (searchInput && !searchInput.value.trim()) { e.preventDefault(); searchInput.focus(); }
        });
    }

    // Also wire advanced-search form action
    const advForm = document.querySelector('.adv-search-form');
    if (advForm) {
        advForm.setAttribute('action', 'content_display.html');
        // Pre-select any existing filter values from URL
        ['genre','country','year','status'].forEach(name => {
            const v = P.get(name);
            if (v) { const s = advForm.querySelector(`[name="${name}"]`); if (s) s.value = v; }
        });
    }

    // ── 9. DARK MODE ─────────────────────────────────────
    const darkToggle = document.querySelector('.dark-mode-toggle');
    const htmlEl     = document.documentElement;

    function applyDarkIcon(isDark) {
        if (!darkToggle) return;
        const ic = darkToggle.querySelector('i');
        if (!ic) return;
        ic.classList.toggle('fa-sun',  isDark);
        ic.classList.toggle('fa-moon', !isDark);
    }
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') { htmlEl.classList.add('dark'); applyDarkIcon(true); }
    if (darkToggle) {
        darkToggle.addEventListener('click', () => {
            htmlEl.classList.toggle('dark');
            const dark = htmlEl.classList.contains('dark');
            localStorage.setItem('theme', dark ? 'dark' : 'light');
            applyDarkIcon(dark);
        });
    }

    // ── 10. MOBILE MENU ──────────────────────────────────
    const menuBtn = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const ic = menuBtn.querySelector('i');
            if (ic) { ic.classList.toggle('fa-bars'); ic.classList.toggle('fa-times'); }
        });
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            const ic = menuBtn && menuBtn.querySelector('i');
            if (ic) { ic.classList.add('fa-bars'); ic.classList.remove('fa-times'); }
        }
    });

    // ── 11. SCROLL TO TOP ────────────────────────────────
    const topBtn = document.createElement('button');
    topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    topBtn.className = 'scroll-to-top';
    topBtn.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(topBtn);
    window.addEventListener('scroll', () => topBtn.classList.toggle('show', window.pageYOffset > 300));
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ── 12. IMAGE ERRORS ─────────────────────────────────
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function () {
            if (!this.dataset.errorHandled) {
                this.dataset.errorHandled = 'true';
                this.src = 'https://placehold.co/200x300/e2e8f0/94a3b8?text=No+Image';
            }
        });
    });

    // ── 13. FOOTER YEAR + HEADER SHADOW ──────────────────
    const yr = document.querySelector('.footer-info p:last-child');
    if (yr) yr.textContent = `© ${new Date().getFullYear()} MyAsianTv. All rights reserved.`;

    const deb = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
    window.addEventListener('scroll', deb(() => {
        const h = document.querySelector('.header-container');
        if (h) h.style.boxShadow = window.pageYOffset > 10 ? '0 2px 10px rgba(0,0,0,0.12)' : '0 1px 3px rgba(0,0,0,0.08)';
    }, 10));

    window.addEventListener('load', () => document.body.classList.add('loaded'));

    console.log('%c MyAsianTV — Browse ', 'background:#eab308;color:#111827;font-size:14px;font-weight:700;padding:6px 12px;border-radius:4px;');
    console.log(`%c type=${type||'—'} | letter=${letter||'—'} | sort=${sort} | page=${page}`, 'font-size:11px;color:#6b7280;');
});


// async function to fecth content from api

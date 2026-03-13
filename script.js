// =========================================================
// script.js  —  index.html
// Covers: slider · dark mode · mobile menu · search ·
//         scroll-to-top · lazy loading · image errors
// =========================================================

// Load the endpoint.json file present at path myasiantv\endpoint.json

let endpoints = {
  "baseUrl": "http://127.0.0.1:8000",
  "routes": {
    "home": "/anime/home/home_content",
    "recent": "/anime/home/recent",
    "trending": "/anime/home/trending",
    "search": "/anime/search",
    "details": "/anime/",
    "home_page": "/anime/home/home_content"
  }
}


function create_recent_card(data){
    return `
        <div class="drama-card">
                                <div class="drama-card-image-wrapper">
                                    <img src= ${data.image_url} alt=${data.title} class="drama-card-image">
                                    <div class="drama-card-overlay">
                                        <a href="card.html" class="play-button">
                                            <i class="fas fa-play"></i>
                                        </a>
                                    </div>
                                    <span class="drama-badge">Ep ${data.episodes ? data.episodes : "N/A"}</span>
                                    <span class="drama-quality">HD</span>
                                </div>
                                <div class="drama-card-content">
                                    <h3 class="drama-card-title">
                                        <a href="card.html">${data.title}</a>
                                    </h3>
                                    <p class="drama-card-meta">J-Anime • ${data.year}</p>
                                    <div class="drama-card-rating">
                                        <i class="fas fa-star"></i> ${data.score}
                                    </div>
                                </div>
        </div>
    `
}

function  create_trend_card(data) {
    return `
        <div class="drama-card">
                                <div class="drama-card-image-wrapper">
                                    <img src=${data.image_url} alt=${data.title} class="drama-card-image">
                                    <div class="drama-card-overlay">
                                        <a href="card.html" class="play-button">
                                            <i class="fas fa-play"></i>
                                        </a>
                                    </div>
                                    <span class="drama-badge trending">🔥 Trending</span>
                                    <span class="drama-quality">HD</span>
                                </div>
                                <div class="drama-card-content">
                                    <h3 class="drama-card-title">
                                        <a href="card.html">${data.title}</a>
                                    </h3>
                                    <p class="drama-card-meta">J-Anime • ${data.year}</p>
                                    <div class="drama-card-rating">
                                        <i class="fas fa-star"></i> ${data.score}
                                    </div>
                                </div>
        </div>    `
    
}

function create_top_rated_card(data){
    return `                    <div class="sidebar-item">
                                    <div class="sidebar-rank">1</div>
                                    <img src=${data.image_url} alt=${data.title} class="sidebar-img">
                                    <div class="sidebar-info">
                                        <a href="card.html" class="sidebar-link">${data.title}</a>
                                        <p class="sidebar-meta">J-Anime • ${data.year}</p>
                                        <div class="sidebar-rating">
                                            <i class="fas fa-star"></i> 9.1
                                        </div>
                                    </div>
                                </div>`
}

function create_Letest_update_card(data){
    return `
                                <div class="compact-item">
                                    <img src=${data.image_url} alt=${data.title} class="compact-img" data-error-handled="true">
                                    <div class="compact-info">
                                        <a href="card.html" class="compact-link">${data.title} (${data.year})</a>
                                        <p class="compact-meta">Genres: ${data.genres.join(', ')}</p>
                                    </div>
                                </div>
    `
}

async function get_data(url) {
    try{
    const response = await fetch(url); 
    if (response.ok){
        const data = await response.json();
        return data;
    }
    else{
        console.error("Failed to fetch data status:", response.status);
    }
}catch(error){
    console.error("Error while fetching data:", error)
}
}



async function load_home_page() {

    const homeUrl = endpoints.baseUrl + endpoints.routes.home_page;

    const homedata = await get_data(homeUrl);

    const container = document.querySelectorAll('.drama-grid');
    const sidebar_container = document.querySelectorAll('.sidebar-list');

    const top_rated_container = sidebar_container[0];
    const letest_update_container = sidebar_container[1];

    const recent_container = container[0];
    const trending_container = container[1];

    let recent_html = "";
    let trend_html = "";

    let top_rated_html = "";
    let letest_update_html = "";



    homedata['fresh'].forEach(data => {
        recent_html += create_recent_card(data);
    });

    homedata['trending'].forEach(data => {
        trend_html += create_trend_card(data);
    });

    homedata['fresh'].slice(0, 5).forEach(data => {
        top_rated_html += create_top_rated_card(data);
    });

    homedata['trending'].forEach(data => {
        letest_update_html += create_Letest_update_card(data);
    });

    recent_container.innerHTML = recent_html;
    trending_container.innerHTML = trend_html;
    top_rated_container.innerHTML = top_rated_html;
    letest_update_container.innerHTML = letest_update_html;
}

load_home_page();

document.addEventListener('DOMContentLoaded', function () {

    // ── SLIDER ───────────────────────────────────────────
    const slides  = document.querySelectorAll('.slider-slide');
    const dots    = document.querySelectorAll('.slider-dot');
    const prevBtn = document.querySelector('.slider-control.prev');
    const nextBtn = document.querySelector('.slider-control.next');
    let cur = 0, timer;

    function showSlide(i) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        if (slides[i]) slides[i].classList.add('active');
        if (dots[i])   dots[i].classList.add('active');
    }
    function goNext() { cur = (cur + 1) % slides.length; showSlide(cur); }
    function goPrev() { cur = (cur - 1 + slides.length) % slides.length; showSlide(cur); }
    function start()  { timer = setInterval(goNext, 5000); }
    function stop()   { clearInterval(timer); }

    if (nextBtn) nextBtn.addEventListener('click', () => { stop(); goNext(); start(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { stop(); goPrev(); start(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { stop(); cur = i; showSlide(i); start(); }));

    const sliderWrap = document.querySelector('.slider-container');
    if (sliderWrap) { sliderWrap.addEventListener('mouseenter', stop); sliderWrap.addEventListener('mouseleave', start); }
    if (slides.length) { showSlide(0); start(); }

    // Keyboard: left / right arrows for slider
    document.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft'  && slides.length) { stop(); goPrev(); start(); }
        if (e.key === 'ArrowRight' && slides.length) { stop(); goNext(); start(); }
        if (e.key === 'Escape') closeMobileMenu();
    });

    // ── DARK MODE ────────────────────────────────────────
    const darkToggle = document.querySelector('.dark-mode-toggle');
    const html       = document.documentElement;

    function applyDarkIcon(isDark) {
        if (!darkToggle) return;
        const ic = darkToggle.querySelector('i');
        if (!ic) return;
        ic.classList.toggle('fa-sun',  isDark);
        ic.classList.toggle('fa-moon', !isDark);
    }

    const saved = localStorage.getItem('theme');
    if (saved === 'dark') { html.classList.add('dark'); applyDarkIcon(true); }

    if (darkToggle) {
        darkToggle.addEventListener('click', () => {
            html.classList.toggle('dark');
            const dark = html.classList.contains('dark');
            localStorage.setItem('theme', dark ? 'dark' : 'light');
            applyDarkIcon(dark);
        });
    }

    // ── MOBILE MENU ──────────────────────────────────────
    const menuBtn = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    function closeMobileMenu() {
        if (!navMenu) return;
        navMenu.classList.remove('active');
        const ic = menuBtn && menuBtn.querySelector('i');
        if (ic) { ic.classList.add('fa-bars'); ic.classList.remove('fa-times'); }
    }

    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const ic = menuBtn.querySelector('i');
            if (ic) { ic.classList.toggle('fa-bars'); ic.classList.toggle('fa-times'); }
        });
    }

    // ── SEARCH → redirect to content_display ────────────
    const searchForm  = document.querySelector('.search-form');
    const searchInput = document.querySelector('.search-input');
    if (searchForm) {
        searchForm.setAttribute('action', 'content_display.html');
        searchForm.addEventListener('submit', e => {
            if (searchInput && !searchInput.value.trim()) { e.preventDefault(); searchInput.focus(); }
        });
    }

    // ── SCROLL TO TOP ────────────────────────────────────
    const topBtn = document.createElement('button');
    topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    topBtn.className = 'scroll-to-top';
    topBtn.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(topBtn);
    window.addEventListener('scroll', () => topBtn.classList.toggle('show', window.pageYOffset > 300));
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ── LAZY LOADING ─────────────────────────────────────
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries, o) => {
            entries.forEach(en => {
                if (en.isIntersecting) {
                    const img = en.target;
                    if (img.dataset.src) img.src = img.dataset.src;
                    img.classList.add('loaded');
                    o.unobserve(img);
                }
            });
        });
        document.querySelectorAll('img[loading="lazy"]').forEach(img => obs.observe(img));
    }

    // ── IMAGE ERRORS ─────────────────────────────────────
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function () {
            if (!this.dataset.errorHandled) {
                this.dataset.errorHandled = 'true';
                this.src = 'https://placehold.co/200x300/e2e8f0/94a3b8?text=No+Image';
            }
        });
    });

    // ── SMOOTH SCROLL for anchor links ───────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function (e) {
            const t = this.getAttribute('href');
            if (t && t.length > 1) {
                const el = document.querySelector(t);
                if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); }
            }
        });
    });

    // ── HEADER SHADOW ON SCROLL ───────────────────────────
    const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
    window.addEventListener('scroll', debounce(() => {
        const h = document.querySelector('.header-container');
        if (h) h.style.boxShadow = window.pageYOffset > 10 ? '0 2px 10px rgba(0,0,0,0.12)' : '0 1px 3px rgba(0,0,0,0.08)';
    }, 10));

    // ── FOOTER YEAR ───────────────────────────────────────
    const yr = document.querySelector('.footer-info p:last-child');
    if (yr) yr.textContent = `© ${new Date().getFullYear()} MyAsianTv. All rights reserved.`;

    // ── ACCESSIBILITY ────────────────────────────────────
    const skip = document.createElement('a');
    skip.href = '#main-content'; skip.className = 'skip-link';
    skip.textContent = 'Skip to main content';
    document.body.insertBefore(skip, document.body.firstChild);
    document.querySelectorAll('.play-button').forEach(b => {
        if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'Play drama');
    });

    // ── LOADING STATE ─────────────────────────────────────
    window.addEventListener('load', () => document.body.classList.add('loaded'));

    console.log('%c MyAsianTV ', 'background:#eab308;color:#111827;font-size:18px;font-weight:700;padding:8px 14px;border-radius:4px;');
    console.log('%c Free Asian dramas with English subtitles ', 'font-size:11px;color:#6b7280;');
});

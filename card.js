// =========================================================
// card.js  —  card.html  (episode / watch page)
//
// Covers:
//  1. Video server switching
//  2. Episode list click → highlight + scroll
//  3. Prev / Next episode buttons
//  4. Comment form — live post, validation, count bump
//  5. Reply buttons → pre-fill textarea with @name
//  6. Dark mode  (localStorage, shared)
//  7. Mobile menu
//  8. Search → redirect to content_display
//  9. Scroll-to-top button
// 10. Image error fallback
// 11. Footer year + header shadow
// 12. Toast notification helper
// =========================================================

document.addEventListener('DOMContentLoaded', function () {

    // ── TOAST HELPER (used everywhere below) ─────────────
    (function injectToastCSS() {
        if (document.getElementById('_toast_css')) return;
        const s = document.createElement('style');
        s.id = '_toast_css';
        s.textContent = `
          @keyframes _tin  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
          @keyframes _tout { from{opacity:1;transform:translateY(0)}     to{opacity:0;transform:translateY(8px)} }
          ._toast {
              position:fixed;bottom:5.5rem;right:1.5rem;z-index:9999;
              display:flex;align-items:center;gap:.5rem;
              padding:.68rem 1.15rem;border-radius:.5rem;
              font-size:.84rem;font-weight:600;pointer-events:none;
              box-shadow:0 4px 20px rgba(0,0,0,.2);
              animation:_tin .3s ease both;
          }
          ._new-comment {
              border-left:3px solid #eab308 !important;
              animation:_tin .4s ease both;
          }
        `;
        document.head.appendChild(s);
    })();

    function toast(msg, type) {
        document.querySelectorAll('._toast').forEach(t => t.remove());
        const cfg = {
            success: { bg:'#16a34a', color:'#fff',    icon:'fa-check-circle' },
            error:   { bg:'#ef4444', color:'#fff',    icon:'fa-exclamation-circle' },
            info:    { bg:'#eab308', color:'#111827', icon:'fa-info-circle' },
        }[type] || { bg:'#eab308', color:'#111827', icon:'fa-info-circle' };

        const el = document.createElement('div');
        el.className = '_toast';
        el.style.cssText = `background:${cfg.bg};color:${cfg.color};`;
        el.innerHTML = `<i class="fas ${cfg.icon}"></i>${msg}`;
        document.body.appendChild(el);
        setTimeout(() => {
            el.style.animation = '_tout .28s ease forwards';
            setTimeout(() => el.remove(), 280);
        }, 3000);
    }

    // ── 1. VIDEO SERVER SWITCHING ────────────────────────
    // Replace values below with real embed URLs when deploying.
    const SERVER_SRC = {
        '1': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        '2': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        '3': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    };

    const serverBtns = document.querySelectorAll('.server-btn');
    const playerBox  = document.getElementById('main-video-player');

    serverBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            serverBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const n = this.dataset.server;
            if (n === '4') { toast('Download link opening…', 'info'); return; }
            const src = SERVER_SRC[n];
            if (src && playerBox) {
                const iframe = playerBox.querySelector('iframe');
                if (iframe) { iframe.src = src; toast(`Server ${n} loaded`, 'success'); }
            }
        });
    });

    // ── 2 + 3. EPISODE LIST & PREV/NEXT ─────────────────
    const epItems   = document.querySelectorAll('.episode-item');
    const prevEpBtn = document.querySelector('.nav-episode-btn.prev');
    const nextEpBtn = document.querySelector('.nav-episode-btn.next');
    const totalEps  = epItems.length;
    let curEp = 0;

    epItems.forEach((el, i) => { if (el.classList.contains('current')) curEp = i; });

    function activateEp(i) {
        if (i < 0 || i >= totalEps) return;
        epItems.forEach(e => e.classList.remove('current'));
        epItems[i].classList.add('current');
        curEp = i;
        epItems[i].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        refreshNavBtns();
        toast(`Episode ${i + 1}`, 'info');
    }

    function refreshNavBtns() {
        if (prevEpBtn) { const d = curEp <= 0;           prevEpBtn.disabled = d; prevEpBtn.classList.toggle('disabled', d); }
        if (nextEpBtn) { const d = curEp >= totalEps - 1; nextEpBtn.disabled = d; nextEpBtn.classList.toggle('disabled', d); }
    }
    refreshNavBtns();

    epItems.forEach((el, i) => {
        el.addEventListener('click', e => {
            e.preventDefault();
            if (i === curEp) { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
            activateEp(i);
        });
    });

    if (prevEpBtn) prevEpBtn.addEventListener('click', () => { if (curEp > 0) activateEp(curEp - 1); });
    if (nextEpBtn) nextEpBtn.addEventListener('click', () => { if (curEp < totalEps - 1) activateEp(curEp + 1); });

    // ── 4. COMMENT FORM — LIVE POST ───────────────────────
    const cForm = document.getElementById('commentform');

    if (cForm) {
        cForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const cEl = document.getElementById('comment');
            const aEl = document.getElementById('author');
            const mEl = document.getElementById('email');
            const c   = cEl && cEl.value.trim();
            const a   = aEl && aEl.value.trim();
            const m   = mEl && mEl.value.trim();

            if (!c) { markErr(cEl, 'Please write a comment.');     return; }
            if (!a) { markErr(aEl, 'Please enter your name.');     return; }
            if (!validEmail(m)) { markErr(mEl, 'Valid email required.'); return; }

            // Build node + insert
            const node = makeCommentNode(a, c);
            const list = document.querySelector('.comments-list');
            if (list) {
                const first = list.querySelector('.comment-item');
                first ? list.insertBefore(node, first) : list.appendChild(node);
                node.scrollIntoView({ behavior: 'smooth', block: 'start' });
                bumpCount(1);
            }
            wireReply(node.querySelector('.comment-reply'));
            cForm.reset();
            toast('Comment posted!', 'success');
        });
    }

    function makeCommentNode(name, text) {
        const d = document.createElement('div');
        d.className = 'comment-item _new-comment';
        d.innerHTML = `
          <div class="comment-avatar"><i class="fas fa-user-circle"></i></div>
          <div class="comment-content">
            <div class="comment-header">
              <h4 class="comment-author">${esc(name)}</h4>
              <span class="comment-date">Just now</span>
            </div>
            <p class="comment-text">${esc(text)}</p>
            <button class="comment-reply"><i class="fas fa-reply"></i> Reply</button>
          </div>`;
        return d;
    }

    function bumpCount(delta) {
        // meta bar
        const mi = document.querySelector('.meta-item .fa-comment');
        if (mi) {
            const sp = mi.closest('.meta-item');
            const m  = sp && sp.textContent.match(/(\d+)/);
            if (m) sp.innerHTML = `<i class="fas fa-comment"></i> ${+m[1]+delta} Comments`;
        }
        // title above list
        const ct = document.querySelector('.comments-title');
        if (ct) {
            const m = ct.textContent.match(/(\d+)/);
            if (m) ct.textContent = `Comments (${+m[1]+delta})`;
        }
    }

    function markErr(input, msg) {
        if (!input) return;
        input.style.borderColor = '#ef4444';
        input.style.boxShadow   = '0 0 0 3px rgba(239,68,68,.15)';
        input.focus();
        toast(msg, 'error');
        input.addEventListener('input', function clr() {
            input.style.borderColor = '';
            input.style.boxShadow   = '';
            input.removeEventListener('input', clr);
        }, { once: true });
    }

    function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v||''); }
    function esc(s) { const d=document.createElement('div'); d.appendChild(document.createTextNode(s)); return d.innerHTML; }

    // ── 5. REPLY BUTTONS ─────────────────────────────────
    function wireReply(btn) {
        if (!btn) return;
        btn.addEventListener('click', function () {
            const item   = this.closest('.comment-item');
            const author = item && item.querySelector('.comment-author');
            const area   = document.getElementById('comment');
            if (area) {
                area.value = author ? `@${author.textContent.trim()} ` : '';
                area.focus();
                area.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    }
    document.querySelectorAll('.comment-reply').forEach(b => wireReply(b));

    // ── 6. DARK MODE ─────────────────────────────────────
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

    // ── 7. MOBILE MENU ───────────────────────────────────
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

    // ── 8. SEARCH ────────────────────────────────────────
    const sf = document.querySelector('.search-form');
    const si = document.querySelector('.search-input');
    if (sf) {
        sf.setAttribute('action', 'content_display.html');
        sf.addEventListener('submit', e => { if (si && !si.value.trim()) { e.preventDefault(); si.focus(); } });
    }

    // ── 9. SCROLL TO TOP ─────────────────────────────────
    const topBtn = document.createElement('button');
    topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    topBtn.className = 'scroll-to-top';
    topBtn.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(topBtn);
    window.addEventListener('scroll', () => topBtn.classList.toggle('show', window.pageYOffset > 300));
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ── 10. IMAGE ERRORS ─────────────────────────────────
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function () {
            if (!this.dataset.errorHandled) {
                this.dataset.errorHandled = 'true';
                this.src = 'https://placehold.co/200x300/e2e8f0/94a3b8?text=No+Image';
            }
        });
    });

    // ── 11. FOOTER YEAR + HEADER SHADOW ──────────────────
    const yr = document.querySelector('.footer-info p:last-child');
    if (yr) yr.textContent = `© ${new Date().getFullYear()} MyAsianTv. All rights reserved.`;

    const deb = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
    window.addEventListener('scroll', deb(() => {
        const h = document.querySelector('.header-container');
        if (h) h.style.boxShadow = window.pageYOffset > 10 ? '0 2px 10px rgba(0,0,0,0.12)' : '0 1px 3px rgba(0,0,0,0.08)';
    }, 10));

    window.addEventListener('load', () => document.body.classList.add('loaded'));

    console.log('%c MyAsianTV — Episode Player ', 'background:#eab308;color:#111827;font-size:14px;font-weight:700;padding:6px 12px;border-radius:4px;');
});

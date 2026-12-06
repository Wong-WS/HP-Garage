/* ============================================
   HP Garage - V1 STEALTH variant scripts
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

    // ?holidayDebug=YYYY-MM-DD[THH:mm] pretends it's that Sydney date/time (for previewing).
    const holidayDebug = new URLSearchParams(window.location.search).get('holidayDebug');

    /* ----- Closure notice banner (dates live in js/holidays.js → CLOSURES) ----- */
    (function closureNotice() {
        if (!window.HPHolidays) return;
        const today = HPHolidays.sydneyNow(holidayDebug).isoDate;
        const c = HPHolidays.activeNotice(today);
        if (!c) return;

        const key = 'hp-notice-dismissed-' + c.start;
        try { if (!holidayDebug && sessionStorage.getItem(key)) return; } catch (e) { /* storage blocked */ }

        const f = HPHolidays.formatDate;
        const reopen = f(c.reopen, { weekday: true });
        const msg = today < c.start
            ? '<strong>Holiday closure:</strong> we\'re closed ' + f(c.start, { noYear: true }) +
              ' – ' + f(c.end) + '. Reopening ' + reopen + '.'
            : '<strong>We\'re closed for the holidays.</strong> Reopening ' + reopen + '.';

        const bar = document.createElement('div');
        bar.className = 'site-notice';
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', 'Holiday closure notice');
        bar.innerHTML =
            '<div class="container site-notice-inner">' +
            '<i class="fas fa-calendar-check" aria-hidden="true"></i>' +
            '<p>' + msg + '</p>' +
            '<button type="button" class="site-notice-close" aria-label="Dismiss notice">&times;</button>' +
            '</div>';
        document.body.prepend(bar);

        const root = document.documentElement;
        const sync = () => root.style.setProperty('--notice-h', bar.offsetHeight + 'px');
        sync();
        window.addEventListener('resize', sync);

        bar.querySelector('.site-notice-close').addEventListener('click', () => {
            bar.remove();
            window.removeEventListener('resize', sync);
            root.style.setProperty('--notice-h', '0px');
            try { sessionStorage.setItem(key, '1'); } catch (e) { /* storage blocked */ }
        });
    })();

    /* ----- Hamburger / mobile menu ----- */
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('nav');
    if (hamburger && nav) {
        hamburger.addEventListener('click', function () {
            hamburger.classList.toggle('active');
            nav.classList.toggle('active');
        });
        document.querySelectorAll('nav ul li a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                nav.classList.remove('active');
            });
        });
    }

    /* ----- Header scroll background ----- */
    const header = document.getElementById('header');
    const stickyMobileCta = document.querySelector('.sticky-mobile-cta');
    window.addEventListener('scroll', function () {
        const y = window.scrollY;
        if (header) {
            if (y > 40) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        }
        if (stickyMobileCta && window.innerWidth < 768) {
            if (y > 200) stickyMobileCta.classList.add('visible');
            else stickyMobileCta.classList.remove('visible');
        }
    });

    /* ----- Smooth scroll for anchor links ----- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId.length < 2) return;
            const target = document.querySelector(targetId);
            if (!target) return;
            e.preventDefault();
            const headerEl = document.getElementById('header');
            const offset = (headerEl ? headerEl.getBoundingClientRect().bottom : 72) + 8;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    /* ----- Reviews slider ----- */
    const track = document.querySelector('.reviews-track');
    const reviewCards = document.querySelectorAll('.review-card');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const dots = document.querySelectorAll('.review-dot');

    if (track && reviewCards.length) {
        let currentIndex = 0;
        const total = reviewCards.length;

        function update() {
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
        }

        if (prevBtn) prevBtn.addEventListener('click', () => {
            currentIndex = (currentIndex - 1 + total) % total;
            update();
        });
        if (nextBtn) nextBtn.addEventListener('click', () => {
            currentIndex = (currentIndex + 1) % total;
            update();
        });
        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => { currentIndex = i; update(); });
        });

        // basic touch swipe
        let touchStartX = 0;
        track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
        track.addEventListener('touchend', e => {
            const diff = e.changedTouches[0].screenX - touchStartX;
            if (Math.abs(diff) < 40) return;
            currentIndex = diff < 0
                ? (currentIndex + 1) % total
                : (currentIndex - 1 + total) % total;
            update();
        }, { passive: true });

        update();
    }

    /* ----- FAQ accordion ----- */
    document.querySelectorAll('.faq-item').forEach(item => {
        const q = item.querySelector('.faq-question');
        const a = item.querySelector('.faq-answer');
        if (!q || !a) return;
        q.addEventListener('click', () => {
            const isOpen = item.classList.toggle('open');
            q.setAttribute('aria-expanded', isOpen);
            a.style.maxHeight = isOpen ? a.scrollHeight + 'px' : '0px';
        });
    });

    /* ----- Business hours status ----- */
    const updateBusinessStatus = () => {
        const dayHours = document.querySelectorAll('.day-hours');
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.status-text');
        if (!dayHours.length || !statusIndicator || !statusText) return;

        // Graceful fallback if the holiday module failed to load: keep the original
        // time-only behaviour (Mon-Fri 9-5, Sat 9-1) so the badge never freezes.
        if (!window.HPHolidays) {
            const now = new Date();
            const day = now.getDay();
            const mins = now.getHours() * 60 + now.getMinutes();
            const open = (day >= 1 && day <= 5 && mins >= 540 && mins < 1020) ||
                         (day === 6 && mins >= 540 && mins < 780);
            statusIndicator.classList.toggle('open', open);
            statusIndicator.classList.toggle('closed', !open);
            statusText.textContent = open ? 'Open Now' : 'Closed Now';
            dayHours.forEach(d => d.classList.toggle('current', parseInt(d.dataset.day, 10) === day));
            return;
        }

        const t = HPHolidays.sydneyNow(holidayDebug);
        const status = HPHolidays.statusFor(t);

        statusIndicator.classList.toggle('open', status.state === 'open');
        statusIndicator.classList.toggle('closed', status.state === 'closed');
        statusText.textContent = status.text;

        const wk = HPHolidays.weekDates(t.isoDate);
        dayHours.forEach(d => {
            const wd = parseInt(d.dataset.day, 10);
            d.classList.toggle('current', wd === t.weekday);

            const label = HPHolidays.closureFor(wk[wd]) ? 'Holiday Break — Closed'
                : HPHolidays.isPublicHoliday(wk[wd]) ? 'Public Holiday — Closed'
                : null;
            d.classList.toggle('holiday', !!label);
            let tag = d.querySelector('.holiday-tag');
            if (label) {
                if (!tag) {
                    tag = document.createElement('span');
                    tag.className = 'holiday-tag';
                    d.appendChild(tag);
                }
                tag.textContent = label;
            } else if (tag) {
                tag.remove();
            }
        });
    };
    updateBusinessStatus();
    setInterval(updateBusinessStatus, 60000);

    /* ----- Copy address ----- */
    document.querySelectorAll('.copy-address').forEach(button => {
        button.addEventListener('click', function () {
            const address = this.getAttribute('data-address');
            if (!address || !navigator.clipboard) return;
            navigator.clipboard.writeText(address).then(() => {
                const original = this.innerHTML;
                this.innerHTML = '<i class="fas fa-check"></i> Copied';
                setTimeout(() => { this.innerHTML = original; }, 2000);
            }).catch(err => console.error('Copy failed', err));
        });
    });

    /* ----- Map lazy iframe load ----- */
    const mapContainer = document.getElementById('garage-map');
    if (mapContainer) {
        setTimeout(() => {
            const skeleton = mapContainer.querySelector('.skeleton-loader');
            if (skeleton) skeleton.remove();
            const iframe = document.createElement('iframe');
            iframe.loading = 'lazy';
            iframe.referrerPolicy = 'no-referrer-when-downgrade';
            iframe.title = 'HP Garage Location';
            iframe.allowFullscreen = true;
            iframe.src = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d652.602412731222!2d151.21182712618932!3d-33.944378103883864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b12b1559de5e001%3A0x31a650eb5027516d!2sHP%20Garage%20%7C%20Sydney%20Motorcycle%20Service%20%26%20Repairs!5e0!3m2!1sen!2smy!4v1756337765978!5m2!1sen!2smy';
            mapContainer.appendChild(iframe);
        }, 600);
    }

    /* ----- Video sound toggle (instagram card) ----- */
    document.querySelectorAll('.video-sound-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const video = this.closest('.instagram-card-image').querySelector('video');
            if (!video) return;
            video.muted = !video.muted;
            const icon = this.querySelector('i');
            if (icon) icon.className = video.muted ? 'fas fa-volume-xmark' : 'fas fa-volume-high';
        });
    });

});

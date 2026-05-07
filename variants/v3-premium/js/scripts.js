/* =========================================================
   HP Garage - V3 PREMIUM
   ========================================================= */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    initHeader();
    initHamburger();
    initStickyMobileCta();
    initReviewSlider();
    initFaqAccordion();
    initBusinessHours();
    initCopyAddress();
    initSmoothScroll();
    initActivateFirstReview();
  }

  /* ---------- header opacity on scroll ---------- */
  function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- hamburger toggle ---------- */
  function initHamburger() {
    const btn = document.querySelector('.hamburger');
    const nav = document.querySelector('.primary-nav');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.classList.toggle('active', open);
      btn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    nav.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        btn.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      })
    );
  }

  /* ---------- sticky mobile CTA ---------- */
  function initStickyMobileCta() {
    const bar = document.querySelector('.sticky-mobile-cta');
    if (!bar) return;

    const isMobile = () => window.matchMedia('(max-width: 768px)').matches;

    const onScroll = () => {
      if (!isMobile()) {
        bar.classList.remove('visible');
        return;
      }
      if (window.scrollY > 200) {
        bar.classList.add('visible');
      } else {
        bar.classList.remove('visible');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* ---------- review slider ---------- */
  let reviewIndex = 0;
  let reviewCards = [];
  let reviewDots = [];

  function initActivateFirstReview() {
    const cards = document.querySelectorAll('.review-card');
    if (cards.length && !document.querySelector('.review-card.active')) {
      cards[0].classList.add('active');
    }
  }

  function initReviewSlider() {
    reviewCards = Array.from(document.querySelectorAll('.review-card'));
    reviewDots = Array.from(document.querySelectorAll('.review-dot'));
    const prev = document.querySelector('.review-nav.prev');
    const next = document.querySelector('.review-nav.next');
    const track = document.querySelector('.review-track');

    if (!reviewCards.length) return;

    if (prev) prev.addEventListener('click', () => goToReview(reviewIndex - 1));
    if (next) next.addEventListener('click', () => goToReview(reviewIndex + 1));

    reviewDots.forEach((dot) =>
      dot.addEventListener('click', () => {
        const i = parseInt(dot.dataset.index, 10);
        if (!isNaN(i)) goToReview(i);
      })
    );

    /* keyboard nav */
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') goToReview(reviewIndex - 1);
      if (e.key === 'ArrowRight') goToReview(reviewIndex + 1);
    });

    /* basic touch swipe */
    if (track) {
      let startX = 0;
      let startY = 0;
      let isTouching = false;

      track.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches.length) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          isTouching = true;
        },
        { passive: true }
      );

      track.addEventListener(
        'touchend',
        (e) => {
          if (!isTouching) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - startX;
          const dy = t.clientY - startY;
          isTouching = false;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) goToReview(reviewIndex + 1);
            else goToReview(reviewIndex - 1);
          }
        },
        { passive: true }
      );
    }
  }

  function goToReview(target) {
    if (!reviewCards.length) return;
    const total = reviewCards.length;
    const i = ((target % total) + total) % total;
    reviewCards.forEach((c, idx) => c.classList.toggle('active', idx === i));
    reviewDots.forEach((d, idx) => d.classList.toggle('active', idx === i));
    reviewIndex = i;
  }

  /* ---------- FAQ accordion ---------- */
  function initFaqAccordion() {
    const items = document.querySelectorAll('.faq-item');
    items.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  /* ---------- business hours / status indicator ---------- */
  function initBusinessHours() {
    const dot = document.querySelector('.status-dot');
    const text = document.querySelector('.status-text');
    if (!dot || !text) return;

    const hours = {
      0: null, // Sunday closed
      1: { open: 9, close: 17 },
      2: { open: 9, close: 17 },
      3: { open: 9, close: 17 },
      4: { open: 9, close: 17 },
      5: { open: 9, close: 17 },
      6: { open: 9, close: 13 }, // Saturday
    };

    const update = () => {
      const now = new Date();
      const day = now.getDay();
      const hour = now.getHours() + now.getMinutes() / 60;
      const today = hours[day];

      /* highlight today's row */
      document.querySelectorAll('.hours-list li').forEach((li) => {
        li.classList.toggle('today', parseInt(li.dataset.day, 10) === day);
      });

      if (today && hour >= today.open && hour < today.close) {
        dot.classList.add('open');
        dot.classList.remove('closed');
        const closeH = today.close;
        const closeText = closeH > 12 ? `${closeH - 12}:00 PM` : `${closeH}:00 AM`;
        text.textContent = `Open now · closes at ${closeText}`;
      } else {
        dot.classList.add('closed');
        dot.classList.remove('open');
        const next = nextOpen(day, hour, hours);
        text.textContent = next ? `Closed · ${next}` : 'Closed';
      }
    };

    update();
    setInterval(update, 60000);
  }

  function nextOpen(day, hour, hours) {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    /* check today first */
    if (hours[day] && hour < hours[day].open) {
      return `opens today at ${hours[day].open}:00`;
    }
    /* search forward */
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (hours[d]) {
        const label = i === 1 ? 'tomorrow' : dayNames[d];
        return `opens ${label} at ${hours[d].open}:00`;
      }
    }
    return null;
  }

  /* ---------- copy address ---------- */
  function initCopyAddress() {
    const btns = document.querySelectorAll('.copy-address');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const addr = btn.dataset.address || '';
        if (!addr) return;

        const done = () => {
          const original = btn.innerHTML;
          btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copied';
          setTimeout(() => {
            btn.innerHTML = original;
          }, 1800);
        };

        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(addr).then(done).catch(() => fallbackCopy(addr, done));
        } else {
          fallbackCopy(addr, done);
        }
      });
    });
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      cb && cb();
    } catch (e) {
      /* noop */
    }
    document.body.removeChild(ta);
  }

  /* ---------- smooth scroll for anchor links ---------- */
  function initSmoothScroll() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const header = document.getElementById('header');
      const offset = header ? header.offsetHeight + 12 : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  }
})();

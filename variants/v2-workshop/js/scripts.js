/* HP Garage — V2 WORKSHOP scripts */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initHamburger();
    initHeaderScroll();
    initStickyMobileCta();
    initReviews();
    initFaq();
    initBusinessHours();
    initCopyAddress();
    initSmoothScroll();
    initVideoSound();
  });

  /* Hamburger toggle */
  function initHamburger() {
    var hamburger = document.querySelector(".hamburger");
    var nav = document.querySelector("nav.primary-nav");
    if (!hamburger || !nav) return;

    hamburger.addEventListener("click", function () {
      hamburger.classList.toggle("open");
      nav.classList.toggle("open");
      var expanded = hamburger.classList.contains("open");
      hamburger.setAttribute("aria-expanded", expanded);
    });

    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        hamburger.classList.remove("open");
        nav.classList.remove("open");
      });
    });
  }

  /* Header opacity on scroll */
  function initHeaderScroll() {
    var header = document.getElementById("header");
    if (!header) return;
    var onScroll = function () {
      if (window.scrollY > 30) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Sticky mobile CTA — show after 200px on <768px */
  function initStickyMobileCta() {
    var bar = document.querySelector(".sticky-mobile-cta");
    if (!bar) return;
    var onScroll = function () {
      if (window.innerWidth >= 768) {
        bar.classList.remove("visible");
        return;
      }
      if (window.scrollY > 200) bar.classList.add("visible");
      else bar.classList.remove("visible");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* Reviews slider */
  function initReviews() {
    var track = document.querySelector(".reviews-track");
    if (!track) return;
    var cards = track.querySelectorAll(".review-card");
    var prevBtn = document.querySelector(".review-nav-btn.prev");
    var nextBtn = document.querySelector(".review-nav-btn.next");
    var dotsWrap = document.querySelector(".review-dots");
    if (!cards.length) return;

    var index = 0;
    var total = cards.length;

    // Build dots
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      for (var i = 0; i < total; i++) {
        var d = document.createElement("span");
        d.className = "review-dot" + (i === 0 ? " active" : "");
        d.setAttribute("data-i", i);
        d.setAttribute("role", "button");
        d.setAttribute("aria-label", "Go to review " + (i + 1));
        dotsWrap.appendChild(d);
      }
    }
    var dots = dotsWrap ? dotsWrap.querySelectorAll(".review-dot") : [];

    function go(n) {
      index = (n + total) % total;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (d, i) {
        d.classList.toggle("active", i === index);
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { go(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(index + 1); });
    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        go(parseInt(d.getAttribute("data-i"), 10));
      });
    });

    // Touch swipe
    var startX = 0;
    var isDown = false;
    track.addEventListener("touchstart", function (e) {
      startX = e.touches[0].clientX;
      isDown = true;
    }, { passive: true });
    track.addEventListener("touchend", function (e) {
      if (!isDown) return;
      isDown = false;
      var endX = e.changedTouches[0].clientX;
      var dx = endX - startX;
      if (Math.abs(dx) > 50) {
        if (dx < 0) go(index + 1);
        else go(index - 1);
      }
    });

    // Auto-advance
    var autoplay = setInterval(function () { go(index + 1); }, 7000);
    track.addEventListener("mouseenter", function () { clearInterval(autoplay); });
  }

  /* FAQ accordion */
  function initFaq() {
    var items = document.querySelectorAll(".faq-item");
    if (!items.length) return;
    items.forEach(function (item) {
      var btn = item.querySelector(".faq-q");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var isOpen = item.classList.contains("open");
        items.forEach(function (i) { i.classList.remove("open"); });
        if (!isOpen) item.classList.add("open");
        btn.setAttribute("aria-expanded", !isOpen);
      });
    });
  }

  /* Business hours status */
  function initBusinessHours() {
    var indicator = document.querySelector(".status-indicator");
    var statusText = document.querySelector(".status-text");
    if (!indicator || !statusText) return;

    var hours = {
      0: null, // Sunday closed
      1: { open: 9, close: 17 },
      2: { open: 9, close: 17 },
      3: { open: 9, close: 17 },
      4: { open: 9, close: 17 },
      5: { open: 9, close: 17 },
      6: { open: 9, close: 13 },
    };

    var now = new Date();
    var day = now.getDay();
    var hour = now.getHours() + now.getMinutes() / 60;
    var today = hours[day];

    if (today && hour >= today.open && hour < today.close) {
      indicator.classList.add("open");
      statusText.textContent = "Open Now · Closes at " + formatHour(today.close);
    } else {
      indicator.classList.add("closed");
      var next = nextOpening(day, hour, hours);
      statusText.textContent = "Closed · " + next;
    }

    // Highlight today's row
    var todayRow = document.querySelector('.day-hours[data-day="' + day + '"]');
    if (todayRow) todayRow.classList.add("today");
  }

  function formatHour(h) {
    var hh = h % 12 === 0 ? 12 : h % 12;
    var ap = h >= 12 ? "PM" : "AM";
    return hh + ":00 " + ap;
  }

  function nextOpening(day, hour, hours) {
    var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    // Today still ahead?
    if (hours[day] && hour < hours[day].open) {
      return "Opens today at " + formatHour(hours[day].open);
    }
    for (var i = 1; i <= 7; i++) {
      var next = (day + i) % 7;
      if (hours[next]) {
        var label = i === 1 ? "tomorrow" : names[next];
        return "Opens " + label + " at " + formatHour(hours[next].open);
      }
    }
    return "Closed";
  }

  /* Copy address */
  function initCopyAddress() {
    var btns = document.querySelectorAll(".copy-address");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-address") || "";
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            showCopied(btn);
          }).catch(function () { fallbackCopy(text, btn); });
        } else {
          fallbackCopy(text, btn);
        }
      });
    });
  }

  function fallbackCopy(text, btn) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showCopied(btn); } catch (e) {}
    document.body.removeChild(ta);
  }

  function showCopied(btn) {
    var original = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Copied';
    btn.classList.add("copied");
    setTimeout(function () {
      btn.innerHTML = original;
      btn.classList.remove("copied");
    }, 2000);
  }

  /* Smooth scroll for in-page anchors with header offset */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (!href || href === "#" || href.length < 2) return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        var headerH = document.getElementById("header");
        var offset = headerH ? headerH.offsetHeight : 76;
        var top = target.getBoundingClientRect().top + window.scrollY - offset - 8;
        window.scrollTo({ top: top, behavior: "smooth" });
      });
    });
  }

  /* Instagram video sound toggle */
  function initVideoSound() {
    var btns = document.querySelectorAll(".video-sound-btn");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var card = btn.closest(".instagram-card-image");
        if (!card) return;
        var video = card.querySelector("video");
        if (!video) return;
        video.muted = !video.muted;
        var icon = btn.querySelector("i");
        if (icon) {
          icon.className = video.muted ? "fas fa-volume-xmark" : "fas fa-volume-high";
        }
      });
    });
  }
})();

/* ═══════════════════════════════════════════════════════════════
   BISHAL BISHOWKARMA — v2 · main.js
   Vanilla JS, no dependencies. Every handler is null-safe so the
   file works across partial page states.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. THEME ─────────────────────────────────────────────── */
  var root = document.documentElement;
  var themeToggle = $('#themeToggle');
  var themeColorMeta = $('meta[name="theme-color"]:not([media])');

  function applyThemeMeta(theme) {
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta');
      themeColorMeta.name = 'theme-color';
      document.head.appendChild(themeColorMeta);
    }
    themeColorMeta.content = theme === 'dark' ? '#101318' : '#F7F6F2';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
      themeToggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      try { localStorage.setItem('bb-theme', next); } catch (e) { /* private mode */ }
      applyThemeMeta(next);
    });
    applyThemeMeta(root.dataset.theme || 'dark');
  }

  /* ── 2. NAV STATE · SCROLL PROGRESS · BACK-TO-TOP ─────────── */
  var nav = $('#nav');
  var progress = $('#progress');
  var toTop = $('#toTop');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-scrolled', y > 12);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    if (toTop) toTop.classList.toggle('is-visible', y > 640);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ── 3. MOBILE DRAWER ─────────────────────────────────────── */
  var hamburger = $('#hamburger');
  var drawer = $('#drawer');
  var drawerClose = $('#drawerClose');

  function setDrawer(open) {
    if (!drawer || !hamburger) return;
    drawer.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('drawer-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) {
      var first = $('a', drawer);
      if (first) first.focus({ preventScroll: true });
    }
  }
  if (hamburger) hamburger.addEventListener('click', function () {
    setDrawer(!drawer.classList.contains('is-open'));
  });
  if (drawerClose) drawerClose.addEventListener('click', function () { setDrawer(false); });
  $$('.drawer-links a', drawer).forEach(function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) setDrawer(false);
  });

  /* ── 4. ACTIVE NAV LINK (scrollspy) ───────────────────────── */
  var navLinks = $$('.nav-links a[href^="#"]');
  var sections = navLinks
    .map(function (a) { return $(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          var active = a.getAttribute('href') === '#' + entry.target.id;
          if (active) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ── 5. SCROLL REVEALS ────────────────────────────────────── */
  var revealEls = $$('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var ro = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { ro.observe(el); });
  }

  /* ── 5b. STAGGER GROUPS · BRAND CHIPS · TIMELINE DRAW ────── */
  $$('[data-stagger]').forEach(function (group) {
    var step = parseFloat(group.getAttribute('data-stagger')) || 0.08;
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--rd', (i * step) + 's');
    });
  });
  $$('.bd-group').forEach(function (group) {
    Array.prototype.forEach.call($$('.bd-cell', group), function (cell, i) {
      cell.style.setProperty('--cd', (0.06 + i * 0.045) + 's');
    });
  });
  var tl = $('.tl');
  if (tl) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      tl.classList.add('is-drawn');
    } else {
      var tlo = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('is-drawn'); obs.unobserve(entry.target); }
        });
      }, { threshold: 0.06 });
      tlo.observe(tl);
    }
  }

  /* ── 6. ANIMATED STATISTICS ───────────────────────────────── */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reducedMotion) { el.textContent = target + suffix; return; }
    var dur = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCount);
    } else {
      var co = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { animateCount(entry.target); obs.unobserve(entry.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }

  /* ── 7. TIMELINE DURATIONS (keeps "Present" roles honest) ─── */
  function monthsBetween(a, b) {
    return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  }
  function formatDuration(m) {
    if (m < 1) return 'Less than a month';
    var y = Math.floor(m / 12);
    var mo = m % 12;
    if (y === 0) return mo + (mo === 1 ? ' mo' : ' mos');
    if (mo === 0) return y === 1 ? '1 yr' : y + ' yrs';
    return y + (y === 1 ? ' yr' : ' yrs') + ' ' + mo + (mo === 1 ? ' mo' : ' mos');
  }
  function parseDate(s) {
    var parts = s.split('-');
    return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1);
  }
  $$('[data-start]').forEach(function (el) {
    var out = $('[data-duration]', el);
    if (!out) return;
    var startStr = el.getAttribute('data-start');
    var endStr = el.getAttribute('data-end');
    if (!startStr) return;
    var start = parseDate(startStr);
    var end = endStr ? parseDate(endStr) : new Date();
    /* Inclusive month count — matches the published resume convention
       (Nov 2018 – Jan 2025 reads as "6 yrs 3 mos"), and keeps "Present"
       roles accurate as time passes. */
    var m = monthsBetween(start, end) + 1;
    if (m >= 0) out.textContent = formatDuration(m);
  });

  /* ── 8. PORTRAIT (graceful until a real photo is supplied) ── */
  var portrait = $('#portrait');
  if (portrait) {
    var img = $('.portrait-img', portrait);
    if (img) {
      function markPhoto() {
        if (img.complete && img.naturalWidth > 0) portrait.classList.add('has-photo');
      }
      img.addEventListener('load', markPhoto);
      img.addEventListener('error', function () { portrait.classList.remove('has-photo'); });
      markPhoto();
    }
  }

  /* ── 9. CONTACT FORM → mailto (no backend, by design) ────── */
  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#cf-name', form);
      var email = $('#cf-email', form);
      var topic = $('#cf-topic', form);
      var message = $('#cf-message', form);
      var senderName = name && name.value.trim() ? name.value.trim() : 'Website visitor';
      var senderEmail = email && email.value.trim() ? email.value.trim() : '';
      var subject = 'Website enquiry' + (topic && topic.value ? ' — ' + topic.value : '') + ' — ' + senderName;
      var lines = [];
      lines.push(message && message.value.trim() ? message.value.trim() : '');
      lines.push('');
      lines.push('—');
      lines.push('Name: ' + senderName);
      if (senderEmail) lines.push('Email: ' + senderEmail);
      if (topic && topic.value) lines.push('Topic: ' + topic.value);
      var body = lines.join('\n');
      window.location.href = 'mailto:bishalkarma12@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  /* ── 10. FOOTER YEAR ──────────────────────────────────────── */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
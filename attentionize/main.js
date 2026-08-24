/* ==========================================================================
   Attentionize — Interaktion
   Lenis (Smooth Scroll) · GSAP + ScrollTrigger (Reveals) · SplitType (Zeilen)
   ========================================================================== */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  var hasSplit = typeof window.SplitType !== 'undefined';

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ------------------------------------------------------ Smooth Scroll */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined' && !reduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      touchMultiplier: 1.6
    });

    if (hasGSAP) {
      lenis.on('scroll', function () { if (hasST) ScrollTrigger.update(); });
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
    }
  }

  function scrollTo(target) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -70 });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      scrollTo(el);
      history.replaceState(null, '', id);
    });
  });

  /* ------------------------------------------------------ Header */
  var header = document.getElementById('header');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle('is-solid', y > 24);
    var hidden = y > 420 && y > lastY && !document.body.classList.contains('menu-open');
    header.classList.toggle('is-hidden', hidden);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------ Menü */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');

  function openMenu() {
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Menü schließen');
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    if (!document.body.classList.contains('menu-open')) return;
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Menü öffnen');
    if (lenis) lenis.start();
  }
  burger.addEventListener('click', function () {
    document.body.classList.contains('menu-open') ? closeMenu() : openMenu();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ------------------------------------------------------ Reveals */
  function reveal() {
    if (!hasST || reduced) {
      document.querySelectorAll('[data-anim]').forEach(function (el) { el.style.opacity = 1; });
      return;
    }

    /* Hero wird von der eigenen Intro-Timeline animiert und hier ausgenommen */
    var hero = document.querySelector('.hero');
    document.querySelectorAll('[data-anim]').forEach(function (el) {
      if (hero && hero.contains(el)) { return; }
      var mode = el.getAttribute('data-anim');
      gsap.fromTo(el,
        { opacity: 0, y: mode === 'rise' ? 34 : 14 },
        {
          opacity: 1, y: 0,
          duration: mode === 'rise' ? 1.05 : 0.9,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });

    /* Manifest: Wörter werden beim Scrollen „scharf gestellt“ */
    var manifest = document.querySelector('[data-split="words"]');
    if (manifest && hasSplit) {
      var split = new SplitType(manifest, { types: 'words', wordClass: 'manifest__word' });
      gsap.set(split.words, { color: 'rgba(11,11,12,0.18)' });
      gsap.to(split.words, {
        color: '#0b0b0c',
        stagger: 0.5,
        ease: 'none',
        scrollTrigger: {
          trigger: manifest,
          start: 'top 78%',
          end: 'bottom 55%',
          scrub: 0.6
        }
      });
    }
  }

  /* ------------------------------------------------------ Hero */
  function heroIn() {
    var title = document.querySelector('[data-split="lines"]');
    var tl = hasGSAP ? gsap.timeline() : null;

    if (title && hasSplit && hasGSAP && !reduced) {
      var st = new SplitType(title, { types: 'lines', lineClass: 'line' });
      st.lines.forEach(function (line) {
        var inner = document.createElement('span');
        while (line.firstChild) inner.appendChild(line.firstChild);
        line.appendChild(inner);
      });
      gsap.set(title, { opacity: 1 });
      tl.from(title.querySelectorAll('.line > span'), {
        yPercent: 112,
        duration: 1.25,
        ease: 'expo.out',
        stagger: 0.09
      }, 0);
    } else if (title) {
      title.style.opacity = 1;
    }

    if (tl) {
      tl.from('.hero .eyebrow', { opacity: 0, y: 12, duration: 0.8, ease: 'expo.out' }, 0.1)
        .from('.hero__bottom > *', { opacity: 0, y: 22, duration: 0.9, ease: 'expo.out', stagger: 0.1 }, 0.45)
        .from('.hero__meta', { opacity: 0, y: 16, duration: 0.9, ease: 'expo.out' }, 0.6)
        .from('.hero__scroll', { opacity: 0, duration: 0.9 }, 0.8);
    }
  }

  /* ------------------------------------------------------ Marquee */
  function marquee() {
    var track = document.getElementById('marquee');
    if (!track) return;
    var group = track.querySelector('.marquee__group');
    if (!group) return;

    for (var i = 0; i < 3; i++) {
      var clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    }
    if (!hasGSAP || reduced) return;

    var width = group.getBoundingClientRect().width;
    gsap.to(track, {
      x: -width,
      duration: width / 45,
      ease: 'none',
      repeat: -1,
      modifiers: { x: function (x) { return (parseFloat(x) % width) + 'px'; } }
    });
  }

  /* ------------------------------------------------------ Zähler */
  function counters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var end = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var fmt = new Intl.NumberFormat('de-DE', { minimumFractionDigits: dec, maximumFractionDigits: dec });

      if (!hasST || reduced) { el.textContent = fmt.format(end); return; }

      var obj = { v: 0 };
      gsap.to(obj, {
        v: end,
        duration: 1.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: function () { el.textContent = fmt.format(obj.v); }
      });
    });
  }

  /* ------------------------------------------------------ Accordions */
  document.querySelectorAll('.faq__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var open = item.classList.contains('is-open');
      item.parentElement.querySelectorAll('.faq__item.is-open').forEach(function (other) {
        other.classList.remove('is-open');
        other.querySelector('.faq__btn').setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
      if (hasST) setTimeout(function () { ScrollTrigger.refresh(); }, 620);
    });
  });

  /* Leistungen: Hover am Desktop (CSS), Tap/Tastatur überall */
  document.querySelectorAll('.svc__row').forEach(function (row) {
    function toggle() {
      var open = row.classList.toggle('is-open');
      row.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    row.addEventListener('click', toggle);
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  /* ------------------------------------------------------ Magnetische Buttons */
  if (!reduced && hasGSAP && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        gsap.to(btn, {
          x: (e.clientX - (r.left + r.width / 2)) * 0.16,
          y: (e.clientY - (r.top + r.height / 2)) * 0.28,
          duration: 0.5, ease: 'power3.out'
        });
      });
      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  /* ------------------------------------------------------ Formular */
  var form = document.querySelector('.form');
  if (form) {
    form.addEventListener('submit', function (e) {
      if (form.getAttribute('action') !== '#') return; /* echter Endpunkt: normal absenden */
      e.preventDefault();
      /* Fallback, solange kein Endpunkt hinterlegt ist: E-Mail-Client öffnen */
      var d = new FormData(form);
      var body = 'Name: ' + (d.get('name') || '') + '\n' +
                 'E-Mail: ' + (d.get('email') || '') + '\n' +
                 'Unternehmen: ' + (d.get('company') || '') + '\n' +
                 'Thema: ' + (d.get('topic') || '') + '\n\n' + (d.get('message') || '');
      window.location.href = 'mailto:hallo@attentionize.de?subject=' +
        encodeURIComponent('Projektanfrage über attentionize.de') +
        '&body=' + encodeURIComponent(body);
    });
  }

  /* ------------------------------------------------------ Preloader */
  function boot() {
    reveal();
    marquee();
    counters();
    heroIn();
    if (hasST) ScrollTrigger.refresh();
  }

  var pre = document.getElementById('preloader');
  var num = document.getElementById('preloaderNum');

  function finish() {
    document.body.classList.remove('is-loading');
    if (lenis) lenis.start();
    if (hasGSAP && !reduced) {
      gsap.to(pre, {
        yPercent: -100,
        duration: 1.05,
        ease: 'expo.inOut',
        onComplete: function () { pre.remove(); boot(); }
      });
    } else {
      pre.remove();
      boot();
    }
  }

  window.addEventListener('load', function () {
    if (reduced || !hasGSAP) { finish(); return; }
    if (lenis) lenis.stop();
    var counter = { v: 0 };
    gsap.to(counter, {
      v: 100,
      duration: 1.15,
      ease: 'power2.inOut',
      onUpdate: function () { num.textContent = String(Math.round(counter.v)).padStart(2, '0'); },
      onComplete: finish
    });
  });
})();

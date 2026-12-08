/* Portfolio behaviour: nav, scrollspy, reveal, counters, typing, lightbox, contact form. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav ---------- */
  var nav = document.getElementById('siteNav');
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('navMenu');
  var toTop = document.getElementById('toTop');
  var bar = document.getElementById('scrollProgress');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.innerHTML = open ? '<i class="bx bx-x"></i>' : '<i class="bx bx-menu"></i>';
  }
  toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var links = [].slice.call(menu.querySelectorAll('a[href^="#"]'));
  var sections = links.map(function (l) { return document.querySelector(l.getAttribute('href')); }).filter(Boolean);

  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 700);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    }
    var pos = y + window.innerHeight * 0.3, current = null;
    sections.forEach(function (s) { if (s.getBoundingClientRect().top + y <= pos) current = s; });
    links.forEach(function (l) { l.classList.toggle('active', !!current && l.getAttribute('href') === '#' + current.id); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* external links open in a new tab */
  [].forEach.call(document.querySelectorAll('a[href^="http"]'), function (a) {
    a.target = '_blank'; a.rel = 'noopener noreferrer';
  });

  /* ---------- counters ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.querySelector('em') ? el.querySelector('em').outerHTML : '';
    if (reduce || !target) return;
    var start = null;
    (function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / 1200, 1);
      el.innerHTML = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  /* ---------- reveal ---------- */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-count')) countUp(el); else el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.concat(counters).forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- typing ---------- */
  if (window.Typed && document.querySelector('.typing')) {
    new Typed('.typing', {
      strings: ['a Lead AI/ML Engineer.', 'a Forward Deployed Engineer.', 'building multi-agent systems.',
                'shipping GenAI to production.', 'an MCP &amp; GraphRAG specialist.'],
      typeSpeed: 45, backSpeed: 25, backDelay: 1700, loop: true, smartBackspace: true
    });
  }

  /* ---------- lightbox ---------- */
  window.addEventListener('load', function () {
    if (window.jQuery && jQuery.fn.venobox) {
      jQuery('.venobox').venobox({ framewidth: '900px', frameheight: '85vh', numeratio: true, infinigall: true, spinner: 'rotating-plane' });
    }
  });

  /* ---------- contact form ---------- */
  var form = document.getElementById('contactForm');
  if (form) {
    var status = document.getElementById('cfStatus');
    var btn = form.querySelector('button[type="submit"]');
    var setStatus = function (m, c) { status.textContent = m; status.className = 'cf-status' + (c ? ' ' + c : ''); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ids = ['cf-name', 'cf-email', 'cf-subject', 'cf-message'];
      var f = ids.map(function (id) { return document.getElementById(id); });
      var bad = null;
      f.forEach(function (x) {
        var ok = x.checkValidity() && x.value.trim() !== '';
        x.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = x;
      });
      if (bad) { setStatus('Please complete the highlighted fields.', 'err'); bad.focus(); return; }
      var d = { name: f[0].value.trim(), email: f[1].value.trim(), subject: f[2].value.trim(), message: f[3].value.trim() };
      var endpoint = form.getAttribute('data-endpoint');
      if (!endpoint) {
        var body = 'From: ' + d.name + ' (' + d.email + ')\n\n' + d.message;
        var to = form.getAttribute('data-fallback-email');
        window.location.href = 'mailto:' + to +
          '?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(body);
        setStatus('', 'ok');
        status.innerHTML = 'Opening your email app with your message ready to send. ' +
          'If nothing opens, email me at <a href="mailto:' + to + '">' + to + '</a> ' +
          '<button type="button" class="cf-copy">Copy address</button>';
        var copy = status.querySelector('.cf-copy');
        copy.addEventListener('click', function () {
          var done = function () { copy.textContent = 'Copied'; };
          if (navigator.clipboard) navigator.clipboard.writeText(to).then(done, done); else done();
        });
        return;
      }
      btn.disabled = true; setStatus('Sending…');
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); setStatus('Thanks, your message has been sent.', 'ok'); })
        .catch(function () { setStatus('Something went wrong. Please email mohmuzsha786@gmail.com directly.', 'err'); })
        .then(function () { btn.disabled = false; });
    });
  }
})();

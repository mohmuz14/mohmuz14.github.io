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
      el.innerHTML = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  /* ---------- reveal ---------- */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-count')) countUp(el);
        else {
          /* cards that arrive together come in one after another */
          el.style.transitionDelay = Math.min(order++, 5) * 70 + 'ms';
          el.classList.add('in');
          setTimeout(function () { el.style.transitionDelay = ''; }, 1100);
        }
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.concat(counters).forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- card light + tilt (mouse only) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.card');
      if (!c) return;
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (!reduce && c.classList.contains('tilt')) {
        c.style.setProperty('--ry', ((x / r.width - .5) * 7).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - y / r.height) * 7).toFixed(2) + 'deg');
      }
    }, { passive: true });
  }

  /* ---------- filters ---------- */
  [].forEach.call(document.querySelectorAll('[data-filter]'), function (bar) {
    var set = document.querySelector(bar.getAttribute('data-filter'));
    var btns = [].slice.call(bar.querySelectorAll('button'));
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var f = b.getAttribute('data-f'), n = 0;
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      [].forEach.call(set.querySelectorAll('.filter-group'), function (g) {
        var shown = 0;
        [].forEach.call(g.querySelectorAll('[data-cat]'), function (el) {
          var ok = f === 'all' || el.getAttribute('data-cat').split(' ').indexOf(f) > -1;
          el.classList.toggle('is-hidden', !ok);
          if (!ok) return;
          shown++; el.classList.add('in');
          if (!reduce && el.animate) el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
            { duration: 320, delay: Math.min(n++, 8) * 35, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
        });
        g.classList.toggle('is-hidden', !shown);
      });
    });
  });

  /* ---------- experience timeline progress ---------- */
  var tl = document.querySelector('.timeline');
  if (tl) {
    var fill = function () {
      var r = tl.getBoundingClientRect();
      tl.style.setProperty('--p', Math.max(0, Math.min(1, (window.innerHeight * .65 - r.top) / r.height)).toFixed(3));
    };
    window.addEventListener('scroll', fill, { passive: true }); window.addEventListener('resize', fill); fill();
  }

  /* ---------- agent run (scripted replay) ---------- */
  var run = document.getElementById('agentRun');
  if (run) {
    var steps = [].slice.call(run.querySelectorAll('.run-steps li'));
    var acts = [].slice.call(run.querySelectorAll('[data-run]'));
    var msg = document.getElementById('runMsg'), timer = null;
    var ready = function () {
      run.classList.remove('playing');
      acts.forEach(function (b) { b.disabled = false; });
      msg.textContent = 'Spend $31,344 to net +$48,391. Your call.';
    };
    var play = function () {
      clearTimeout(timer);
      run.classList.remove('approved', 'rejected');
      steps.forEach(function (s) { s.classList.remove('done', 'busy'); });
      if (reduce) { ready(); return; }
      run.classList.add('playing');
      acts.forEach(function (b) { b.disabled = true; });
      msg.textContent = 'Nothing is booked until a person signs off.';
      var i = 0;
      (function next() {
        if (i > 0) { steps[i - 1].classList.remove('busy'); steps[i - 1].classList.add('done'); }
        if (i === steps.length) { ready(); return; }
        steps[i++].classList.add('busy');
        timer = setTimeout(next, 850);
      })();
    };
    acts.forEach(function (b) {
      b.addEventListener('click', function () {
        var ok = b.getAttribute('data-run') === 'approve';
        run.classList.toggle('approved', ok); run.classList.toggle('rejected', !ok);
        acts.forEach(function (x) { x.disabled = true; });
        msg.textContent = ok ? 'Approved. The plan goes ahead and your decision is in the audit trail.'
                             : 'Rejected. Nothing booked, nothing sent, and your decision is in the audit trail.';
      });
    });
    document.getElementById('runReplay').addEventListener('click', play);
    if ('IntersectionObserver' in window && !reduce) {
      acts.forEach(function (b) { b.disabled = true; });
      var ro = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { ro.disconnect(); play(); } }, { threshold: .35 });
      ro.observe(run);
    } else ready();
  }

  /* ---------- hero network: agents passing messages ---------- */
  var cv = document.getElementById('heroNet');
  if (cv && cv.getContext && !reduce) {
    var g = cv.getContext('2d'), W, H, nodes = [], sig = [], mouse = null, visible = true, raf = 0, last = 0;
    var size = function () {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      if (W === r.width && H === r.height) return;
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.max(16, Math.min(58, Math.round(W * H / 19000)));
      nodes = []; sig = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14, r: i % 6 ? 1.6 : 3 });
    };
    var R = 150;
    var frame = function (t) {
      raf = 0;
      var dt = Math.min((t - last) / 1000, .05); last = t;
      g.clearRect(0, 0, W, H);
      var links = [], i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i]; a.x += a.vx * dt; a.y += a.vy * dt;
        if (a.x < 0 || a.x > W) { a.vx *= -1; a.x = Math.max(0, Math.min(W, a.x)); }
        if (a.y < 0 || a.y > H) { a.vy *= -1; a.y = Math.max(0, Math.min(H, a.y)); }
      }
      g.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) for (j = i + 1; j < nodes.length; j++) {
        a = nodes[i]; b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < R) { links.push([a, b]); g.strokeStyle = 'rgba(94,234,212,' + (.17 * (1 - d / R)).toFixed(3) + ')'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      }
      if (mouse) nodes.forEach(function (n) {
        var q = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (q < 190) { g.strokeStyle = 'rgba(74,222,128,' + (.4 * (1 - q / 190)).toFixed(3) + ')'; g.beginPath(); g.moveTo(n.x, n.y); g.lineTo(mouse.x, mouse.y); g.stroke(); }
      });
      if (links.length && sig.length < 7 && Math.random() < dt * 3) { a = links[Math.floor(Math.random() * links.length)]; sig.push({ a: a[0], b: a[1], p: 0 }); }
      sig = sig.filter(function (s) { s.p += dt * .9; return s.p < 1; });
      g.fillStyle = '#4ade80';
      sig.forEach(function (s) { g.globalAlpha = Math.sin(s.p * Math.PI); g.beginPath(); g.arc(s.a.x + (s.b.x - s.a.x) * s.p, s.a.y + (s.b.y - s.a.y) * s.p, 2.4, 0, 6.3); g.fill(); });
      g.globalAlpha = .45;
      nodes.forEach(function (n) { g.beginPath(); g.arc(n.x, n.y, n.r, 0, 6.3); g.fill(); });
      g.globalAlpha = 1;
      start();
    };
    var start = function () { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    size(); start();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; start(); }).observe(cv);
    cv.parentNode.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    cv.parentNode.addEventListener('pointerleave', function () { mouse = null; });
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

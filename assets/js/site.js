/* =====================================================================
   CAROUSEL SCREENS: edit this list to change which app screens appear.
   Each entry is one phone in the "meet the app" carousel, in order.
     src:     image path, relative to index.html (720 px wide works well)
     alt:     description for screen readers
   ===================================================================== */
var SCREENS = [
  { src: 'assets/screens/01-bram-compare.jpg',         alt: 'Uncle Bram and Leif comparing two records' },
  { src: 'assets/screens/02-grandpa-history-card.jpg', alt: 'Grandpa shares a history card about Hawaii in 1942' },
  { src: 'assets/screens/03-map-timeline.jpg',         alt: "A map of Ewa, Oahu and Earl's life timeline, with a quick quiz" },
  { src: 'assets/screens/04-mom-joins.jpg',            alt: 'Mom joins the call with a memory of great-grandma Mary Margaret' },
  { src: 'assets/screens/05-add-mom.jpg',              alt: "Adding Mom to the tree, with a That's all I know option" },
  { src: 'assets/screens/06-call-complete.jpg',        alt: 'Call complete: 70 points, a 4-day streak and a new leaf' }
];

(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal on scroll + count-up ---------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-to'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    function fmt(v) { return dec ? v.toFixed(dec) : String(Math.round(v)); }
    if (reduce || isNaN(to) || !document.documentElement.classList.contains('js')) { el.textContent = fmt(to); return; }
    var dur = 1400, start = null, from = 0;
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = fmt(0);
    requestAnimationFrame(step);
  }

  var targets = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        el.querySelectorAll('.count').forEach(function (c) {
          if (!c.dataset.done) { c.dataset.done = '1'; setTimeout(function () { countUp(c); }, 250); }
        });
        io.unobserve(el);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
    // pre-zero counters so they visibly count when they appear
    if (!reduce && document.documentElement.classList.contains('js')) document.querySelectorAll('.count').forEach(function (c) { c.textContent = c.getAttribute('data-dec') ? (0).toFixed(parseInt(c.getAttribute('data-dec'), 10)) : '0'; });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* ---------- Carousel ---------- */
  var car = document.getElementById('carousel');
  if (car) {
    var vp = document.getElementById('cviewport');
    SCREENS.forEach(function (sc) {
      var slide = document.createElement('div');
      slide.className = 'slide';
      var ph = document.createElement('div');
      ph.className = 'phone';
      var im = document.createElement('img');
      im.src = sc.src; im.alt = sc.alt;
      ph.appendChild(im); slide.appendChild(ph); vp.appendChild(slide);
    });
    var slides = Array.prototype.slice.call(vp.querySelectorAll('.slide'));
    var dotsWrap = document.getElementById('cdots');
    var n = slides.length, cur = (parseInt(new URLSearchParams(location.search).get('slide'), 10) || 0) % slides.length, timer = null, hovering = false, visible = true;
    var staticMode = !document.documentElement.classList.contains('js');
    var INTERVAL = 3500;

    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.className = 'dot';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Screen ' + (i + 1) + ' of ' + n);
      b.addEventListener('click', function () { go(i); restart(); });
      dotsWrap.appendChild(b);
      s.addEventListener('click', function () { if (i !== cur) { go(i); restart(); } });
    });
    var dots = dotsWrap.querySelectorAll('.dot');

    function layout() {
      var w = slides[0].offsetWidth;
      // Same visible gap between every adjacent pair of phones, measured
      // edge to edge after scaling, so neighbors never crowd the center.
      var gap = w * (window.innerWidth <= 700 ? 0.12 : 0.24);
      function scaleAt(a) { return a === 0 ? 1.08 : a === 1 ? 0.84 : 0.7; }
      var xs = [0];
      for (var k = 1; k <= n; k++) xs[k] = xs[k - 1] + w * scaleAt(k - 1) / 2 + gap + w * scaleAt(k) / 2;
      slides.forEach(function (s, i) {
        var off = i - cur;
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
        var a = Math.abs(off);
        var scale = scaleAt(a);
        var x = Math.sign(off) * xs[a];
        var op = a <= 2 ? (a === 0 ? 1 : a === 1 ? 0.92 : 0.5) : 0;
        s.style.transform = 'translate(-50%, -50%) translateX(' + x + 'px) scale(' + scale + ')';
        s.style.opacity = op;
        s.style.zIndex = String(10 - a);
        s.style.filter = a === 0 ? 'none' : 'saturate(0.85)';
        s.style.pointerEvents = a <= 2 ? 'auto' : 'none';
        s.classList.toggle('center', a === 0);
        s.setAttribute('aria-hidden', a === 0 ? 'false' : 'true');
      });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === cur); d.setAttribute('aria-selected', i === cur); });
    }

    function go(i) {
      cur = (i + n) % n;
      layout();
    }
    function next() { go(cur + 1); }
    function prev() { go(cur - 1); }

    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (reduce || staticMode || hovering || !visible) return;
      timer = setInterval(next, INTERVAL);
    }
    function restart() { start(); }

    document.getElementById('cnext').addEventListener('click', function () { next(); restart(); });
    document.getElementById('cprev').addEventListener('click', function () { prev(); restart(); });

    car.addEventListener('mouseenter', function () { hovering = true; stop(); });
    car.addEventListener('mouseleave', function () { hovering = false; start(); });
    car.addEventListener('focusin', function () { hovering = true; stop(); });
    car.addEventListener('focusout', function () { hovering = false; start(); });

    // Keyboard: arrows when the carousel is focused, or when it is on screen
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var focused = car.contains(document.activeElement);
      if (!focused && !visible) return;
      e.preventDefault();
      if (e.key === 'ArrowRight') next(); else prev();
      restart();
    });

    // Swipe / drag
    var sx = null, sy = null, dragging = false;
    vp.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; dragging = true; });
    window.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); restart(); }
    });
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.35 }).observe(car);
    }
    window.addEventListener('resize', layout);
    layout();
    start();
  }

})();

/* ---------- Leif in action: the onboarding call video ----------
   Plays silently on a loop while on screen (not with reduced motion: the
   poster and a play button instead). "Hear the conversation" restarts it from
   the top with sound; while it is unmuted the same button reads "Mute". */
(function () {
  'use strict';
  var v = document.getElementById('callvideo');
  var btn = document.getElementById('callsound');
  var playBtn = document.getElementById('callplay');
  if (!v || !btn || !playBtn) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var label = btn.querySelector('.call-sound-label');
  var visible = false;
  // true once the person has asked for playback (or autoplay is allowed);
  // false after they pause it, so scrolling back doesn't restart it
  var wanted = !reduce;

  v.removeAttribute('controls');
  v.muted = true;
  v.loop = true;

  function setSound(on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    label.textContent = on ? 'Mute' : 'Hear the conversation';
  }
  function showPlay(show) { playBtn.hidden = !show; }

  function tryPlay() {
    var p = v.play();
    if (p && p.catch) {
      p.then(function () { showPlay(false); }).catch(function () {
        // Blocked (autoplay policy, Low Power Mode): fall back to silent, offer a play button.
        if (!v.muted) { v.muted = true; v.loop = true; setSound(false); return tryPlay(); }
        showPlay(true);
      });
    } else { showPlay(false); }
  }

  btn.addEventListener('click', function () {
    if (!v.muted) {
      // Mute: keep playing, back to the silent loop.
      v.muted = true; v.loop = true; setSound(false);
      return;
    }
    wanted = true;
    v.muted = false;
    // With sound it plays once through, then goes back to the silent loop.
    v.loop = false;
    try { v.currentTime = 0; } catch (e) {}
    setSound(true);
    tryPlay();
  });

  playBtn.addEventListener('click', function () { wanted = true; tryPlay(); });
  v.addEventListener('click', function () {
    if (v.paused) { wanted = true; tryPlay(); } else { wanted = false; v.pause(); }
  });
  v.addEventListener('pause', function () { if (!v.ended) showPlay(true); });
  v.addEventListener('play', function () { showPlay(false); });
  v.addEventListener('ended', function () {
    v.muted = true; v.loop = true; setSound(false);
    try { v.currentTime = 0; } catch (e) {}
    if (reduce) { showPlay(true); return; }
    tryPlay();
  });

  if (reduce) showPlay(true);
  // An early play() can be dropped while the file is still loading; try again once it can play.
  v.addEventListener('canplay', function () { if (wanted && visible && v.paused) tryPlay(); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) { if (wanted && v.paused) tryPlay(); }
      else if (!v.paused) { v.pause(); showPlay(false); }
    }, { threshold: 0.3 }).observe(v);
  } else if (!reduce) {
    tryPlay();
  }
})();

/* Screenshot helper: index.html?shot=<id>&y=<offset> jumps to a section on load */
(function () {
  var q = new URLSearchParams(location.search);
  var id = q.get('shot');
  if (!id) return;
  document.documentElement.style.scrollBehavior = 'auto';
  var go = function () {
    var el = document.getElementById(id);
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY + (parseInt(q.get('y'), 10) || 0);
    window.scrollTo(0, y);
  };
  window.addEventListener('load', function () { go(); setTimeout(go, 300); });
})();

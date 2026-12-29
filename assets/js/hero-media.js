/* Bowyard Partners: media hero (photo slideshow, or video when one is supplied).
   Markup: section.bp-phero--media > .bp-hero-media (> video.bp-hero-video?, figure.bp-hero-slide*)
           + .bp-hero-ctrl (button.bp-hero-dot*, button.bp-hero-toggle, .bp-hero-caption) */
(function () {
  'use strict';
  var hero = document.querySelector('.bp-phero--media, .bp-hero--slides');
  if (!hero) return;

  var INTERVAL = 6500;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slides = [].slice.call(hero.querySelectorAll('.bp-hero-slide'));
  var dots = [].slice.call(hero.querySelectorAll('.bp-hero-dot'));
  var caption = hero.querySelector('.bp-hero-caption');
  var copies = [].slice.call(hero.querySelectorAll('.bp-hero-copy'));
  var toggle = hero.querySelector('.bp-hero-toggle');
  var video = hero.querySelector('.bp-hero-video');
  var index = 0, timer = null, playing = !reduce;
  var conn = navigator.connection || {};
  // slide videos: desktop only, never with reduced motion or data saver (the poster photo shows instead)
  var allowVideo = !reduce && !(conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) ;
  var smallScreen = window.matchMedia('(max-width: 900px)').matches;

  function load(slide) {
    var img = slide && slide.querySelector('img[data-src]');
    if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
    var vid = slide && slide.querySelector('video.bp-slide-vid[data-src]');
    if (vid && allowVideo) {
      vid.addEventListener('playing', function () { vid.classList.add('is-playing'); });
      vid.addEventListener('error', function () { vid.remove(); });
      vid.preload = 'auto'; var vs = vid.getAttribute('data-src'); vid.src = smallScreen ? vs.replace(/\.mp4$/, '-m.mp4') : vs; vid.removeAttribute('data-src');
    }
  }

  function syncVideos() {
    slides.forEach(function (s, n) {
      var v = s.querySelector('video.bp-slide-vid'); if (!v || !v.getAttribute('src')) return;
      if (n === index && playing) { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
      else if (n !== index) { v.pause(); try { v.currentTime = 0; } catch (e) {} }
      else v.pause();
    });
  }

  function setToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', playing ? 'false' : 'true');
    toggle.setAttribute('aria-label', playing ? 'Pause background' : 'Play background');
    hero.classList.toggle('is-paused', !playing);
  }

  /* ---------- video mode ---------- */
  if (video) {
    var useVideo = function () {
      hero.classList.add('has-video');
      if (reduce) { video.removeAttribute('autoplay'); video.pause(); playing = false; }
      setToggle();
    };
    video.addEventListener('error', function () { hero.classList.remove('has-video'); video.remove(); startSlides(); }, true);
    var src = video.querySelector('source');
    if (src) src.addEventListener('error', function () { hero.classList.remove('has-video'); video.remove(); startSlides(); });
    useVideo();
    if (toggle) toggle.addEventListener('click', function () {
      playing = !playing;
      if (playing) video.play(); else video.pause();
      setToggle();
    });
    return;
  }

  /* ---------- slideshow mode ---------- */
  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle('is-active', n === index); });
    dots.forEach(function (d, n) {
      d.classList.toggle('is-active', n === index);
      d.setAttribute('aria-current', n === index ? 'true' : 'false');
      // restart the progress bar animation
      var bar = d.querySelector('i'); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    });
    if (caption) caption.textContent = slides[index].getAttribute('data-caption') || '';
    // home: each slide brings its own headline, sentence and call to action
    copies.forEach(function (c, n) {
      var on = n === index;
      c.classList.toggle('is-active', on);
      if (on) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
      [].forEach.call(c.querySelectorAll('a'), function (a) { if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
    });
    load(slides[index]);
    load(slides[(index + 1) % slides.length]);
    syncVideos();
  }

  function schedule() {
    clearInterval(timer);
    if (playing && slides.length > 1) timer = setInterval(function () { show(index + 1); }, INTERVAL);
  }

  function startSlides() {
    hero.style.setProperty('--bp-hero-interval', INTERVAL + 'ms');
    show(0);
    setToggle();
    schedule();
    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); schedule(); }); });
    if (toggle) toggle.addEventListener('click', function () { playing = !playing; setToggle(); schedule(); syncVideos(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearInterval(timer); slides.forEach(function (s) { var v = s.querySelector('video.bp-slide-vid'); if (v) v.pause(); }); }
      else { schedule(); syncVideos(); }
    });
  }

  if (slides.length) startSlides();
})();

/* Bowyard Partners: background videos (inner-page heroes and video bands).
   The poster image shows first. Hero videos load after the page has finished loading;
   band videos load when they scroll into view and pause when they leave it.
   No video loads on phones, on data-saver connections or when reduced motion is set. */
(function () {
  'use strict';
  var videos = document.querySelectorAll('.bp-hero-vid');
  if (!videos.length) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia('(max-width: 900px)').matches;
  var conn = navigator.connection || {};
  var saveData = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  if (reduced || saveData) return;

  Array.prototype.forEach.call(videos, function (video) {
    var box = video.closest('section');
    var toggle = box.querySelector('.bp-vid-toggle');
    var inView = true;

    function userPaused() { return box.classList.contains('is-paused'); }
    function play() { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    function start() {
      video.addEventListener('playing', function () { box.classList.add('is-video'); }, { once: true });
      video.addEventListener('error', function () { video.remove(); if (toggle) toggle.remove(); });
      var vsrc = video.getAttribute('data-src'); video.src = small ? vsrc.replace(/\.mp4$/, '-m.mp4') : vsrc;
      play();
    }

    if (box.classList.contains('bp-band--video') && 'IntersectionObserver' in window) {
      inView = false;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          inView = e.isIntersecting;
          if (inView) { if (!video.src) start(); else if (!userPaused()) play(); }
          else if (video.src) video.pause();
        });
      }, { rootMargin: '200px 0px' }).observe(box);
    } else if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);

    if (toggle) toggle.addEventListener('click', function () {
      var pausing = !video.paused;
      if (pausing) video.pause(); else play();
      box.classList.toggle('is-paused', pausing);
      toggle.setAttribute('aria-pressed', String(pausing));
      toggle.setAttribute('aria-label', pausing ? 'Play background video' : 'Pause background video');
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) video.pause();
      else if (video.src && inView && !userPaused()) play();
    });
  });
})();

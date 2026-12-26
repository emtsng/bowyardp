/* Bowyard Partners: restrained, accessible motion.
   - Scroll reveal: content eases up into place as it enters the viewport.
   - Hero entrance: headline, description and facts arrive in sequence.
   - Page transitions: a short fade between internal pages.
   Everything is skipped when the visitor prefers reduced motion, and the
   page stays fully visible if this script fails to load. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  var root = document.documentElement;
  root.classList.add('js-motion');

  // ---- hero entrance ------------------------------------------------
  var heroParts = document.querySelectorAll(
    '.bp-phero-main > *, .bp-phero-facts > *, .bp-hero-content > *, .bp-bio-text > *'
  );
  heroParts.forEach(function (el, i) {
    el.classList.add('bp-enter');
    el.style.transitionDelay = Math.min(i * 70, 560) + 'ms';
  });
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add('is-loaded'); });
  });

  // ---- scroll reveal ------------------------------------------------
  // Items inside these groups are staggered left to right.
  var groups = [
    '.bp-practice-grid', '.bp-team-grid', '.bp-values', '.bp-steps',
    '.bp-client-grid', '.bp-pillar-grid', '.bp-stats-inner',
    '.bp-event-grid', '.bp-work-list', '.bp-exp-rows', '.bp-announce-list',
    '.bp-member-list', '.bp-innov-list', '.bp-chips', '.bp-mv', '.bp-innov-grid'
  ];
  // Single blocks that reveal on their own.
  var singles = [
    // grids drawn with a gap background reveal as one block, so no empty cells show
    '.bp-cap-grid', '.bp-related-grid', '.bp-ins-grid',
    '.bp-head-grid', '.bp-row-head', '.bp-intro-grid', '.bp-innov-head', '.bp-split-body',
    '.bp-split-img', '.bp-cta-inner', '.bp-testi .bp-container', '.bp-quote .bp-container',
    '.bp-tl-item', '.bp-bio-sidebar-item', '.bp-bio-main > p', '.bp-fee', '.bp-appear',
    '.section > .bp-container > .kicker', '.section > .bp-container > h2',
    '.section-sm > .bp-container > .kicker', '.section-sm > .bp-container > h2',
    '.section-sm > .bp-container > h3'
  ];

  var targets = [];
  var seen = new Set();
  function add(el, delay) {
    if (seen.has(el) || el.closest('.bp-phero, .bp-hero, .bp-bio-hero, .bp-nav, .bp-mobile-nav, .bp-footer')) return;
    seen.add(el);
    el.classList.add('bp-reveal');
    if (delay) el.style.transitionDelay = delay + 'ms';
    targets.push(el);
  }
  document.querySelectorAll(groups.join(',')).forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (child, i) { add(child, Math.min(i, 7) * 80); });
  });
  document.querySelectorAll(singles.join(',')).forEach(function (el) { add(el, 0); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  targets.forEach(function (el) { io.observe(el); });

  // Clear stagger delays once revealed, so hover effects respond instantly.
  document.addEventListener('transitionend', function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains('is-in') && e.propertyName === 'transform') t.style.transitionDelay = '';
  });

  // ---- page transitions --------------------------------------------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin && location.protocol !== 'file:') return;
    if (/^https?:/i.test(href) && url.host !== location.host) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    root.classList.add('is-leaving');
    setTimeout(function () { location.href = a.href; }, 180);
  });
  // Restore the page when returning with the back button.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('is-leaving');
  });
})();


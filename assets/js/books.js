/* Books: show one category at a time, "which book first" picker, pointer tilt on each book, reveal on scroll, buy-click tracking. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.bk-card'));

  // Tally of ready and coming books
  var n = function (c) { return Number(c.dataset.n) || 1; };
  var ready = 0, soon = 0;
  cards.forEach(function (c) { if (c.dataset.s === 'ready') ready += n(c); else soon += n(c); });
  var r = document.getElementById('bk-ready'), s = document.getElementById('bk-soon');
  if (r) r.textContent = ready;
  if (s) s.textContent = soon;
  var cats = document.querySelectorAll('.bk-cat');

  // Filter chips
  var chips = document.querySelectorAll('.bk-chip');
  function filter(f) {
    chips.forEach(function (c) { var on = c.dataset.f === f; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    cats.forEach(function (c) { c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f); });
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { filter(c.dataset.f); }); });

  // Picker: light up the matching book
  var needs = document.querySelectorAll('.bk-need');
  needs.forEach(function (b) {
    b.addEventListener('click', function () {
      var card = document.getElementById(b.dataset.go);
      if (!card) return;
      needs.forEach(function (n) { n.classList.toggle('on', n === b); });
      filter('all');
      card.classList.remove('lit'); void card.offsetWidth; card.classList.add('lit');
      card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      var d = card.querySelector('details'); if (d) d.open = true;
    });
  });

  // Tilt each book toward the pointer
  if (!reduce) {
    cards.forEach(function (c) {
      var book = c.querySelector('.book'), box = c.querySelector('.bk-3d');
      if (!book || !box) return;
      box.addEventListener('pointermove', function (e) {
        var rc = box.getBoundingClientRect();
        var x = (e.clientX - rc.left) / rc.width - 0.5, y = (e.clientY - rc.top) / rc.height - 0.5;
        book.style.setProperty('--ry', (x * 34 - 8).toFixed(1) + 'deg');
        book.style.setProperty('--rx', (-y * 16).toFixed(1) + 'deg');
      });
      box.addEventListener('pointerleave', function () { book.style.removeProperty('--ry'); book.style.removeProperty('--rx'); });
    });
  }

  // Reveal on scroll
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    cards.forEach(function (c, i) { c.classList.add('bk-rv'); c.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(c); });
  }

  // Track buy clicks as checkout starts
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-book]');
    if (a && window.oaTrack) window.oaTrack('InitiateCheckout', { content_name: a.dataset.book, value: Number(a.dataset.value) || 0, currency: a.dataset.cur || 'USD' });
  });
})();

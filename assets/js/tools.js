/* DoingTools: one button per tool. Download buttons ask GitHub for the newest installer when clicked
   and pick the one for this device, so links never go stale. "Done it" is remembered on this device only. */
(function () {
  var ua = navigator.userAgent || '';
  var os = /Android/i.test(ua) ? 'android'
    : /iPhone|iPad|iPod/i.test(ua) ? 'ios'
    : /Windows/i.test(ua) ? 'win'
    : /Macintosh|Mac OS X/i.test(ua) ? (navigator.maxTouchPoints > 1 ? 'ios' : 'mac')
    : /Linux|X11|CrOS/i.test(ua) ? 'linux' : '';
  var NAMES = { win: 'Windows', mac: 'Mac', linux: 'Linux', android: 'Android' };
  var track = function (name, p) { if (window.oaTrack) window.oaTrack(name, p); };

  /* Download buttons */
  document.querySelectorAll('.t-dl').forEach(function (a) {
    var pattern = a.dataset[os];
    if (!pattern) {
      // No installer for this device: phones get "use a computer", unsupported desktops get set-up help.
      var note = a.closest('.t-card').querySelector('.t-note');
      if (os === 'ios' || os === 'android') {
        a.textContent = 'Send it to my computer';
        a.removeAttribute('target');
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var link = location.href.split('#')[0] + '#' + a.dataset.tool;
          if (navigator.share) navigator.share({ title: 'DoingTools', url: link }).catch(function () {});
          else if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { a.textContent = 'Link copied'; });
        });
        if (note) note.textContent = 'This is a computer app. Share this page to your computer and press the button there.';
      } else {
        a.textContent = 'Have it set up for me';
        a.href = a.dataset.wa;
      }
      return;
    }
    a.textContent = 'Download for ' + NAMES[os];
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var fallback = a.href, label = a.textContent;
      a.textContent = 'Getting the latest…';
      fetch('https://api.github.com/repos/' + a.dataset.repo + '/releases/latest')
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (rel) {
          var re = new RegExp(pattern, 'i');
          var asset = (rel.assets || []).filter(function (x) { return re.test(x.name); })[0];
          location.href = asset ? asset.browser_download_url : fallback;
        })
        .catch(function () { window.open(fallback, '_blank', 'noopener'); })
        .then(function () { setTimeout(function () { a.textContent = label; }, 2500); });
    });
  });

  /* Count starts, by tool */
  document.querySelectorAll('.t-do').forEach(function (a) {
    a.addEventListener('click', function () { track('StartTool', { tool: a.dataset.tool }); });
  });

  /* "Done it": remembered on this device */
  var KEY = 'oa-tools-done', done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  var count = document.querySelector('.t-count'), num = document.querySelector('[data-count]');
  function paint() {
    var n = 0;
    document.querySelectorAll('.t-card').forEach(function (c) {
      var on = !!done[c.dataset.id]; if (on) n++;
      c.classList.toggle('is-done', on);
      var b = c.querySelector('.t-done');
      b.setAttribute('aria-pressed', on); b.textContent = on ? 'Done ✓' : 'Done it';
    });
    if (num) num.textContent = n;
    if (count) count.hidden = n === 0;
  }
  document.querySelectorAll('.t-done').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.closest('.t-card').dataset.id;
      if (done[id]) delete done[id]; else { done[id] = 1; track('CompleteTool', { tool: id }); }
      try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {}
      paint();
    });
  });
  paint();
})();

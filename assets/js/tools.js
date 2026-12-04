/* Problems we solve: every fix here runs in the visitor's browser. Nothing typed is sent anywhere. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function track(name) { if (window.oaTrack) window.oaTrack('UseTool', { tool: name }); }
  var used = {};
  function once(name) { if (!used[name]) { used[name] = 1; track(name); } }

  /* ---------- open and close problems ---------- */
  var heads = document.querySelectorAll('button.pb-h');
  function open(btn, on, scroll) {
    var panel = $(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', on ? 'true' : 'false'); panel.hidden = !on;
    if (on && scroll) btn.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (on) { var init = INIT[btn.parentNode.id]; if (init && !init.done) { init.done = 1; init(); } }
  }
  heads.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-expanded') !== 'true'; open(b, on);
      if (on) { try { history.replaceState(null, '', '#' + b.parentNode.id); } catch (e) {} }
    });
  });
  function fromHash() {
    var li = location.hash && document.getElementById(location.hash.slice(1));
    var b = li && li.querySelector('button.pb-h'); if (b) open(b, true, true);
  }
  window.addEventListener('hashchange', fromHash);

  /* ---------- filter ---------- */
  var pf = $('pf');
  if (pf) pf.addEventListener('input', function () {
    var q = pf.value.toLowerCase().trim(), any = false;
    document.querySelectorAll('.pb').forEach(function (li) {
      var hit = !q || (li.getAttribute('data-k') + ' ' + li.textContent).toLowerCase().indexOf(q) > -1;
      li.hidden = !hit; any = any || hit;
    });
    $('p-none').hidden = any;
  });

  var INIT = {};

  /* ---------- CV match ---------- */
  INIT.cv = function () {
    var STOP = ('a about above after again all also am an and any are as at be been being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its itself just me more most my no nor not now of off on once only or other our ours out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours able across within etc per role job work working team teams company us we\'re you\'ll candidate candidates looking ideal including include strong good great excellent must plus year years experience new well based make use using within across join apply responsibilities requirements required preferred ability skills skill knowledge day days time part full other others may hiring hire hired remote run build own lead across help want seeking seek opportunity position based').split(' ');
    var S = {}; STOP.forEach(function (w) { S[w] = 1; });
    function terms(t) {
      var ws = t.toLowerCase().replace(/[^a-z0-9+#.\- ]+/g, ' ').split(/\s+/).map(function (w) { return w.replace(/^[.\-]+|[.\-]+$/g, ''); })
        .filter(function (w) { return w.length > 2 && !S[w] && !/^\d+$/.test(w); });
      var f = {}; ws.forEach(function (w) { f[w] = (f[w] || 0) + 1; });
      for (var i = 0; i < ws.length - 1; i++) { var bg = ws[i] + ' ' + ws[i + 1]; f[bg] = (f[bg] || 0) + 0.5; }
      return f;
    }
    function has(cv, w) { return cv.indexOf(w) > -1 || (w.length > 5 && cv.indexOf(w.slice(0, w.length - 2)) > -1); }
    $('cv-go').addEventListener('click', function () {
      var a = $('cv-a').value, b = $('cv-b').value, out = $('cv-out');
      out.textContent = '';
      if (a.trim().length < 80 || b.trim().length < 80) { out.appendChild(el('p', 'cv-h', 'Paste a little more of both: your CV and the full job ad.')); return; }
      var jf = terms(b), cv = ' ' + a.toLowerCase().replace(/\s+/g, ' ') + ' ';
      var keys = Object.keys(jf).filter(function (k) { return jf[k] >= (k.indexOf(' ') > -1 ? 1 : 1); })
        .sort(function (x, y) { return jf[y] - jf[x]; }).slice(0, 30);
      var got = keys.filter(function (k) { return has(cv, k); }), miss = keys.filter(function (k) { return !has(cv, k); });
      var pct = keys.length ? Math.round(got.length / keys.length * 100) : 0;
      var sc = el('div', 'cv-score'), ring = el('div', 'cv-ring'); ring.style.setProperty('--v', pct); ring.appendChild(el('b', '', pct + '%'));
      var msg = pct >= 70 ? 'Strong match. Tidy the wording and send it.' : pct >= 45 ? 'Close. Work in the missing words that are true of you.' : 'Weak match for this ad. Rewrite your summary and first role around its main words.';
      sc.appendChild(ring); sc.appendChild(el('p', '', msg)); out.appendChild(sc);
      out.appendChild(el('p', 'cv-h', 'Missing from your CV (most important first)')); out.appendChild(list(miss.slice(0, 15), 'cv-words miss'));
      out.appendChild(el('p', 'cv-h', 'Already there')); out.appendChild(list(got.slice(0, 15), 'cv-words'));
      once('cv');
    });
  };

  /* ---------- Week ---------- */
  INIT.week = function () {
    var days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var data = store('oa-week') || { one: '', d: {} }, box = $('wk-days');
    $('wk-one').value = data.one || '';
    days.forEach(function (d) {
      var l = el('label', '', d), t = document.createElement('textarea'); t.value = data.d[d] || ''; t.placeholder = 'One or two things';
      t.addEventListener('input', function () { data.d[d] = t.value; store('oa-week', data); once('week'); });
      l.appendChild(t); box.appendChild(l);
    });
    $('wk-one').addEventListener('input', function (e) { data.one = e.target.value; store('oa-week', data); once('week'); });
    $('wk-print').addEventListener('click', function () { window.print(); });
    $('wk-clear').addEventListener('click', function () {
      if (!confirm('Clear this week and start a new one?')) return;
      data = { one: '', d: {} }; store('oa-week', data); $('wk-one').value = ''; box.querySelectorAll('textarea').forEach(function (t) { t.value = ''; });
    });
  };

  /* ---------- Board ---------- */
  INIT.board = function () {
    var COLS = ['To do', 'Doing', 'Done'], tasks = store('oa-board') || [], wrap = $('kb-cols'), drag = null;
    function save() { store('oa-board', tasks); }
    function draw() {
      wrap.textContent = '';
      COLS.forEach(function (name, c) {
        var col = el('div', 'kb-col'); col.setAttribute('data-c', c);
        var mine = tasks.filter(function (t) { return t.c === c; });
        var h = el('h3', '', name); h.appendChild(el('small', '', String(mine.length))); col.appendChild(h);
        var ul = el('ul', 'kb-list');
        mine.forEach(function (t) {
          var li = el('li', 'kb-card'); li.draggable = true; li.appendChild(el('p', '', t.t));
          var bar = el('div', 'kb-b');
          if (c > 0) bar.appendChild(btn('Back', 'Move “' + t.t + '” back to ' + COLS[c - 1], function () { t.c--; save(); draw(); }));
          if (c < 2) bar.appendChild(btn(c === 1 ? 'Done' : 'Start', 'Move “' + t.t + '” to ' + COLS[c + 1], function () { t.c++; save(); draw(); }));
          bar.appendChild(btn('Remove', 'Remove “' + t.t + '”', function () { tasks.splice(tasks.indexOf(t), 1); save(); draw(); }));
          li.appendChild(bar);
          li.addEventListener('dragstart', function () { drag = t; });
          ul.appendChild(li);
        });
        col.appendChild(ul);
        col.addEventListener('dragover', function (e) { e.preventDefault(); col.classList.add('over'); });
        col.addEventListener('dragleave', function () { col.classList.remove('over'); });
        col.addEventListener('drop', function (e) { e.preventDefault(); col.classList.remove('over'); if (drag) { drag.c = c; drag = null; save(); draw(); } });
        wrap.appendChild(col);
      });
    }
    $('kb-add').addEventListener('submit', function (e) {
      e.preventDefault(); var v = $('kb-in').value.trim(); if (!v) return;
      tasks.push({ t: v, c: 0 }); $('kb-in').value = ''; save(); draw(); once('board');
    });
    draw();
  };

  /* ---------- Voice typing ---------- */
  INIT.voice = function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, go = $('vt-go'), out = $('vt-out');
    $('vt-copy').addEventListener('click', function () { copy(out.value, $('vt-copy')); });
    $('vt-clear').addEventListener('click', function () { out.value = ''; });
    if (!SR) { go.disabled = true; $('vt-note').textContent = 'This browser can’t do voice typing. Open this page in Chrome, Edge or Safari. On a phone, your keyboard’s microphone key does the same job.'; return; }
    var rec = null, on = false, base = '';
    go.addEventListener('click', function () {
      if (on) { rec.stop(); return; }
      rec = new SR(); rec.lang = $('vt-lang').value; rec.continuous = true; rec.interimResults = true;
      base = out.value ? out.value.replace(/\s*$/, ' ') : '';
      rec.onresult = function (e) {
        var fin = '', tmp = '';
        for (var i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript; else tmp += e.results[i][0].transcript; }
        if (fin) base += fin.trim() + ' ';
        out.value = base + tmp;
      };
      rec.onerror = function (e) { $('vt-note').textContent = e.error === 'not-allowed' ? 'Microphone blocked. Allow it in your browser’s address bar, then try again.' : 'Voice typing stopped (' + e.error + '). Press Start speaking again.'; };
      rec.onend = function () { on = false; go.textContent = 'Start speaking'; };
      rec.start(); on = true; go.textContent = 'Stop'; once('voice');
    });
  };

  /* ---------- Voiceover ---------- */
  INIT.tts = function () {
    var syn = window.speechSynthesis, sel = $('ts-voice');
    if (!syn) { $('ts-go').disabled = true; return; }
    function fill() {
      var vs = syn.getVoices(); if (!vs.length) return; sel.textContent = '';
      vs.sort(function (a, b) { return (b.lang.indexOf('en') === 0) - (a.lang.indexOf('en') === 0); }).forEach(function (v, i) {
        var o = document.createElement('option'); o.value = v.name; o.textContent = v.name + ' (' + v.lang + ')'; if (/en-(NG|GB)/.test(v.lang) && !sel.value) o.selected = true; sel.appendChild(o);
      });
    }
    fill(); syn.addEventListener && syn.addEventListener('voiceschanged', fill);
    $('ts-go').addEventListener('click', function () {
      var t = $('ts-in').value.trim(); if (!t) { $('ts-in').focus(); return; }
      syn.cancel(); var u = new SpeechSynthesisUtterance(t);
      var v = syn.getVoices().filter(function (x) { return x.name === sel.value; })[0]; if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = parseFloat($('ts-rate').value) || 1; syn.speak(u); once('tts');
    });
    $('ts-stop').addEventListener('click', function () { syn.cancel(); });
  };

  /* ---------- Screen recorder ---------- */
  INIT.rec = function () {
    var go = $('rc-go'), st = $('rc-state'), vid = $('rc-vid'), dl = $('rc-dl');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || !window.MediaRecorder) { go.disabled = true; $('rc-note').textContent = 'This device can’t record its screen from a web page. Phones have their own screen recorder in the quick settings.'; return; }
    var mr = null, chunks = [], streams = [], t0 = 0, tick = 0;
    function stopAll() { streams.forEach(function (s) { s.getTracks().forEach(function (tr) { tr.stop(); }); }); streams = []; clearInterval(tick); }
    go.addEventListener('click', function () {
      if (mr && mr.state === 'recording') { mr.stop(); return; }
      navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }).then(function (scr) {
        streams.push(scr);
        var withMic = $('rc-mic').checked ? navigator.mediaDevices.getUserMedia({ audio: true }).catch(function () { return null; }) : Promise.resolve(null);
        return withMic.then(function (mic) {
          var tracks = scr.getVideoTracks().slice(), AC = window.AudioContext || window.webkitAudioContext;
          var auds = [scr].concat(mic ? [mic] : []).filter(function (s) { return s.getAudioTracks().length; });
          if (mic) streams.push(mic);
          if (auds.length > 1 && AC) {
            var ac = new AC(), dest = ac.createMediaStreamDestination();
            auds.forEach(function (s) { ac.createMediaStreamSource(s).connect(dest); }); tracks = tracks.concat(dest.stream.getAudioTracks());
          } else if (auds.length) tracks = tracks.concat(auds[0].getAudioTracks());
          var mix = new MediaStream(tracks); chunks = [];
          var type = ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4'].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0];
          mr = new MediaRecorder(mix, type ? { mimeType: type } : undefined);
          mr.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
          mr.onstop = function () {
            stopAll(); var blob = new Blob(chunks, { type: mr.mimeType || 'video/webm' }), url = URL.createObjectURL(blob);
            vid.src = url; vid.hidden = false; dl.href = url; dl.download = 'my-explainer.' + (/mp4/.test(blob.type) ? 'mp4' : 'webm'); dl.hidden = false;
            st.className = 'rc-state'; st.textContent = 'Done. Watch it back, then download.'; go.textContent = 'Record again';
          };
          scr.getVideoTracks()[0].addEventListener('ended', function () { if (mr.state === 'recording') mr.stop(); });
          mr.start(1000); t0 = Date.now(); go.textContent = 'Stop recording'; st.className = 'rc-state live';
          tick = setInterval(function () { var s = Math.round((Date.now() - t0) / 1000); st.textContent = 'Recording ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }, 500);
          once('rec');
        });
      }).catch(function () { st.className = 'rc-state'; st.textContent = 'Recording didn’t start. Choose a screen, window or tab to share.'; });
    });
  };

  /* ---------- SEO check ---------- */
  INIT.seo = function () {
    $('sc-go').addEventListener('click', function () {
      var src = $('sc-in').value, out = $('sc-out'); out.textContent = '';
      if (src.indexOf('<') < 0) { out.appendChild(item('bad', 'That doesn’t look like page source. Open your page, press Ctrl+U, copy everything and paste it here.')); return; }
      var doc = new DOMParser().parseFromString(src, 'text/html');
      function meta(sel) { var m = doc.querySelector(sel); return m ? (m.getAttribute('content') || '').trim() : ''; }
      var title = (doc.querySelector('title') || {}).textContent || '', d = meta('meta[name="description"]'), h1 = doc.querySelectorAll('h1').length;
      var imgs = doc.querySelectorAll('img'), noAlt = Array.prototype.filter.call(imgs, function (i) { return !i.hasAttribute('alt'); }).length;
      title = title.trim();
      out.appendChild(!title ? item('bad', 'No page title. Add a <title> that says what the page is and who it is for.') : title.length > 65 ? item('meh', 'Title is ' + title.length + ' characters; Google shows about 60. Put the key words first.') : item('', 'Title: “' + title + '” (' + title.length + ' characters).'));
      out.appendChild(!d ? item('bad', 'No meta description. Write one or two sentences (about 150 characters) that make people click.') : d.length > 165 || d.length < 70 ? item('meh', 'Meta description is ' + d.length + ' characters; aim for 70 to 160.') : item('', 'Meta description is a good length (' + d.length + ' characters).'));
      out.appendChild(h1 === 1 ? item('', 'One main heading (H1). Good.') : h1 === 0 ? item('bad', 'No main heading (H1). Give the page one clear headline.') : item('meh', h1 + ' main headings (H1). Keep one.'));
      out.appendChild(noAlt ? item('meh', noAlt + ' of ' + imgs.length + ' images have no alt text. Describe each image in a few words.') : item('', 'Every image has alt text.'));
      out.appendChild(doc.querySelector('link[rel="canonical"]') ? item('', 'Canonical link set.') : item('meh', 'No canonical link. Add one so Google knows the main address of this page.'));
      out.appendChild(meta('meta[property="og:image"]') ? item('', 'Share image set for WhatsApp, Facebook and LinkedIn.') : item('meh', 'No share image (og:image). Links to this page will share without a picture.'));
      out.appendChild(doc.querySelector('meta[name="viewport"]') ? item('', 'Set up for phones (viewport).') : item('bad', 'Not set up for phones. Add a viewport meta tag.'));
      var robots = meta('meta[name="robots"]'); if (/noindex/i.test(robots)) out.appendChild(item('bad', 'This page tells Google not to list it (noindex). Remove that if you want to be found.'));
      once('seo');
    });
  };

  /* ---------- helpers ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function list(arr, cls) { var u = el('ul', cls); if (!arr.length) u.appendChild(el('li', '', 'None')); arr.forEach(function (w) { u.appendChild(el('li', '', w)); }); return u; }
  function item(cls, text) { return el('li', cls, text); }
  function btn(text, label, fn) { var b = el('button', '', text); b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; }
  function copy(text, b) {
    var done = function () { var o = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = o; }, 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {}); else { var t = el('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }

  fromHash();
})();

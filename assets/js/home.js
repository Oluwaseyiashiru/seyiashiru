(function () {
  'use strict';
  var OA = window.OA;

  /* the logo writes itself in only once the image has arrived, so the writing is never missed on a slow connection */
  (function () {
    var wm = document.querySelector('.wordmark'); if (!wm) return;
    var started = false;
    function go() { if (started) return; started = true; requestAnimationFrame(function () { wm.classList.add('go'); }); }
    function shown() { var imgs = wm.querySelectorAll('img'); for (var i = 0; i < imgs.length; i++) if (getComputedStyle(imgs[i]).display !== 'none') return imgs[i]; return imgs[0]; }
    function watch() {
      var img = shown();
      if (img.complete && img.naturalWidth) { (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(go); }
      else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', go, { once: true }); }
    }
    watch(); setTimeout(go, 4000);
    document.addEventListener('oa-theme', function () { if (!started) watch(); });
  })();
  var core = document.getElementById('core');
  var halo = core.querySelector('.core-halo');
  var hovering = false, leaving = false;

  function coreCenter() {
    var r = core.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 };
  }

  function wide() { return window.innerWidth > 760; }
  function ringBox() { var r = document.getElementById('ring'); return r.offsetWidth / 2 + 10; }

  var field = OA.field(document.getElementById('field'), {
    mode: 'orbit', seed: 5,
    count: function (W) { return W < 700 ? 34 : 58; },
    center: coreCenter,
    /* computer: labels keep clear of the icon and its words; phone: they may cross it, as a fading ghost */
    inner: function () { return core.offsetWidth * (wide() ? 0.66 : 0.46); },
    clear: function () { return wide() ? 0 : core.offsetWidth * 0.44; },
    guard: function () { return wide() ? ringBox() : 0; },
    speedMul: function () { return hovering ? 0.3 : 1; },
    order: function () { return window.OA_ORDER || 0; }
  });
  window.OA_FIELD = field;

  /* The portrait leans toward you, and the noise calms as you reach it */
  core.addEventListener('pointerenter', function () { hovering = true; });
  core.addEventListener('pointerleave', function () { hovering = false; halo.style.transform = ''; });
  core.addEventListener('pointermove', function (e) {
    if (OA.reduce) return;
    var c = coreCenter(), dx = (e.clientX - c.x) / c.r, dy = (e.clientY - c.y) / c.r;
    halo.style.transform = 'perspective(700px) rotateY(' + (dx * 10).toFixed(2) + 'deg) rotateX(' + (-dy * 10).toFixed(2) + 'deg) scale(1.03)';
  });

  /* Click the icon: the running stops, everything comes to you */
  core.addEventListener('click', function (e) {
    if (OA.reduce || leaving) return;
    e.preventDefault();
    leaving = true;
    core.classList.add('leaving');
    var ring = document.getElementById('ring'); ring.style.transition = 'opacity .3s'; ring.style.opacity = '0';
    field.collapse();
    var href = core.getAttribute('href');
    setTimeout(function () { window.location.href = href; }, 900);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) window.location.reload(); });

  /* The circling words: the instruction twice, and About standing alone in the middle of the gap */
  var ringPath = document.getElementById('ring-path'), instr = document.getElementById('ring-instr'), about = document.getElementById('ring-about');
  function fitRing() {
    if (!ringPath || !instr || !instr.getComputedTextLength) return;
    var L = ringPath.getTotalLength(), aboutText = about.parentNode;
    var size = 12;
    for (var i = 0; i < 4; i++) {
      instr.style.fontSize = aboutText.style.fontSize = size + 'px';
      var used = instr.getComputedTextLength(), al = aboutText.getComputedTextLength();
      var target = L - al - size * 1.6;                 /* just enough room left for About, with a breath either side */
      size = Math.max(7, Math.min(22, size * target / used));
    }
    instr.style.fontSize = aboutText.style.fontSize = size + 'px';
    used = instr.getComputedTextLength();
    var mid = (used + L) / 2;
    about.setAttribute('startOffset', mid.toFixed(1));
    /* an arrow outside the ring points in at About and travels round with it */
    var ptr = document.getElementById('about-ptr');
    if (ptr) {
      var pt = ringPath.getPointAtLength(mid % L), ux = pt.x - 150, uy = pt.y - 150, ul = Math.sqrt(ux * ux + uy * uy) || 1;
      var R = 138 + size * 1.1 + 24, ang = Math.atan2(uy, ux) * 180 / Math.PI + 180;
      ptr.setAttribute('transform', 'translate(' + (150 + ux / ul * R).toFixed(1) + ',' + (150 + uy / ul * R).toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
    }
  }

  /* the quote stays on one line: shrink to fit; on very narrow screens let it break at the sentence */
  var hq = document.getElementById('hq'), fig = hq && hq.closest('.home-quote');
  function fitQuote() {
    if (!hq) return;
    fig.classList.remove('wrap'); var size = 16; hq.style.fontSize = size + 'px';
    var room = fig.clientWidth;
    while (hq.scrollWidth > room && size > 11) { size -= 0.5; hq.style.fontSize = size + 'px'; }
    if (hq.scrollWidth > room) { fig.classList.add('wrap'); hq.style.fontSize = '12px'; }
  }
  fitQuote(); window.addEventListener('resize', fitQuote);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitQuote);

  var go = function () { fitRing(); field.layout(); field.start(); };
  window.addEventListener('resize', fitRing);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
})();

/* Home, second act: scrolling turns the chaos into order, then the page tells the story */
(function () {
  'use strict';
  var act = document.getElementById('act1'), stage = document.getElementById('stage');
  var card = document.getElementById('order-card'), cue = document.getElementById('scroll-cue');
  var reduce = window.OA && window.OA.reduce, raf = 0;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function update() {
    raf = 0;
    var run = act.offsetHeight - window.innerHeight, y = -act.getBoundingClientRect().top;
    var p = run > 0 ? clamp(y / run) : 0;
    var ord = clamp((p - 0.08) / 0.62);
    window.OA_ORDER = reduce ? (ord > .5 ? 1 : 0) : ord;
    stage.style.setProperty('--ord', ord.toFixed(3));
    stage.classList.toggle('ordered', ord > 0.85);
    cue.style.opacity = String(1 - clamp(p / 0.08));
  }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', update); update();

})();

/* Home: type a problem, see what solves it. Matching runs in the browser: no server, no cost per search. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = (window.OA_LINKS && window.OA_LINKS.whatsapp) || 'https://wa.me/2347033134979';

  /* Each entry: the problem in the visitor's words, what they get, where it goes, and the words that point to it. */
  var C = [
    { kind: 'Free first step, and half your pack', t: 'You learned something and don’t know what to do next',
      d: 'Bring the video, sermon, course, post or AI answer. Get your first step and half of a full plan made from it.',
      go: 'start.html', cta: 'Turn it into a step',
      k: 'tutorial video youtube watched watch sermon course class lecture book read podcast post learned learn heard notes ai chatgpt answer next apply implement use what now stuck idea knowledge information webinar training lesson study' },
    { kind: 'Free tool, runs here', t: 'Your CV doesn’t fit the jobs you apply for',
      d: 'Paste your CV and the job ad. See your match and the words the employer is looking for.',
      go: 'tools.html#cv', cta: 'Check my CV',
      k: 'cv resume curriculum job application apply interview replies reply rejected rejection ats hired hiring recruiter employer callback shortlisted shortlist vacancy cover letter' },
    { kind: 'Training I lead', t: 'You want a remote job, or clients abroad',
      d: 'Everything Remote Job trains people to land remote roles and freelance work, step by step.',
      go: 'https://everythingremotejob.com/', cta: 'Visit Everything Remote Job', ext: true,
      k: 'remote job work home abroad dollar dollars freelance freelancer freelancing international online earn earning income salary upwork fiverr career employment unemployed jobless switch' },
    { kind: 'Paid review', t: 'You have a business idea and don’t know if it will work',
      d: 'The Roast Room tests your idea with a panel before you put money into it.',
      go: 'roast.html', cta: 'Get my idea roasted',
      k: 'business idea startup start validate validation product launch pricing price customers market investors pitch side hustle venture shop brand sell selling plan money capital' },
    { kind: 'Free live session', t: 'You keep putting things off',
      d: 'DO THIS is a live session where you do the thing with others, not just hear about it.',
      go: 'dothis/', cta: 'Join DO THIS',
      k: 'procrastinate procrastination putting off delay start starting motivation motivated discipline accountability consistent consistency lazy focus distracted habit finish done action' },
    { kind: 'Free tool, runs here', t: 'Your week runs you',
      d: 'Set one priority and plan seven days. Saved on your own device.',
      go: 'tools.html#week', cta: 'Plan my week',
      k: 'plan planning week weekly schedule organise organize overwhelmed busy priorities priority time manage management todo list calendar diary routine' },
    { kind: 'Free tool, runs here', t: 'Your tasks are scattered everywhere',
      d: 'One board: to do, doing, done. Move tasks as you go.',
      go: 'tools.html#board', cta: 'Open my board',
      k: 'task tasks project projects kanban board track tracking progress asana trello notion team deadline organise organize scattered' },
    { kind: 'Free tool, runs here', t: 'Typing is slowing you down',
      d: 'Speak, and it types. Copy the text anywhere.',
      go: 'tools.html#voice', cta: 'Start voice typing',
      k: 'typing type slow write writing speak dictate dictation transcribe transcription voice keyboard notes essay message' },
    { kind: 'Free tool, runs here', t: 'You need a voiceover',
      d: 'Paste your text and hear it read aloud in the voice you choose.',
      go: 'tools.html#tts', cta: 'Make a voiceover',
      k: 'voiceover voice over narration narrate read aloud audio text speech listen elevenlabs advert ad reel' },
    { kind: 'Free tool, runs here', t: 'You need to show someone how, on video',
      d: 'Record your screen with your voice and download the video. Works on a computer.',
      go: 'tools.html#rec', cta: 'Record my screen',
      k: 'record recording screen explain explainer show demo walkthrough teach tutorial loom video presentation' },
    { kind: 'Free checklist, runs here', t: 'Your website isn’t showing up on Google',
      d: 'Paste your page and check the basics Google reads first.',
      go: 'tools.html#seo', cta: 'Check my page',
      k: 'website site google seo ranking rank traffic visitors search page blog found visible' },
    { kind: 'Set up for you', t: 'Clients can’t book time with you easily',
      d: 'A free booking page, set up for you or done yourself with Google Calendar.',
      go: 'tools.html#book', cta: 'See the options',
      k: 'booking book appointment appointments calendly schedule meeting meetings clients consultation calendar' },
    { kind: 'Set up for you', t: 'You need images or video made with AI',
      d: 'An open-source AI studio, set up on your own machine or server.',
      go: 'tools.html#ai', cta: 'See the options',
      k: 'image images picture pictures design graphics flyer ai video thumbnail photo generate higgsfield midjourney' },
    { kind: 'Speaking and workshops', t: 'Your team or audience hears a lot and does little',
      d: 'A keynote or workshop where people leave with a step they can take the same day.',
      go: 'speak.html', cta: 'Book Oluwaseyi to speak',
      k: 'speaker speak speaking event conference church school students staff team workshop keynote training seminar retreat youth company organisation' },
    { kind: '$5/month', t: 'You have a whole library to work through',
      d: 'Deeper Systems: ten full packs a month from your own links and uploads.',
      go: 'commit.html', cta: 'See Deeper Systems',
      k: 'many lots library courses playlist series content videos sermons books monthly subscription' }
  ];
  var STOP = /^(i|im|i'm|me|my|a|an|the|to|and|or|of|in|on|for|it|is|am|are|be|do|don|dont|don't|t|not|what|how|with|but|so|that|this|can|cant|can't|want|need|know|get|have|has|just|really|keep|very|too|at|as|from|about|if|will|would|should|any|some|after|then)$/;

  function words(s) { return (s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$ ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !STOP.test(w); }); }
  C.forEach(function (c) { c.kw = words(c.k + ' ' + c.t); });
  function score(c, q) {
    var s = 0;
    q.forEach(function (w) {
      c.kw.forEach(function (k) {
        if (k === w) s += 3;
        else if (w.length > 3 && k.length > 3 && (k.indexOf(w.slice(0, 4)) === 0 || w.indexOf(k.slice(0, 4)) === 0)) s += 1;
      });
    });
    return s;
  }

  var form = document.getElementById('ask'), input = document.getElementById('q'), out = document.getElementById('ask-out');
  if (!form) return;
  var chips = form.querySelectorAll('.ask-chips button');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var lastTracked = '';
  function show(raw, fromSubmit) {
    var q = words(raw);
    if (!q.length) { out.innerHTML = ''; return; }
    var hits = C.map(function (c) { return { c: c, s: score(c, q) }; }).filter(function (h) { return h.s > 0; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
    var wa = WA + '?text=' + encodeURIComponent('Hi Oluwaseyi, I’m stuck on this: ' + raw);
    var html;
    if (!hits.length) {
      html = '<p class="ao-head">Nothing here fits <b>“' + esc(raw) + '”</b> yet. Tell me in your own words and I’ll point you to the right step.</p>' +
        '<a class="btn btn-gold" href="' + esc(wa) + '" rel="noopener" target="_blank">Send it to me on WhatsApp</a>';
    } else {
      html = '<p class="ao-head">For <b>“' + esc(raw) + '”</b>, start here:</p><ol class="ao-list">' +
        hits.map(function (h, i) {
          var c = h.c;
          return '<li class="ao-item" style="--i:' + i + '"><p class="ao-kind">' + esc(c.kind) + '</p><div><p class="ao-t">' + esc(c.t) + '</p><p class="ao-d">' + esc(c.d) + '</p></div>' +
            '<a class="btn ' + (i ? 'btn-line ao-line' : 'btn-gold') + '" href="' + esc(c.go) + '"' + (c.ext ? ' rel="noopener" target="_blank"' : '') + '>' + esc(c.cta) + '</a></li>';
        }).join('') + '</ol>' +
        '<p class="ao-foot">Not quite it? <a href="' + esc(wa) + '" rel="noopener" target="_blank">Tell me on WhatsApp</a>.</p>';
    }
    out.innerHTML = html;
    if (fromSubmit && raw !== lastTracked && window.oaTrack) { lastTracked = raw; window.oaTrack('Search', { search_string: raw.slice(0, 100) }); }
  }

  var t = 0;
  input.addEventListener('input', function () {
    chips.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    clearTimeout(t); t = setTimeout(function () { show(input.value.trim()); }, 160);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); show(input.value.trim(), true);
    try { history.replaceState(null, '', input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) + '#ask' : './'); } catch (er) {}
  });
  chips.forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      input.value = b.getAttribute('data-q'); show(input.value, true);
    });
  });
  var pre = new URLSearchParams(location.search).get('q');
  if (pre) { input.value = pre; show(pre); }

  /* the placeholder cycles through real problems until the visitor types */
  var eg = ['I watched a tutorial and don’t know what to do next', 'My CV is not getting replies', 'I want a remote job', 'I keep putting things off', 'I need a voiceover for my video'];
  if (!reduce) {
    var n = 0, typing = setInterval(function () {
      if (document.activeElement === input || input.value) return;
      n = (n + 1) % eg.length; input.setAttribute('placeholder', 'e.g. ' + eg[n]);
    }, 3200);
    input.setAttribute('placeholder', 'e.g. ' + eg[0]);
    input.addEventListener('focus', function () { input.setAttribute('placeholder', 'Say it in your own words'); }, { once: true });
    input.addEventListener('blur', function () { if (!input.value) input.setAttribute('placeholder', 'e.g. ' + eg[n]); });
  }

  /* the glow in the console leans toward the pointer */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    form.addEventListener('pointermove', function (e) {
      var r = form.getBoundingClientRect();
      form.style.setProperty('--gx', ((e.clientX - r.left) / r.width - .7) * 260 + 'px');
      form.style.setProperty('--gy', ((e.clientY - r.top) / r.height - .2) * 160 + 'px');
    });
  }

  document.querySelectorAll('[data-focus-ask]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(function () { input.focus({ preventScroll: true }); }, reduce ? 0 : 450); });
  });

  /* the story's last card types its step when it comes into view */
  var step = document.getElementById('st-do');
  if (step) {
    var txt = step.getAttribute('data-text');
    if (reduce || !('IntersectionObserver' in window)) step.textContent = txt;
    else {
      step.textContent = '';
      new IntersectionObserver(function (es, ob) {
        if (!es[0].isIntersecting) return; ob.disconnect();
        var i = 0, caret = '<span class="caret" aria-hidden="true"></span>';
        (function type() { step.innerHTML = esc(txt.slice(0, i)) + caret; i += 2; if (i <= txt.length + 1) setTimeout(type, 24); else step.textContent = txt; })();
      }, { threshold: .6 }).observe(step);
    }
  }

  /* six functions: tap one to read it; until then, the pathway walks itself */
  var fx = document.querySelectorAll('#fx button'), auto = 0, cur = 0;
  function pick(i) { cur = i; fx.forEach(function (b, j) { b.setAttribute('aria-expanded', j === i ? 'true' : 'false'); }); }
  fx.forEach(function (b, i) { b.addEventListener('click', function () { clearInterval(auto); auto = -1; pick(i); }); });
  if (fx.length && !reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (auto === -1) return;
        if (e.isIntersecting && !auto) auto = setInterval(function () { pick((cur + 1) % fx.length); }, 2600);
        else if (!e.isIntersecting && auto) { clearInterval(auto); auto = 0; }
      });
    }, { threshold: .5 }).observe(document.getElementById('fx'));
  }
})();

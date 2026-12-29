/* Live class registration. It uses the engine's "booking" form: a row in the Bookings sheet and an email to the owner. */
(function () {
  'use strict';
  var CLASS = 'How to set up sponsored ads the right way on Meta Ads';
  var f = document.getElementById('ac-form'), msg = f.querySelector('.sp-msg'), btn = f.querySelector('button[type=submit]');
  function wa(text) { return 'https://wa.me/2347033134979?text=' + encodeURIComponent(text); }
  // The next four weeks of class days in Nigeria, from tomorrow, without Sundays. Nigeria is always one hour ahead of UTC.
  for (var i = 1; i <= 28; i++) {
    var day = new Date(Date.now() + 36e5 + i * 864e5);
    if (day.getUTCDay()) f.elements.day.add(new Option(day.toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })));
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) d[x.name] = x.type === 'checkbox' ? x.checked : x.value.trim(); });
    if (d.website) return;
    if (d.name.length < 2) { msg.textContent = 'Add your name.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { msg.textContent = 'Add a valid email.'; return; }
    if (d.phone.replace(/\D/g, '').length < 7) { msg.textContent = 'Add your WhatsApp number so we can send the class details.'; return; }
    if (!d.day) { msg.textContent = 'Pick a class date.'; return; }
    if (!d.time) { msg.textContent = 'Pick a class time.'; return; }
    var when = d.day + ', ' + d.time + ' Nigeria time';
    if (!d.consent) { msg.textContent = 'Tick the box so we can contact you about the class.'; return; }
    var hello = wa('Hello, I am ' + d.name + '. I registered for the live class "' + CLASS + '" (₦50,000) on ' + when + '.');
    function done() {
      window.oaTrack && oaTrack('Lead', { content_name: 'Live class: Meta Ads', value: 50000, currency: 'NGN' });
      f.classList.add('sent');
      var b = window.OA_BANK || {};
      msg.innerHTML = b.number
        ? '<b>You’re registered.</b> To confirm your place, transfer ₦50,000 to this account:<span class="ac-bank"><span>Bank<b></b></span><span>Account name<b></b></span><span>Account number<b></b></span></span><button class="btn btn-gold" type="button">Copy account number</button><br>Then <a target="_blank" rel="noopener">send your receipt on WhatsApp</a>, and we’ll send you the link to join your class on <b class="ac-day"></b>.'
        : '<b>You’re registered.</b> We’ll send our Wema Bank account details to your WhatsApp. To get them sooner, <a target="_blank" rel="noopener">message us on WhatsApp</a>.';
      if (b.number) {
        msg.querySelector('.ac-day').textContent = when;
        [b.bank, b.name, b.number].forEach(function (v, i) { msg.querySelectorAll('.ac-bank b')[i].textContent = v; });
        var copy = msg.querySelector('button');
        copy.addEventListener('click', function () { navigator.clipboard.writeText(b.number).then(function () { copy.textContent = 'Copied'; }).catch(function () { copy.textContent = b.number; }); });
      }
      msg.querySelector('a').href = hello;
    }
    function fail() { msg.innerHTML = 'We couldn’t send that just now. Please <a target="_blank" rel="noopener">register on WhatsApp</a> instead.'; msg.querySelector('a').href = hello; btn.disabled = false; }
    btn.disabled = true; msg.textContent = 'Sending…';
    fetch(window.OA_ENDPOINT, { method: 'POST', body: JSON.stringify({ action: 'booking', name: d.name, org: 'LIVE CLASS, ' + d.name, email: d.email, phone: d.phone, event: 'Live class', date: when, where: 'Online', topic: CLASS, format: '₦50,000, not yet paid', brief: 'Wants to advertise: ' + (d.offer || 'not given') + '. Run a Meta ad before? ' + d.level }) })
      .then(function (r) { return r.json(); }).then(function (o) { if (o.ok) done(); else { msg.textContent = o.error || 'Please check the form.'; btn.disabled = false; } }).catch(fail);
  });
})();

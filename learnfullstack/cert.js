// The QR code on a certificate. It opens certificate/, which confirms the student's saved record.
// The record is made by issue_certificate() in the database. When lessons are added or removed, update certificate_courses there too.
import qrcode from './qrcode.js';

const { supabaseUrl, supabaseAnonKey } = window.LFS_CONFIG;
const session = () => { try { return JSON.parse(localStorage.getItem(`sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token`)); } catch { return null; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function issue(course, name) {
  // The last lesson is saved a moment after it is ticked, so an unfinished answer is asked again
  for (let n = 0; ; n++) {
    const token = session()?.access_token;
    if (!token) throw Error('signed_out');
    const r = await fetch(`${supabaseUrl}/rest/v1/rpc/issue_certificate`, {
      method: 'POST', headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_course: course, p_name: name }),
    });
    const d = await r.json();
    if (r.ok) return d;
    if (n === 3 || (d.message !== 'not_finished' && r.status !== 401)) throw Error(d.message);
    await wait(1500);
  }
}

const WHY = {
  signed_out: 'Log in to add the QR code that confirms your certificate.',
  not_approved: 'The QR code is added once you are approved for this stage.',
  not_finished: 'Your lessons are not all saved to your account yet. Open the course, check that every stop is ticked, then come back.',
};

async function add() {
  const cert = document.querySelector('.cert'), course = location.hash.match(/^#\/c\/([^/]+)\/certificate/)?.[1];
  if (!cert || !course || cert.dataset.qr === course) return;
  // The app keeps the same certificate on the page when it moves to another course's, so the last code is taken off
  cert.dataset.qr = course;
  document.querySelectorAll('.cert-qr, .cert-note').forEach((e) => e.remove());
  const note = Object.assign(document.createElement('p'), { className: 'cert-note no-print' });
  note.setAttribute('role', 'status');
  cert.after(note);
  const name = cert.querySelector('.who').textContent.trim();
  if (name === 'Your name') { note.textContent = 'Add your name, and the QR code that confirms your certificate will appear.'; return; }
  try {
    note.textContent = 'Adding your QR code…';
    const { code, completed_on } = await issue(course, name);
    if (cert.dataset.qr !== course) return;
    const link = `https://oluwaseyiashiru.com/learnfullstack/certificate/?id=${code}`, qr = qrcode(0, 'M');
    qr.addData(link);
    qr.make();
    const a = Object.assign(document.createElement('a'), { className: 'cert-qr', href: link, target: '_blank', rel: 'noopener', innerHTML: `${qr.createSvgTag({ scalable: true, margin: 0 })}<span>Scan to confirm</span>` });
    a.setAttribute('aria-label', 'Confirm this certificate (opens in a new tab)');
    // The certificate shows the same date as the saved record
    cert.querySelector('.muted').textContent = new Date(completed_on).toLocaleDateString('en-GB', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
    cert.append(a);
    note.remove();
  } catch (e) {
    if (cert.dataset.qr !== course) return;
    note.innerHTML = `<span></span> <button type="button" class="btn small ghost">Try again</button>`;
    note.firstChild.textContent = WHY[e.message] || 'The QR code could not be added. Check your internet, then try again.';
    note.lastChild.onclick = () => { note.remove(); delete cert.dataset.qr; add(); };
  }
}
new MutationObserver(add).observe(document.getElementById('root'), { childList: true, subtree: true });
addEventListener('hashchange', add);
add();

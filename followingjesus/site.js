// The day begins at 6 PM the evening before, West Africa Time (UTC+1), so shift by 1 + 6 hours.
const dayKey = (now = new Date()) => new Date(now.getTime() + 7 * 36e5).toISOString().slice(5, 10);
const seen = () => { try { return JSON.parse(localStorage.getItem("fj-seen")) || []; } catch { return []; } };
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

// The Hebrew date beside each day. The road uses the same 366 days every year, so take the year that brings its month nearest to today
const SPELL = { Tishri: "Tishrei", Heshvan: "Cheshvan", Iyar: "Iyyar", Tamuz: "Tammuz" }; // as the Shabbat notes write them
const hebrew = (key, now = new Date()) => {
  const [m, d] = key.split("-").map(Number), y = now.getUTCFullYear();
  const far = (t) => Math.abs(Date.UTC(t.getUTCFullYear(), m - 1, 15) - now);
  const on = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => new Date(Date.UTC(y + n, m - 1, d))).filter((t) => t.getUTCDate() === d) // 29 February is not in every year
    .reduce((a, b) => (far(b) < far(a) ? b : a));
  const at = Object.fromEntries(new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).formatToParts(on).map((x) => [x.type, x.value]));
  return { day: at.day, month: SPELL[at.month] || at.month, year: at.year };
};
const written = (key) => { const h = hebrew(key); return `${h.day} ${h.month} ${h.year}`; };
const hebrewMonths = (keys) => { // such as "Kislev and Tevet 5787"
  const all = keys.filter((k) => k !== "02-29").map((k) => hebrew(k)), years = [...new Set(all.map((h) => h.year))];
  return years.map((y) => `${[...new Set(all.filter((h) => h.year === y).map((h) => h.month))].join(" and ")} ${y}`).join(", ");
};

const page = document.body.dataset.day;
if (page && !seen().includes(page)) {
  try { localStorage.setItem("fj-seen", JSON.stringify([...seen(), page])); } catch { /* private window: the lights stay unlit */ }
}
if (page) $(".date").append(`, ${written(page)}`);
if ("go" in document.body.dataset) location.replace(`d/${dayKey()}.html`);

// A day's page: the light goes down the road as you read.
{
  const move = () => {
    const trail = $(".trail"); // the archive puts a day on the page later
    if (!trail) return;
    const b = trail.getBoundingClientRect();
    trail.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight * .45 - b.top) / b.height)));
  };
  addEventListener("scroll", move, { passive: true });
  addEventListener("resize", move);
  move();
}

// The year's road, on the home page
const dots = $$(".dots a");
if (dots.length) {
  const done = seen(), key = dayKey();
  dots.forEach((a) => { a.classList.toggle("seen", done.includes(a.dataset.k)); a.classList.toggle("today", a.dataset.k === key); });
  $("#go").href = `d/${key}.html`;
  $("#go").insertAdjacentHTML("afterend", `<span class="both">${+key.slice(3)} ${$(`.dots [data-k="${key}"]`).title.split(" ")[1]}<br>${written(key)}</span>`);
  $$(".month").forEach((s) => { s.querySelector("h3").insertAdjacentHTML("afterend", `<p class="heb">${hebrewMonths([...s.querySelectorAll(".dots a")].map((a) => a.dataset.k))}</p>`); });
  dots.forEach((a) => { a.title += `, ${written(a.dataset.k)}`; });
  $("#count").textContent = done.length ? `You have stopped at ${done.length} of 366 days on this device. Those lights are lit.` : "The large light is today. A light is lit when you have stopped there.";
}

const find = $("#find");
if (find) {
  const rows = $$(".year section li");
  const keyOf = (r) => r.querySelector("a").getAttribute("href").slice(2, 7);
  $$(".year section").forEach((s) => { s.querySelector("h2").insertAdjacentHTML("afterend", `<p class="heb">${hebrewMonths([...s.querySelectorAll("li")].map(keyOf))}</p>`); });
  rows.forEach((r) => {
    const h = written(keyOf(r));
    r.dataset.t += ` ${h.toLowerCase()}`; // so "tevet" finds its days
    r.querySelector("a").insertAdjacentHTML("beforeend", `<span>${h}</span>`);
  });
  const run = () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    rows.forEach((r) => { r.hidden = !words.every((w) => r.dataset.t.includes(w)); n += !r.hidden; });
    $$(".year section").forEach((s) => { s.hidden = !s.querySelector("li:not([hidden])"); });
    $("#found").textContent = !words.length ? "" : n ? `${n} ${n === 1 ? "day" : "days"} found` : "No day has all of those words. Try one word, such as fear, work or John.";
  };
  find.addEventListener("input", run);
  run();
}

// The app: keep the pages on this device, and offer to install where the browser allows it
const worker = navigator.serviceWorker;
worker?.register(new URL("sw.js", document.currentScript.src)).then((reg) => {
  document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
}).catch(() => {});
// A changed site shows at once, but an open archive is left alone, or it would ask for the code again
if (worker?.controller) worker.addEventListener("controllerchange", () => { if (!$("#room:not([hidden])")) location.reload(); });
const app = $("#app");
if (app) {
  app.hidden = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    const b = $("#install");
    b.hidden = false;
    b.onclick = () => { b.hidden = true; e.prompt(); };
  });
  addEventListener("appinstalled", () => { app.hidden = true; });
}

// Subheadings as on oluwaseyiashiru.com: the last word gold and underlined, the one before it blue.
// A short last word takes the word before it along, so "How to live it" ends in "live it".
{ // a block, because the page's other scripts share these names
const parts = (text) => {
  const w = text.trim().split(/\s+/), n = w.length > 1 && w.at(-1).replace(/\P{L}/gu, "").length < 4 ? 2 : 1;
  const gold = w.splice(-n).join(" "), blue = w.length > 1 ? w.pop() : "";
  return [w.join(" "), blue, gold];
};
const brand = () => $$("main h2:not(:has(em)):not(.lettered h2)").forEach((h) => {
  const node = h.firstChild; // the words; a <small> may follow them
  if (node?.nodeType !== 3 || !node.data.trim()) return;
  const [ink, blue, gold] = parts(node.data);
  const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text }); // hl-b is not a span: pages here style their spans
  node.replaceWith(ink ? ink + " " : "", ...(blue ? [make("hl-b", blue), " "] : []), Object.assign(make("em", gold), { className: "hl-u" }), h.children.length ? " " : "");
});
brand();
const locked = $("#room"); // the archive writes its pages after the code is entered
if (locked) new MutationObserver(brand).observe(locked, { childList: true, subtree: true });
}

{ // The brand's clear cache and WhatsApp channel buttons
const bar = document.createElement("div");
bar.className = "float-tools";
bar.innerHTML = `<button type="button" class="fresh-btn" aria-label="Clear cache and load the latest version of this page"><span class="toggle-label">Clear cache · load the latest</span><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="ring" cx="22" cy="22" r="19" stroke-dasharray="2 4"/><path class="sweep" d="M29.5 16.5A9.5 9.5 0 1 0 31 25"/><path class="tip" d="M25.6 15.4l4.3 1.2-1.1 4.3"/><path class="spark" d="M33 8.5v4M31 10.5h4"/><circle class="dot" cx="22" cy="22" r="2.4"/></svg></button>
<a class="chan-btn" href="https://whatsapp.com/channel/0029Vb8EOcB4CrfeV2fpTd3T" target="_blank" rel="noopener" aria-label="Follow the WhatsApp Channel (opens in a new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3z"/></svg><span><span class="cb-w">WhatsApp </span><span class="hl-g">Channel</span></span><i aria-hidden="true">→</i></a>`;
document.body.append(bar);
const [fresh] = bar.children, label = fresh.querySelector(".toggle-label");
const tip = (ms = 1100) => { clearTimeout(fresh.tipping); fresh.classList.add("tip"); fresh.tipping = setTimeout(() => fresh.classList.remove("tip"), ms); };
fresh.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") tip(); });
fresh.addEventListener("keyup", (e) => { if (e.key === "Tab") tip(1400); });

// Only this app's saved pages go. The days already walked stay, and nothing goes without internet
fresh.addEventListener("click", async () => {
  fresh.classList.add("working");
  try {
    await fetch("/sw.js?" + Date.now(), { cache: "no-store" }); // outside this app, so its saved copy cannot answer
    if (self.caches) await caches.delete("following-jesus");
    const app = await navigator.serviceWorker?.getRegistration();
    if (app?.scope.endsWith("/followingjesus/")) await app.unregister();
    const files = [location.pathname, ...$$("link[rel=stylesheet],script[src]").map((e) => e.href || e.src).filter((u) => u.startsWith(location.origin))];
    await Promise.all(files.map((u) => fetch(u, { cache: "reload" })));
    location.reload();
  } catch {
    fresh.classList.remove("working");
    label.textContent = "No internet. Your saved pages are kept";
    tip(3000);
  }
});

// Always just above the foot of the page, and above the controls of the first picture
const place = () => {
  const tops = [$(".foot") || $(".rights"), $("#hero .bar")].filter(Boolean).map((e) => e.getBoundingClientRect()).filter((r) => r.bottom > 0).map((r) => innerHeight - r.top);
  bar.style.bottom = Math.max(0, ...tops) + (innerWidth < 640 ? 12 : 18) + "px";
};
addEventListener("scroll", place, { passive: true });
addEventListener("resize", place);
new ResizeObserver(place).observe(document.body);

// The brand's menu, with the names from this site's own menu, and the main site's pages under one heading
const old = $("#menu"), top = $(".top");
if (old) {
  const no = (n) => `<span class="ns-n">${String(n).padStart(2, "0")}</span>`, links = [...old.querySelectorAll("a")];
  const sheet = Object.assign(document.createElement("nav"), { id: "site-nav", className: "nav-sheet" });
  sheet.setAttribute("aria-label", "Main");
  sheet.innerHTML = `<ol class="ns-list">${links.map((a, i) => `<li><a href="${a.getAttribute("href")}"${a.hasAttribute("aria-current") ? ` aria-current="${a.getAttribute("aria-current")}"` : ""}>${no(i + 1)}<span class="ns-t">${a.textContent}</span></a></li>`).join("")}
<li class="ns-g"><button type="button" class="ns-gb" aria-expanded="false">${no(links.length + 1)}<span class="ns-t">Oluwaseyi Ashiru</span><span class="ns-chev" aria-hidden="true"></span></button><ul class="ns-sub">${[["/", "Welcome to Clarity"], ["/start.html", "Act on it"], ["/academy/", "Academy"], ["/about.html", "About Oluwaseyi Ashiru"], ["/speak.html", "Speaking"]].map(([u, t]) => `<li><a href="${u}"><span class="ns-st">${t}</span></a></li>`).join("")}</ul></li></ol>`;
  const orb = Object.assign(document.createElement("button"), { type: "button", className: "nav-orb" });
  orb.setAttribute("aria-controls", "site-nav");
  orb.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="o-ring" cx="24" cy="24" r="21"/><circle class="o-moon" cx="45" cy="24" r="2.2"/><path class="o-l1" d="M15 19h18"/><path class="o-l2" d="M15 24h12"/><path class="o-l3" d="M15 29h18"/></svg>';
  const set = (open) => {
    const r = orb.getBoundingClientRect();
    sheet.style.setProperty("--ox", r.left + r.width / 2 + "px");
    sheet.style.setProperty("--oy", r.top + r.height / 2 + "px");
    sheet.classList.toggle("open", open);
    document.body.classList.toggle("nav-open", open);
    orb.setAttribute("aria-expanded", open);
    orb.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    if (open) setTimeout(() => sheet.querySelector("a").focus({ preventScroll: true }), 450);
  };
  set(false);
  orb.addEventListener("click", () => set(!sheet.classList.contains("open")));
  sheet.addEventListener("click", (e) => {
    const group = e.target.closest(".ns-gb");
    if (group) group.setAttribute("aria-expanded", group.parentNode.classList.toggle("open"));
    else if (e.target.closest("a")) set(false);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("open")) { set(false); orb.focus(); } });
  $$(".top .menu").forEach((b) => b.remove());
  old.replaceWith(orb);
  top.after(sheet);
}
}

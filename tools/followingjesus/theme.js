
{ // The brand's three buttons: clear cache, the WhatsApp channel, and day / night / auto. The choice is shared with the main site.
const root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)");
const MODES = ["light", "dark", "system"], NAMES = { light: "Day", dark: "Night", system: "Auto" };
const after = (m) => MODES[(MODES.indexOf(m) + 1) % 3];
let mode = "system";
try { const kept = localStorage.getItem("oa-theme"); if (MODES.includes(kept)) mode = kept; } catch {}

const bar = document.createElement("div");
bar.className = "float-tools";
bar.innerHTML = `<button type="button" class="fresh-btn" aria-label="Clear cache and load the latest version of this page"><span class="toggle-label">Clear cache · load the latest</span><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="ring" cx="22" cy="22" r="19" stroke-dasharray="2 4"/><path class="sweep" d="M29.5 16.5A9.5 9.5 0 1 0 31 25"/><path class="tip" d="M25.6 15.4l4.3 1.2-1.1 4.3"/><path class="spark" d="M33 8.5v4M31 10.5h4"/><circle class="dot" cx="22" cy="22" r="2.4"/></svg></button>
<a class="chan-btn" href="https://whatsapp.com/channel/0029Vb8EOcB4CrfeV2fpTd3T" target="_blank" rel="noopener" aria-label="Follow the WhatsApp Channel (opens in a new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3z"/></svg><span><span class="cb-w">WhatsApp </span><span class="hl-g">Channel</span></span><i aria-hidden="true">→</i></a>
<button type="button" class="orbit-toggle"><span class="toggle-label" aria-hidden="true"></span><svg viewBox="0 0 44 44" aria-hidden="true"><defs><mask id="sun-mask"><rect width="44" height="44" fill="#fff"/><circle class="bite" cx="22" cy="22" r="7" fill="#000"/></mask></defs><g class="rays"><path d="M22 6v3M22 35v3M6 22h3M35 22h3M10.7 10.7l2.1 2.1M31.2 31.2l2.1 2.1M10.7 33.3l2.1-2.1M31.2 12.8l2.1-2.1"/></g><circle class="ring" cx="22" cy="22" r="19" stroke-dasharray="2 4"/><circle class="sun" cx="22" cy="22" r="8" mask="url(#sun-mask)"/><path class="auto-half" d="M22 14a8 8 0 0 1 0 16z"/><circle class="moonlet" cx="41" cy="22" r="2.4"/></svg></button>`;
document.body.append(bar);
const [fresh, , orbit] = bar.children, label = (b) => b.querySelector(".toggle-label");
const tip = (b, ms = 1100) => { clearTimeout(b.tipping); b.classList.add("tip"); b.tipping = setTimeout(() => b.classList.remove("tip"), ms); };
for (const b of [fresh, orbit]) {
  b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") tip(b); });
  b.addEventListener("keyup", (e) => { if (e.key === "Tab") tip(b, 1400); });
}

const paint = () => {
  const t = mode === "system" ? (dark.matches ? "dark" : "light") : mode, next = after(mode);
  root.dataset.theme = t;
  root.classList.toggle("is-dark", t === "dark");
  root.classList.toggle("is-auto", mode === "system");
  orbit.setAttribute("aria-label", `Theme: ${NAMES[mode]}. Switch to ${NAMES[next]}${next === "system" ? " (match your device)" : ""}`);
  label(orbit).textContent = `${NAMES[mode]}${mode === "system" ? " · matches your device" : ""} → ${NAMES[next]}`;
};
paint();
dark.addEventListener("change", paint);
orbit.addEventListener("click", () => {
  mode = after(mode);
  try { localStorage.setItem("oa-theme", mode); } catch {}
  paint();
  tip(orbit);
});

// Only this app's saved pages go. The days already walked and the theme stay, and nothing goes without internet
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
    label(fresh).textContent = "No internet. Your saved pages are kept";
    tip(fresh, 3000);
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
}

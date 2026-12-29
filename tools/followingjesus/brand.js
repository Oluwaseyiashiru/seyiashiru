
{ // The brand's WhatsApp channel button
const bar = document.createElement("div");
bar.className = "float-tools";
bar.innerHTML = `<a class="chan-btn" href="https://whatsapp.com/channel/0029Vb8EOcB4CrfeV2fpTd3T" target="_blank" rel="noopener" aria-label="Follow the WhatsApp Channel (opens in a new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3z"/></svg><span><span class="cb-w">WhatsApp </span><span class="hl-g">Channel</span></span><i aria-hidden="true">→</i></a>`;
document.body.append(bar);
// Always just above the foot of the page, and above the controls of the first picture
const place = () => {
  const tops = [$(".foot") || $(".rights"), $("#hero .bar")].filter(Boolean).map((e) => e.getBoundingClientRect()).filter((r) => r.bottom > 0).map((r) => innerHeight - r.top);
  bar.style.bottom = Math.max(0, ...tops) + (innerWidth < 640 ? 12 : 18) + "px";
};
addEventListener("scroll", place, { passive: true });
addEventListener("resize", place);
new ResizeObserver(place).observe(document.body);
}

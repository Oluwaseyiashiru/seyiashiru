
// Page titles and subheadings as on oluwaseyiashiru.com: the last word gold and underlined, the one before it blue.
// A short last word takes the word before it along, so "How to live it" ends in "live it".
{ // a block, because the page's other scripts share these names
const parts = (text) => {
  const w = text.trim().split(/\s+/), n = w.length > 1 && w.at(-1).replace(/\P{L}/gu, "").length < 4 ? 2 : 1;
  const gold = w.splice(-n).join(" "), blue = w.length > 1 ? w.pop() : "";
  return [w.join(" "), blue, gold];
};
const brand = () => $$("main :is(h1, h2):not(:has(em)):not(.lettered h2)").forEach((h) => {
  const node = h.firstChild; // the words; a <small> may follow them
  if (node?.nodeType !== 3 || !node.data.trim()) return;
  const [ink, blue, gold] = parts(node.data);
  const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text }); // hl-b is not a span: pages here style their spans
  node.replaceWith(ink ? ink + " " : "", ...(blue ? [make("hl-b", blue), " "] : []), Object.assign(make("em", gold), { className: "hl-u" }), h.children.length ? " " : "");
});
brand();
const hero = $("#say"); // the home page changes its title at each place on the road
if (hero) new MutationObserver(brand).observe(hero, { childList: true, subtree: true });
const locked = $("#room"); // the archive writes its pages after the code is entered
if (locked) new MutationObserver(brand).observe(locked, { childList: true, subtree: true });
}

// ============================================================
// bangla.js — finds any text containing Bangla letters and marks its
// element lang="bn". index.css then gives those elements a Bangla
// font and removes italic / negative letter-spacing, which would
// otherwise break Bangla's joined letters. Runs automatically after
// content loads or changes, so you never need to do anything.
// ============================================================
const BANGLA = /[\u0980-\u09FF]/;

function mark() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const el = node.parentElement;
    if (el && !el.hasAttribute("lang") && BANGLA.test(node.nodeValue)) el.setAttribute("lang", "bn");
  }
}

export function startBanglaMarker() {
  let timer;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(mark, 150); // wait for a burst of changes to finish
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  mark();
}

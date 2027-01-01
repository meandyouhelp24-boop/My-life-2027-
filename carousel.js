import { h } from "./ui.js";

const CSS = `
.car{position:relative;overflow:hidden}
.car-track{display:flex;transition:transform .5s ease}
.car-slide{flex:0 0 100%;min-width:0;display:flex}
.car-slide>*{flex:1;min-width:0}
.car-dots{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:8px;z-index:3}
.car-dots button{width:8px;height:8px;border-radius:999px;border:0;padding:0;background:rgba(255,255,255,.55);transition:width .3s}
.car-dots button.on{width:22px;background:#fff}
`;

function loadCss() {
  if (document.getElementById("car-css")) return;
  const s = document.createElement("style");
  s.id = "car-css";
  s.textContent = CSS;
  document.head.append(s);
}

export function carousel(slides, ms = 10000) {
  loadCss();
  const track = h("div", { class: "car-track" }, slides.map(s => h("div", { class: "car-slide" }, s)));
  const dots = h("div", { class: "car-dots" }, slides.map((_, n) =>
    h("button", { type: "button", "aria-label": "Slide " + (n + 1), onclick: () => go(n, true) })));
  const wrap = h("div", { class: "car" }, track, slides.length > 1 ? dots : null);
  let i = 0;
  let timer = null;

  function go(n, byUser) {
    i = (n + slides.length) % slides.length;
    track.style.transform = "translateX(-" + i * 100 + "%)";
    [...dots.children].forEach((d, j) => d.classList.toggle("on", j === i));
    if (byUser) restart();
  }

  function restart() {
    clearInterval(timer);
    if (slides.length < 2) return;
    timer = setInterval(() => {
      if (!wrap.isConnected) { clearInterval(timer); return; }
      go(i + 1);
    }, ms);
  }

  let x0 = null;
  wrap.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener("touchend", e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1), true);
  });

  go(0);
  restart();
  return wrap;
}
